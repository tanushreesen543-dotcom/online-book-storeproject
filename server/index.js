
import "dotenv/config";
import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import path from "node:path";
import { fileURLToPath } from "node:url";

import authRoutes from "./routes/auth.js";
import bookRoutes from "./routes/books.js";
import orderRoutes from "./routes/orders.js";
import userRoutes from "./routes/users.js";

import { seedBooks } from "./seedBooks.js";

const app = express();
console.log("Resend key loaded:", !!process.env.RESEND_API_KEY);
console.log("Email sender loaded:", !!process.env.EMAIL_FROM);

// Render proxy configuration
app.set("trust proxy", 1);

const root = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  ".."
);
const port = Number(process.env.PORT || 3000);

if (
  !process.env.MONGODB_URI ||
  !process.env.JWT_SECRET ||
  process.env.JWT_SECRET.length < 32
) {
  console.error(
    "Set MONGODB_URI and a JWT_SECRET with at least 32 characters before starting."
  );
  process.exit(1);
}

const allowedOrigins = (process.env.FRONTEND_URL || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);

app.use(cors({ origin: allowedOrigins, credentials: true }));
app.use(express.json({ limit: "20kb" }));

app.get("/api/health", (_request, response) => {
  response.json({
    status: "ok",
    database:
      mongoose.connection.readyState === 1
        ? "connected"
        : "disconnected",
  });
});

app.use(
  "/api/auth",
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 30,
    standardHeaders: "draft-8",
    legacyHeaders: false,
  }),
  authRoutes
);

app.use("/api/books", bookRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/users", userRoutes);

app.use(
  "/",
  express.static(path.join(root, "dist"), { index: false })
);

app.get(
  /^(?!\/api(?:\/|$)).*/,
  (_request, response) =>
    response.sendFile(path.join(root, "dist", "index.html"))
);

app.use((error, _request, response, _next) => {
  if (response.headersSent) return;

  console.error(error);

  if (error.name === "ValidationError") {
    return response.status(400).json({
      message:
        "Some submitted details are invalid. Please review them and try again.",
    });
  }

  if (error.code === 11000) {
    return response.status(409).json({
      message:
        "An account or book with those details already exists.",
    });
  }

  response.status(error.status || 500).json({
    message: error.status
      ? error.message
      : "The server could not complete your request.",
  });
});

try {
  await mongoose.connect(process.env.MONGODB_URI);
  await seedBooks();

  app.listen(port, () => {
    console.log(`Magic Shelf API listening on port ${port}`);
  });
} catch (error) {
  console.error(
    "Could not start the API. Check MongoDB connection settings.",
    error.message
  );
  process.exit(1);
}
