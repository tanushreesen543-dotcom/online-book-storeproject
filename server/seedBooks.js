import Book from "./models/Book.js";
import { booksByCategory } from "../src/data/catalog.js";

export async function seedBooks() {
  if (await Book.estimatedDocumentCount()) return;
  const documents = Object.values(booksByCategory).flatMap((categoryBooks) => categoryBooks.map((book, index) => ({
    legacyId: book.id,
    title: book.title,
    author: book.author,
    category: book.category,
    price: Number(String(book.price).replace(/[^0-9]/g, "")) || 299,
    emoji: book.emoji,
    rating: "\u2605".repeat(5),
    description: book.description,
    coverUrl: `https://covers.openlibrary.org/b/title/${encodeURIComponent(book.title)}-L.jpg`,
    stock: 25,
    featured: index < 2,
  })));
  await Book.insertMany(documents, { ordered: false });
  console.log(`Seeded ${documents.length} books into MongoDB.`);
}
