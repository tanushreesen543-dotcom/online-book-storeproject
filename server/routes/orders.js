import { Router } from "express";
import Book from "../models/Book.js";
import Order from "../models/Order.js";
import { authenticate } from "../middleware/authenticate.js";

const router = Router();
router.use(authenticate);

router.post("/", async (request, response, next) => {
  const reserved = [];
  try {
    const { items, shipping } = request.body;
    if (!Array.isArray(items) || items.length < 1 || items.length > 30) return response.status(400).json({ message: "Your cart must contain between 1 and 30 different books." });
    const address = {
      fullName: String(shipping?.fullName || "").trim(),
      phone: String(shipping?.phone || "").trim(),
      address: String(shipping?.address || "").trim(),
      city: String(shipping?.city || "").trim(),
      postalCode: String(shipping?.postalCode || "").trim(),
    };
    if (address.fullName.length < 2 || address.phone.length < 7 || address.phone.length > 20 || address.address.length < 6 || address.city.length < 2 || address.postalCode.length < 4) {
      return response.status(400).json({ message: "Enter a complete name, phone number, street address, city, and postal code." });
    }
    const ids = items.map((item) => String(item.id || ""));
    if (new Set(ids).size !== ids.length) return response.status(400).json({ message: "Each book should appear once with its quantity." });
    const orderItems = [];
    for (const item of items) {
      const quantity = Number(item.quantity);
      if (!Number.isInteger(quantity) || quantity < 1 || quantity > 20) return response.status(400).json({ message: "Book quantities must be between 1 and 20." });
      const book = await Book.findOneAndUpdate({ legacyId: String(item.id), stock: { $gte: quantity } }, { $inc: { stock: -quantity } }, { new: true });
      if (!book) throw Object.assign(new Error("A book is unavailable or has insufficient stock. Refresh your cart and try again."), { status: 409 });
      reserved.push({ book, quantity });
      orderItems.push({ book: book._id, title: book.title, author: book.author, unitPrice: book.price, quantity });
    }
    const total = orderItems.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
    const order = await Order.create({ user: request.user.id, items: orderItems, total, shipping: address });
    response.status(201).json({ order: { id: order.id, items: order.items, total: order.total, status: order.status, createdAt: order.createdAt }, message: "Order placed. Payment is due on delivery." });
  } catch (error) {
    await Promise.all(reserved.map(({ book, quantity }) => Book.updateOne({ _id: book._id }, { $inc: { stock: quantity } })));
    next(error);
  }
});

router.get("/mine", async (request, response, next) => {
  try {
    const orders = await Order.find({ user: request.user.id }).sort({ createdAt: -1 }).lean();
    response.json({ orders });
  } catch (error) { next(error); }
});

router.patch("/:id/cancel", async (request, response, next) => {
  try {
    const order = await Order.findOne({ _id: request.params.id, user: request.user.id });
    if (!order) return response.status(404).json({ message: "Order not found." });
    if (order.status !== "placed") return response.status(409).json({ message: "This order can no longer be cancelled." });
    order.status = "cancelled";
    await order.save();
    await Promise.all(order.items.map(({ book, quantity }) => Book.updateOne({ _id: book }, { $inc: { stock: quantity } })));
    response.json({ message: "Order cancelled.", order });
  } catch (error) { next(error); }
});

export default router;
