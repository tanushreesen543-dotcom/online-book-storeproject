
import jwt from "jsonwebtoken";
import User from "../models/User.js";

export async function authenticate(request, response, next) {
  try {
    const token = request.headers.authorization?.startsWith("Bearer ")
      ? request.headers.authorization.slice(7)
      : "";

    if (!token) {
      return response.status(401).json({
        message: "Sign in to continue.",
      });
    }

    if (!process.env.JWT_SECRET) {
      return response.status(500).json({
        message: "Server authentication is not configured.",
      });
    }

    const payload = jwt.verify(token, process.env.JWT_SECRET);

    if (!payload.sub) {
      return response.status(401).json({
        message: "Invalid session. Please sign in again.",
      });
    }

    const user = await User.findById(payload.sub);

    if (!user || !user.isVerified) {
      return response.status(401).json({
        message: "Your session is no longer valid. Please sign in again.",
      });
    }

    request.user = user;
    next();
  } catch {
    return response.status(401).json({
      message: "Your session has expired. Please sign in again.",
    });
  }
}

// Only admins can access protected admin routes
export function adminOnly(request, response, next) {
  if (!request.user || request.user.role !== "admin") {
    return response.status(403).json({
      message: "Access denied. Admin permission required.",
    });
  }

  next();
}

export const requireAdmin = adminOnly;
