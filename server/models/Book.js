import mongoose from "mongoose";

const bookSchema = new mongoose.Schema({
  legacyId: { type: String, unique: true, required: true },
  title: { type: String, required: true, trim: true, maxlength: 180 },
  author: { type: String, required: true, trim: true, maxlength: 120 },
  category: { type: String, required: true, trim: true, index: true },
  price: { type: Number, required: true, min: 0 },
  emoji: { type: String, default: "📖" },
  rating: { type: String, default: "★★★★★" },
  description: { type: String, default: "" },
  coverUrl: { type: String, default: "" },
  stock: { type: Number, default: 25, min: 0 },
  featured: { type: Boolean, default: false },
}, { timestamps: true });

export default mongoose.models.Book || mongoose.model("Book", bookSchema);
