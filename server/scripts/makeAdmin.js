
import "dotenv/config";
import mongoose from "mongoose";
import User from "../models/User.js";

try {
  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI is missing from .env");
  }

  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();

  if (!email) {
    throw new Error("ADMIN_EMAIL is missing.");
  }

  await mongoose.connect(process.env.MONGODB_URI);

  const user = await User.findOne({ email });

  if (!user) {
    throw new Error("Account not found. Sign up first.");
  }

  if (!user.isVerified) {
    throw new Error("Verify this account before making it admin.");
  }

  user.role = "admin";
  await user.save();

  console.log(`Admin role assigned to ${user.email}`);
} catch (error) {
  console.error("Admin setup failed:", error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
