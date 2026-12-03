
import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import nodemailer from "nodemailer";
import { randomInt } from "node:crypto";
import User from "../models/User.js";
import { authenticate } from "../middleware/authenticate.js";

const router = Router();

const OTP_TTL_MS = 10 * 60 * 1000;
const OTP_RESEND_MS = 60 * 1000;

function validEmail(value) {
  return (
    typeof value === "string" &&
    value.length <= 254 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
  );
}

async function sendOtp(user, purpose) {


  const now = Date.now();

  if (
    user.otpSentAt &&
    now - user.otpSentAt.getTime() < OTP_RESEND_MS
  ) {
    const error = new Error(
      "Please wait a minute before requesting another code."
    );
    error.status = 429;
    throw error;
  }

  const code = String(randomInt(100000, 1000000));
  const subject = purpose === "signup" ? "Verify your Magic Shelf account" : "Your Magic Shelf sign-in code";
  const text = `Hello ${user.name},\n\nYour verification code is ${code}. It expires in 10 minutes. If you did not request it, you can ignore this email.`;

  if (process.env.EMAIL_PROVIDER === "gmail") {
    const gmailUser = process.env.GMAIL_USER?.trim();
    const gmailAppPassword = process.env.GMAIL_APP_PASSWORD?.replace(/\s/g, "");
    if (!gmailUser || !gmailAppPassword) {
      const error = new Error("Gmail email delivery is not configured. Add GMAIL_USER and GMAIL_APP_PASSWORD to the server environment.");
      error.status = 503;
      throw error;
    }
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: { user: gmailUser, pass: gmailAppPassword },
    });
    try {
      await transporter.sendMail({
        from: `The Magic Shelf <${gmailUser}>`,
        to: user.email,
        subject,
        text,
      });
    } catch (cause) {
      console.error("Gmail email delivery failed:", cause.code || cause.name);
      const error = new Error("We could not send your verification email. Check the Gmail app password and try again.");
      error.status = 502;
      throw error;
    }
  } else {
    if (!process.env.RESEND_API_KEY || !process.env.EMAIL_FROM) {
      const error = new Error("Email delivery is not configured on the server.");
      error.status = 503;
      throw error;
    }
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: process.env.EMAIL_FROM, to: [user.email], subject, text }),
    });
    if (!response.ok) {
      console.error("Resend email delivery failed:", response.status, await response.text());
      const error = new Error("We could not send your verification email. Please try again shortly.");
      error.status = 502;
      throw error;
    }
  }

  user.otpHash = await bcrypt.hash(code, 10);
  user.otpPurpose = purpose;
  user.otpExpiresAt = new Date(now + OTP_TTL_MS);
  user.otpSentAt = new Date(now);
  user.otpAttempts = 0;

  await user.save();
}

function issueToken(user) {
  return jwt.sign(
    { email: user.email },
    process.env.JWT_SECRET,
    {
      subject: user.id,
      expiresIn: "30d",
    }
  );
}

function publicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role || "customer",
  };
}

// SIGNUP
router.post("/signup", async (request, response, next) => {
  try {
    const name =
      typeof request.body.name === "string"
        ? request.body.name.trim()
        : "";

    const email = validEmail(request.body.email)
      ? request.body.email.trim().toLowerCase()
      : "";

    const password =
      typeof request.body.password === "string"
        ? request.body.password
        : "";

    if (
      !email ||
      name.length < 2 ||
      name.length > 80 ||
      password.length < 8 ||
      password.length > 128
    ) {
      return response.status(400).json({
        message:
          "Enter a valid email, a name, and a password between 8 and 128 characters.",
      });
    }

    let user = await User.findOne({ email }).select(
      "+passwordHash +otpHash"
    );

    if (user?.isVerified) {
      return response.status(409).json({
        message:
          "An account with this email already exists. Please sign in.",
      });
    }

    if (!user) {
      user = new User({ name, email });
    }

    user.name = name;
    user.passwordHash = await bcrypt.hash(password, 12);

    // Public signup can never assign an admin role.
    user.role = "user";

    await user.save();
    await sendOtp(user, "signup");

    response.status(200).json({
      message: `Verification code sent to ${email}.`,
      purpose: "signup",
    });
  } catch (error) {
    next(error);
  }
});

// LOGIN
router.post("/login", async (request, response, next) => {
  try {
    const email = validEmail(request.body.email)
      ? request.body.email.trim().toLowerCase()
      : "";

    const password =
      typeof request.body.password === "string"
        ? request.body.password
        : "";

    if (!email || !password) {
      return response.status(400).json({
        message: "Enter your email and password.",
      });
    }

    const user = await User.findOne({ email }).select(
      "+passwordHash +otpHash"
    );

    if (
      !user?.isVerified ||
      !(await bcrypt.compare(password, user.passwordHash))
    ) {
      return response.status(401).json({
        message:
          "Email or password is incorrect, or the email is not verified.",
      });
    }

    await sendOtp(user, "login");

    response.json({
      message: `Sign-in code sent to ${email}.`,
      purpose: "login",
    });
  } catch (error) {
    next(error);
  }
});

// RESEND OTP
router.post("/resend", async (request, response, next) => {
  try {
    const email = validEmail(request.body.email)
      ? request.body.email.trim().toLowerCase()
      : "";

    const purpose =
      request.body.purpose === "login" ? "login" : "signup";

    const user = email
      ? await User.findOne({ email }).select("+otpHash")
      : null;

    if (
      !user ||
      (purpose === "signup" && user.isVerified) ||
      (purpose === "login" && !user.isVerified)
    ) {
      return response.status(400).json({
        message: "We could not find an account for this request.",
      });
    }

    await sendOtp(user, purpose);

    response.json({
      message: `A new code was sent to ${email}.`,
      purpose,
    });
  } catch (error) {
    next(error);
  }
});

// VERIFY OTP
router.post("/verify", async (request, response, next) => {
  try {
    const email = validEmail(request.body.email)
      ? request.body.email.trim().toLowerCase()
      : "";

    const code =
      typeof request.body.code === "string"
        ? request.body.code.trim()
        : "";

    const purpose =
      request.body.purpose === "login" ? "login" : "signup";

    if (!email || !/^\d{6}$/.test(code)) {
      return response.status(400).json({
        message: "Enter a valid email and the 6-digit code.",
      });
    }

    const user = await User.findOne({ email }).select("+otpHash");

    if (
      !user ||
      user.otpPurpose !== purpose ||
      !user.otpHash
    ) {
      return response.status(400).json({
        message: "That code is invalid. Request a new one.",
      });
    }

    if (!user.otpExpiresAt || user.otpExpiresAt < new Date()) {
      return response.status(400).json({
        message: "That code expired. Request a new one.",
      });
    }

    if (user.otpAttempts >= 5) {
      return response.status(429).json({
        message: "Too many incorrect attempts. Request a new code.",
      });
    }

    if (!(await bcrypt.compare(code, user.otpHash))) {
      user.otpAttempts += 1;
      await user.save();

      return response.status(400).json({
        message: "That code is incorrect.",
      });
    }

    user.isVerified = true;
    user.otpHash = undefined;
    user.otpPurpose = undefined;
    user.otpExpiresAt = undefined;
    user.otpSentAt = undefined;
    user.otpAttempts = 0;

    await user.save();

    response.json({
      token: issueToken(user),
      user: publicUser(user),
      message: "Email verified successfully.",
    });
  } catch (error) {
    next(error);
  }
});

// CURRENT USER
router.get("/me", authenticate, (request, response) => {
  response.json({
    user: publicUser(request.user),
  });
});

export default router;
