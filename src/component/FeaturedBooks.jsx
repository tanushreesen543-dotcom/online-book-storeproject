
import { useEffect, useState } from "react";
import { apiRequest } from "../lib/api.js";
import "./FeaturedBooks.css";

function FeaturedBooks({ onAddToCart, searchQuery = "" }) {
  const [books, setBooks] = useState([]);
  const [loadError, setLoadError] = useState("");
  const queryText = searchQuery.trim();

  useEffect(() => {
    let active = true;

    const query = new URLSearchParams({
      limit: queryText ? "100" : "30",
    });

    if (queryText) {
      query.set("search", queryText);
    } else {
      query.set("featured", "true");
    }

    apiRequest(`/books?${query.toString()}`)
      .then((result) => {
        if (active) {
          setBooks(Array.isArray(result?.books) ? result.books : []);
          setLoadError("");
        }
      })
      .catch((error) => {
        if (active) {
          setBooks([]);
          setLoadError(error.message || "Unable to load books.");
        }
      });

    return () => {
      active = false;
    };
  }, [queryText]);

  return (
    <section className="featured-books" id="books">
      <div className="section-heading">
        <p>✦ DISCOVER MAGIC ✦</p>
        <h2>
          {queryText ? `Search results for “${queryText}”` : "Trending Books"}
        </h2>
        <span>
          Explore stories filled with mystery, adventure and magic.
        </span>
      </div>

      <div
        className="carousel-controls"
        aria-label="Trending book carousel controls"
      >
        <button
          type="button"
          onClick={() =>
            document
              .getElementById("book-carousel")
              ?.scrollBy({ left: -320, behavior: "smooth" })
          }
          aria-label="Show previous books"
        >
          ←
        </button>

        <button
          type="button"
          onClick={() =>
            document
              .getElementById("book-carousel")
              ?.scrollBy({ left: 320, behavior: "smooth" })
          }
          aria-label="Show more books"
        >
          →
        </button>
      </div>

      <div className="book-container" id="book-carousel">
        {books.map((book) => (
          <article className="book-card" key={book.id}>
            <div className="book-image">
              {book.coverUrl && (
                <img
                  className="book-cover"
                  src={book.coverUrl}
                  alt={`${book.title} front cover`}
                  loading="lazy"
                  decoding="async"
                  onError={(event) => {
                    event.currentTarget.style.display = "none";
                    event.currentTarget.parentElement?.classList.add(
                      "book-image-fallback"
                    );
                  }}
                />
              )}

              <span className={book.coverUrl ? "book-cover-fallback" : ""}>
                {book.emoji}
              </span>
            </div>

            <div className="book-info">
              <div className="rating">{book.rating}</div>
              <h3>{book.title}</h3>
              <p className="author">by {book.author}</p>

              <div className="book-bottom">
                <h4>{book.price}</h4>
                <button
                  className="add-cart-btn"
                  onClick={() => onAddToCart(book)}
                >
                  Add to Cart ✦
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      {loadError && (
        <p className="no-books-found" role="status">
          {loadError}
        </p>
      )}

      {!loadError && !books.length && (
        <div className="no-books-found">
          <span aria-hidden="true">🔍</span>
          <h3>
            {queryText ? "Book not found" : "No books are available yet"}
          </h3>
          {queryText && (
            <p>
              We could not find a book or author matching “{queryText}”.
            </p>
          )}
        </div>
      )}
    </section>
  );
}

export default FeaturedBooks;
