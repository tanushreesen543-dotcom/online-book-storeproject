import Book from "./models/Book.js";
import { booksByCategory } from "../src/data/catalog.js";

export async function seedBooks() {
  const documents = Object.values(booksByCategory).flatMap(
    (categoryBooks) =>
      categoryBooks.map((book, index) => ({
        legacyId: book.id,
        title: book.title,
        author: book.author,
        category: book.category,
        price: Number(String(book.price).replace(/[^0-9]/g, "")) || 299,
        emoji: book.emoji,
        rating: "★★★★★",
        description: book.description,
        coverUrl: `https://covers.openlibrary.org/b/title/${encodeURIComponent(book.title)}-L.jpg`,
        featured: index < 2,
      }))
  );

  const operations = documents.map((book) => ({
    updateOne: {
      filter: { legacyId: book.legacyId },
      update: {
        $set: book,
        $setOnInsert: { stock: 25 },
      },
      upsert: true,
    },
  }));

  const result = await Book.bulkWrite(operations);

  console.log(
    `Book sync complete: ${documents.length} books checked, ${result.upsertedCount} new books added, ${result.modifiedCount} updated.`
  );
}
