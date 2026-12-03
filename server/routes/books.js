
import { Router } from "express";
import { randomUUID } from "node:crypto";
import Book from "../models/Book.js";
import User from "../models/User.js";
import {
  authenticate,
  requireAdmin,
} from "../middleware/authenticate.js";

const router = Router();

const present = (book) => ({
  id: book.legacyId,
  title: book.title,
  author: book.author,
  category: book.category,
  price: new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(book.price),
  priceValue: book.price,
  emoji: book.emoji,
  rating: book.rating,
  description: book.description,
  coverUrl: book.coverUrl,
  stock: book.stock,
});

// GET: All categories
router.get("/categories", async (_request, response, next) => {
  try {
    const categories = await Book.distinct("category");
    response.json({
      categories: categories.sort((a, b) => a.localeCompare(b)),
    });
  } catch (error) {
    next(error);
  }
});

// GET: All books with search, category and pagination
router.get("/", async (request, response, next) => {
  try {
    const {
      search = "",
      category,
      featured,
      page = "1",
      limit = "60",
    } = request.query;

    const currentPage = Math.max(1, Number.parseInt(page, 10) || 1);
    const pageSize = Math.min(
      100,
      Math.max(1, Number.parseInt(limit, 10) || 60)
    );

    const filter = {};

    if (category) filter.category = String(category);
    if (featured === "true") filter.featured = true;

    if (String(search).trim()) {
      const escaped = String(search)
        .trim()
        .slice(0, 80)
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      filter.$or = [
        { title: { $regex: escaped, $options: "i" } },
        { author: { $regex: escaped, $options: "i" } },
      ];
    }

    const [books, total] = await Promise.all([
      Book.find(filter)
        .sort({ featured: -1, title: 1 })
        .skip((currentPage - 1) * pageSize)
        .limit(pageSize)
        .lean(),
      Book.countDocuments(filter),
    ]);

    response.json({
      books: books.map(present),
      page: currentPage,
      pages: Math.ceil(total / pageSize),
      total,
    });
  } catch (error) {
    next(error);
  }
});

// GET: User wishlist
router.get("/wishlist/mine", authenticate, async (request, response, next) => {
  try {
    const user = await User.findById(request.user.id).populate("wishlist");

    if (!user) {
      return response.status(404).json({ message: "User not found." });
    }

    response.json({ books: user.wishlist.map(present) });
  } catch (error) {
    next(error);
  }
});

// PUT: Add or remove a book from wishlist
router.put("/wishlist/:bookId", authenticate, async (request, response, next) => {
  try {
    const book = await Book.findOne({
      legacyId: request.params.bookId,
    });

    if (!book) {
      return response.status(404).json({ message: "Book not found." });
    }

    const user = await User.findById(request.user.id);

    if (!user) {
      return response.status(404).json({ message: "User not found." });
    }

    const alreadySaved = user.wishlist.some((id) =>
      id.equals(book._id)
    );

    user.wishlist = alreadySaved
      ? user.wishlist.filter((id) => !id.equals(book._id))
      : [...user.wishlist, book._id];

    await user.save();

    response.json({
      saved: !alreadySaved,
      message: alreadySaved
        ? "Removed from your wishlist."
        : "Added to your wishlist.",
    });
  } catch (error) {
    next(error);
  }
});

// ADMIN: Add a book
router.post("/admin", authenticate, requireAdmin, async (request, response, next) => {
  try {
    const {
      title,
      author,
      category,
      price,
      emoji,
      rating,
      description,
      coverUrl,
      stock,
      featured,
    } = request.body;

    if (
      !title ||
      !author ||
      !category ||
      !Number.isFinite(Number(price)) ||
      Number(price) < 0
    ) {
      return response.status(400).json({
        message: "Valid title, author, category and price are required.",
      });
    }

    const book = await Book.create({
      legacyId: `ADMIN-${randomUUID()}`,
      title,
      author,
      category,
      price: Number(price),
      emoji: emoji || "📖",
      rating: rating || "★★★★★",
      description: description || "",
      coverUrl: coverUrl || "",
      stock: Number(stock ?? 25),
      featured: Boolean(featured),
    });

    response.status(201).json({ book: present(book) });
  } catch (error) {
    next(error);
  }
});

// ADMIN: Edit a book
router.patch("/admin/:id", authenticate, requireAdmin, async (request, response, next) => {
  try {
    const allowedFields = [
      "title",
      "author",
      "category",
      "price",
      "emoji",
      "rating",
      "description",
      "coverUrl",
      "stock",
      "featured",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (request.body[field] !== undefined) {
        updates[field] = request.body[field];
      }
    }

    const book = await Book.findOneAndUpdate(
      { legacyId: request.params.id },
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!book) {
      return response.status(404).json({ message: "Book not found." });
    }

    response.json({ book: present(book) });
  } catch (error) {
    next(error);
  }
});

// ADMIN: Delete a book
router.delete("/admin/:id", authenticate, requireAdmin, async (request, response, next) => {
  try {
    const book = await Book.findOneAndDelete({
      legacyId: request.params.id,
    });

    if (!book) {
      return response.status(404).json({ message: "Book not found." });
    }

    response.json({
      message: "Book deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
});

// GET: Single book (keep this route at the bottom)
router.get("/:id", async (request, response, next) => {
  try {
    const book = await Book.findOne({
      legacyId: request.params.id,
    }).lean();

    if (!book) {
      return response.status(404).json({ message: "Book not found." });
    }

    response.json({ book: present(book) });
  } catch (error) {
    next(error);
  }
});

export default router;
