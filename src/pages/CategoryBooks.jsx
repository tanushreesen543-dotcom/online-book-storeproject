import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Navbar from "../component/Navbar.jsx";
import Footer from "../component/Footer.jsx";
import { apiRequest } from "../lib/api.js";
import "./CategoryBooks.css";

function CategoryBooks({ cartCount, onAddToCart, wishlistIds, onToggleWishlist, searchQuery, onSearchChange, onSearch, user, onLogout }) {
  const { categoryName } = useParams();
  const navigate = useNavigate();
  const [actionMessage, setActionMessage] = useState("");
  const [books, setBooks] = useState([]);
  const [loadError, setLoadError] = useState("");
  const category = decodeURIComponent(categoryName || "");

  useEffect(() => {
    let active = true;
    apiRequest(`/books?category=${encodeURIComponent(category)}&limit=100`)
      .then((result) => { if (active) { setBooks(result.books); setLoadError(""); } })
      .catch((error) => { if (active) setLoadError(error.message); });
    return () => { active = false; };
  }, [category]);

  const showActionMessage = (message) => {
    setActionMessage(message);
    window.setTimeout(() => setActionMessage(""), 2200);
  };

  const handleAddToCart = (book) => {
    onAddToCart(book);
    showActionMessage(`${book.title} added to your cart.`);
  };

  return (
    <>
      <Navbar cartCount={cartCount} searchQuery={searchQuery} onSearchChange={onSearchChange} onSearch={onSearch} user={user} onLogout={onLogout} />
      <main className="category-page">
        <header className="category-page-heading">
          <p>EXPLORE THE LIBRARY</p>
          <h1>{category} Books</h1>
          <span>{books.length} books in the {category.toLowerCase()} collection.</span>
          <p className="category-action-message" aria-live="polite">{actionMessage}</p>
        </header>

        {loadError ? <p className="category-page-empty" role="status">{loadError}</p> : books.length > 0 ? (
          <div className="category-page-grid">
            {books.map((book) => (
              <article className="category-page-card" key={book.id}>
                <div className="category-page-cover">
                  <img
                    src={`https://covers.openlibrary.org/b/title/${encodeURIComponent(book.title)}-L.jpg`}
                    alt={`${book.title} front cover`}
                    loading="lazy"
                    decoding="async"
                    onError={(event) => {
                      event.currentTarget.style.display = "none";
                      event.currentTarget.parentElement?.classList.add("category-cover-fallback");
                    }}
                  />
                  <span>{book.emoji}</span>
                </div>
                <div className="category-page-info">
                  <div className="category-page-rating">{book.rating}</div>
                  <h2>{book.title}</h2>
                  <p>by {book.author}</p>
                  <p className="category-page-description">{book.description}</p>
                  <div className="category-page-bottom">
                    <strong>{book.price}</strong>
                  </div>
                  <div className="category-page-actions">
                    <button type="button" onClick={() => handleAddToCart(book)}>Add to Cart</button>
                    <button type="button" className="category-buy-button" onClick={() => { onAddToCart(book); navigate("/cart"); }}>Buy Now</button>
                    <button type="button" className={`category-wishlist-button ${wishlistIds.includes(book.id) ? "saved" : ""}`} onClick={() => { onToggleWishlist(book); showActionMessage(`${book.title} ${wishlistIds.includes(book.id) ? "removed from" : "saved to"} your wishlist.`); }} aria-label={`${wishlistIds.includes(book.id) ? "Remove" : "Add"} ${book.title} ${wishlistIds.includes(book.id) ? "from" : "to"} wishlist`}>{wishlistIds.includes(book.id) ? "♥" : "♡"}</button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <p className="category-page-empty">This category could not be found or has no books yet.</p>
        )}
      </main>
      <Footer />
    </>
  );
}

export default CategoryBooks;
