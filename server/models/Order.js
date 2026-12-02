
import { Router } from "express";
import crypto from "node:crypto";
import Razorpay from "razorpay";
import Book from "../models/Book.js";
import Order from "../models/Order.js";
import User from "../models/User.js";
import {
  authenticate,
  requireAdmin,
} from "../middleware/authenticate.js";

const router = Router();
router.use(authenticate);

function getRazorpay() {
  const key_id = process.env.RAZORPAY_KEY_ID;
  const key_secret = process.env.RAZORPAY_KEY_SECRET;

  if (!key_id || !key_secret) {
    throw Object.assign(
      new Error("Razorpay keys are not configured on the server."),
      { status: 503 }
    );
  }

  return {
    client: new Razorpay({ key_id, key_secret }),
    key_id,
    key_secret,
  };
}

function validateShipping(shipping) {
  const address = {
    fullName: String(shipping?.fullName || "").trim(),
    phone: String(shipping?.phone || "").trim(),
    address: String(shipping?.address || "").trim(),
    city: String(shipping?.city || "").trim(),
    postalCode: String(shipping?.postalCode || "").trim(),
  };

  if (
    address.fullName.length < 2 ||
    address.phone.length < 7 ||
    address.phone.length > 20 ||
    address.address.length < 6 ||
    address.city.length < 2 ||
    address.postalCode.length < 4
  ) {
    throw Object.assign(
      new Error("Enter a complete name, phone number, street address, city, and postal code."),
      { status: 400 }
    );
  }

  return address;
}

async function reserveBooks(items) {
  if (!Array.isArray(items) || items.length < 1 || items.length > 30) {
    throw Object.assign(
      new Error("Your cart must contain between 1 and 30 different books."),
      { status: 400 }
    );
  }

  const ids = items.map((item) => String(item.id || ""));

  if (new Set(ids).size !== ids.length) {
    throw Object.assign(
      new Error("Each book should appear once with its quantity."),
      { status: 400 }
    );
  }

  const reserved = [];
  const orderItems = [];

  try {
    for (const item of items) {
      const quantity = Number(item.quantity);

      if (!Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
        throw Object.assign(
          new Error("Book quantities must be between 1 and 20."),
          { status: 400 }
        );
      }

      const book = await Book.findOneAndUpdate(
        { legacyId: String(item.id), stock: { $gte: quantity } },
        { $inc: { stock: -quantity } },
        { new: true }
      );

      if (!book) {
        throw Object.assign(
          new Error("A book is unavailable or has insufficient stock. Refresh your cart and try again."),
          { status: 409 }
        );
      }

      reserved.push({ book, quantity });

      orderItems.push({
        book: book._id,
        title: book.title,
        author: book.author,
        unitPrice: book.price,
        quantity,
      });
    }

    return { reserved, orderItems };
  } catch (error) {
    await Promise.all(
      reserved.map(({ book, quantity }) =>
        Book.updateOne({ _id: book._id }, { $inc: { stock: quantity } })
      )
    );

    throw error;
  }
}

async function restoreStock(order) {
  await Promise.all(
    order.items.map(({ book, quantity }) =>
      Book.updateOne({ _id: book }, { $inc: { stock: quantity } })
    )
  );
}

// CUSTOMER: Cash on delivery
router.post("/", async (request, response, next) => {
  let reserved = [];

  try {
    const address = validateShipping(request.body.shipping);
    const result = await reserveBooks(request.body.items);
    reserved = result.reserved;

    const total = result.orderItems.reduce(
      (sum, item) => sum + item.unitPrice * item.quantity,
      0
    );

    const order = await Order.create({
      user: request.user.id,
      items: result.orderItems,
      total,
      shipping: address,
      paymentMethod: "cash_on_delivery",
      paymentStatus: "pending",
    });

    response.status(201).json({
      order: {
        id: order.id,
        items: order.items,
        total: order.total,
        status: order.status,
        paymentMethod: order.paymentMethod,
        paymentStatus: order.paymentStatus,
        createdAt: order.createdAt,
      },
      message: "Order placed. Payment is due on delivery.",
    });
  } catch (error) {
    if (reserved.length) {
      await Promise.all(
        reserved.map(({ book, quantity }) =>
          Book.updateOne({ _id: book._id }, { $inc: { stock: quantity } })
        )
      );
    }

    next(error);
  }
});

// CUSTOMER: Create Razorpay order
router.post("/razorpay/create", async (request, response, next) => {
  let reserved = [];
  let databaseOrder = null;

  try {
    const { client, key_id } = getRazorpay();
    const address = validateShipping(request.body.shipping);
    const result = await reserveBooks(request.body.items);
    reserved = result.reserved;

    const total = result.orderItems.reduce(
      (sum, item) => sum + item.unitPrice * item.quantity,
      0
    );

    const amount = Math.round(total * 100);

    if (!Number.isSafeInteger(amount) || amount < 100) {
      throw Object.assign(new Error("Invalid payment amount."), { status: 400 });
    }

    databaseOrder = await Order.create({
      user: request.user.id,
      items: result.orderItems,
      total,
      shipping: address,
      paymentMethod: "razorpay",
      paymentStatus: "pending",
    });

    const razorpayOrder = await client.orders.create({
      amount,
      currency: "INR",
      receipt: `booknest_${databaseOrder.id}`,
    });

    databaseOrder.razorpayOrderId = razorpayOrder.id;
    await databaseOrder.save();

    response.status(201).json({
      keyId: key_id,
      orderId: databaseOrder.id,
      razorpayOrderId: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      name: "BookNest",
      description: "Online Book Store Order",
    });
  } catch (error) {
    if (databaseOrder) {
      await Order.deleteOne({ _id: databaseOrder._id });
    }

    if (reserved.length) {
      await Promise.all(
        reserved.map(({ book, quantity }) =>
          Book.updateOne({ _id: book._id }, { $inc: { stock: quantity } })
        )
      );
    }

    next(error);
  }
});

