import { Router } from "express";
import Book from "../models/Book.js";
import User from "../models/User.js";
import { authenticate } from "../middleware/authenticate.js";

const router = Router();
const present = (book) => ({
  id: book.legacyId,
  title: book.title,
  author: book.author,
  category: book.category,
  price: new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(book.price),
  priceValue: book.price,
  emoji: book.emoji,
  rating: book.rating,
  description: book.description,
  coverUrl: book.coverUrl,
  stock: book.stock,
});

router.get("/categories", async (_request, response, next) => {
  try {
    const categories = await Book.distinct("category");
    response.json({ categories: categories.sort((a, b) => a.localeCompare(b)) });
  } catch (error) { next(error); }
});

router.get("/", async (request, response, next) => {
  try {
    const { search = "", category, featured, page = "1", limit = "60" } = request.query;
    const currentPage = Math.max(1, Number.parseInt(page, 10) || 1);
    const pageSize = Math.min(100, Math.max(1, Number.parseInt(limit, 10) || 60));
    const filter = {};
    if (category) filter.category = String(category);
    if (featured === "true") filter.featured = true;
    if (String(search).trim()) {
      const escaped = String(search).trim().slice(0, 80).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.$or = [{ title: { $regex: escaped, $options: "i" } }, { author: { $regex: escaped, $options: "i" } }];
    }
    const [books, total] = await Promise.all([
      Book.find(filter).sort({ featured: -1, title: 1 }).skip((currentPage - 1) * pageSize).limit(pageSize).lean(),
      Book.countDocuments(filter),
    ]);
    response.json({ books: books.map(present), page: currentPage, pages: Math.ceil(total / pageSize), total });
  } catch (error) { next(error); }
});

router.get("/wishlist/mine", authenticate, async (request, response, next) => {
  try {
    const user = await User.findById(request.user.id).populate("wishlist");
    response.json({ books: user.wishlist.map(present) });
  } catch (error) { next(error); }
});

router.put("/wishlist/:bookId", authenticate, async (request, response, next) => {
  try {
    const book = await Book.findOne({ legacyId: request.params.bookId });
    if (!book) return response.status(404).json({ message: "Book not found." });
    const user = await User.findById(request.user.id);
    const alreadySaved = user.wishlist.some((id) => id.equals(book._id));
    user.wishlist = alreadySaved ? user.wishlist.filter((id) => !id.equals(book._id)) : [...user.wishlist, book._id];
    await user.save();
    response.json({ saved: !alreadySaved, message: alreadySaved ? "Removed from your wishlist." : "Added to your wishlist." });
  } catch (error) { next(error); }
});

router.get("/:id", async (request, response, next) => {
  try {
    const book = await Book.findOne({ legacyId: request.params.id }).lean();
    if (!book) return response.status(404).json({ message: "Book not found." });
    response.json({ book: present(book) });
  } catch (error) { next(error); }
});

export default router;
