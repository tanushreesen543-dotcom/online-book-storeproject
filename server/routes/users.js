
import { Router } from "express";
import User from "../models/User.js";
import Order from "../models/Order.js";
import {
  authenticate,
  requireAdmin,
} from "../middleware/authenticate.js";

const router = Router();

// All routes require Admin access
router.use(authenticate, requireAdmin);

// ADMIN: Get all users
router.get("/admin/all", async (_request, response, next) => {
  try {
    const users = await User.find()
      .select("name email role isVerified createdAt")
      .sort({ createdAt: -1 })
      .lean();

    const userIds = users.map((user) => user._id);

    const orderCounts = await Order.aggregate([
      { $match: { user: { $in: userIds } } },
      { $group: { _id: "$user", totalOrders: { $sum: 1 } } },
    ]);

    const countMap = new Map(
      orderCounts.map((item) => [
        String(item._id),
        item.totalOrders,
      ])
    );

    response.json({
      users: users.map((user) => ({
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role || "user",
        isVerified: user.isVerified,
        totalOrders: countMap.get(String(user._id)) || 0,
        createdAt: user.createdAt,
      })),
    });
  } catch (error) {
    next(error);
  }
});

// ADMIN: Get one user's details
router.get("/admin/:id", async (request, response, next) => {
  try {
    const user = await User.findById(request.params.id)
      .select("name email role isVerified createdAt")
      .lean();

    if (!user) {
      return response.status(404).json({
        message: "User not found.",
      });
    }

    const orders = await Order.find({ user: user._id })
      .sort({ createdAt: -1 })
      .select("total status paymentStatus paymentMethod createdAt")
      .lean();

    response.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role || "user",
        isVerified: user.isVerified,
        createdAt: user.createdAt,
      },
      orders,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