// CUSTOMER: Verify Razorpay payment
router.post("/razorpay/verify", async (request, response, next) => {
  try {
    const {
      orderId,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = request.body;

    if (!orderId || !razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return response.status(400).json({
        message: "Payment verification details are incomplete.",
      });
    }

    const order = await Order.findOne({
      _id: orderId,
      user: request.user.id,
      paymentMethod: "razorpay",
    });

    if (!order) {
      return response.status(404).json({ message: "Order not found." });
    }

    if (order.paymentStatus === "paid") {
      if (order.razorpayPaymentId === razorpay_payment_id) {
        return response.json({ message: "Payment already verified.", order });
      }

      return response.status(409).json({
        message: "This order has already been paid.",
      });
    }

    if (order.paymentStatus !== "pending" || order.razorpayOrderId !== razorpay_order_id) {
      return response.status(400).json({
        message: "Invalid or expired payment order.",
      });
    }

    const { client, key_secret } = getRazorpay();

    const expectedSignature = crypto
      .createHmac("sha256", key_secret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    const received = Buffer.from(razorpay_signature, "hex");
    const expected = Buffer.from(expectedSignature, "hex");

    if (
      received.length !== expected.length ||
      !crypto.timingSafeEqual(received, expected)
    ) {
      return response.status(400).json({
        message: "Payment signature verification failed.",
      });
    }

    const payment = await client.payments.fetch(razorpay_payment_id);

    if (
      payment.order_id !== razorpay_order_id ||
      Number(payment.amount) !== Math.round(order.total * 100) ||
      payment.currency !== "INR" ||
      payment.status !== "captured"
    ) {
      return response.status(409).json({
        message: "Payment has not been captured yet. Please check your payment status.",
      });
    }

    order.razorpayPaymentId = razorpay_payment_id;
    order.paymentStatus = "paid";
    await order.save();

    response.json({
      message: "Payment successful! Your order is confirmed.",
      order,
    });
  } catch (error) {
    next(error);
  }
});

// CUSTOMER: View own orders
router.get("/mine", async (request, response, next) => {
  try {
    const orders = await Order.find({ user: request.user.id })
      .sort({ createdAt: -1 })
      .lean();

    response.json({ orders });
  } catch (error) {
    next(error);
  }
});

// CUSTOMER: Cancel own order
router.patch("/:id/cancel", async (request, response, next) => {
  try {
    const order = await Order.findOne({
      _id: request.params.id,
      user: request.user.id,
    });

    if (!order) {
      return response.status(404).json({ message: "Order not found." });
    }

    if (order.status !== "placed" || order.paymentStatus === "paid") {
      return response.status(409).json({
        message: "This order can no longer be cancelled.",
      });
    }

    order.status = "cancelled";
    order.paymentStatus =
      order.paymentMethod === "razorpay" ? "failed" : "pending";

    await order.save();
    await restoreStock(order);

    response.json({ message: "Order cancelled.", order });
  } catch (error) {
    next(error);
  }
});

// ADMIN: View all customer orders
router.get("/admin/all", requireAdmin, async (_request, response, next) => {
  try {
    const orders = await Order.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .lean();

    response.json({ orders });
  } catch (error) {
    next(error);
  }
});

// ADMIN: Update order status
router.patch("/admin/:id/status", requireAdmin, async (request, response, next) => {
  try {
    const allowedStatuses = [
      "placed",
      "processing",
      "shipped",
      "delivered",
      "cancelled",
    ];

    const { status } = request.body;

    if (!allowedStatuses.includes(status)) {
      return response.status(400).json({
        message: "Invalid order status.",
      });
    }

    const order = await Order.findById(request.params.id);

    if (!order) {
      return response.status(404).json({
        message: "Order not found.",
      });
    }

    if (order.status === "cancelled" || order.status === "delivered") {
      return response.status(409).json({
        message: "This order can no longer be changed.",
      });
    }

    if (status === "cancelled" && order.paymentStatus === "paid") {
      return response.status(409).json({
        message: "Paid orders cannot be cancelled here. Handle the refund first.",
      });
    }

    if (status === "cancelled" && order.status !== "cancelled") {
      await restoreStock(order);
      if (order.paymentMethod === "razorpay") {
        order.paymentStatus = "failed";
      }
    }

    order.status = status;
    await order.save();

    response.json({
      message: "Order status updated.",
      order,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
