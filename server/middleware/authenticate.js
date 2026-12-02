import jwt from "jsonwebtoken";
import User from "../models/User.js";

export async function authenticate(request, response, next) {
  try {
    const token = request.headers.authorization?.startsWith("Bearer ")
      ? request.headers.authorization.slice(7)
      : "";
    if (!token) return response.status(401).json({ message: "Sign in to continue." });
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(payload.sub);
    if (!user?.isVerified) return response.status(401).json({ message: "Your session is no longer valid. Please sign in again." });
    request.user = user;
    next();
  } catch {
    response.status(401).json({ message: "Your session has expired. Please sign in again." });
  }
}
export function requireAdmin(request, response, next) {
  if (!request.user || request.user.role !== "admin") {
    return response.status(403).json({
      message: "Admin access required.",
    });
  }

  next();
}