import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../lib/api.js";
import "./CategoryBooks.css";

function Wishlist({ user, onAddToCart }) {
  const [books, setBooks] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(Boolean(user));
  const loadWishlist = useCallback(async () => {
    try { const result = await apiRequest("/books/wishlist/mine"); setBooks(result.books); setMessage(""); }
    catch (error) { setMessage(error.message); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => {
    if (!user) return undefined;
    let active = true;
    apiRequest("/books/wishlist/mine").then((result) => { if (active) { setBooks(result.books); setMessage(""); } })
      .catch((error) => { if (active) setMessage(error.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [user]);
  const removeBook = async (bookId) => {
    try { await apiRequest(`/books/wishlist/${encodeURIComponent(bookId)}`, { method: "PUT" }); await loadWishlist(); }
    catch (error) { setMessage(error.message); }
  };
  return <main className="category-page"><header className="category-page-heading"><Link to="/" className="back-link">Continue shopping</Link><p>YOUR SAVED STORIES</p><h1>Wishlist</h1><span>Keep the books you want to read close at hand.</span></header>
    {!user ? <section className="wishlist-empty"><h2>Sign in to view your wishlist</h2><Link to="/login" className="shop-link">Sign in</Link></section> : loading ? <p>Loading your wishlist…</p> : message ? <p role="alert">{message}</p> : !books.length ? <section className="wishlist-empty"><h2>Your wishlist is empty</h2><p>Save books from a category page to find them here.</p><Link to="/" className="shop-link">Browse books</Link></section> : <section className="category-page-grid">{books.map((book) => <article className="category-page-card" key={book.id}><div className="category-page-cover"><img src={book.coverUrl} alt={`${book.title} cover`} loading="lazy" onError={(event) => { event.currentTarget.style.display = "none"; event.currentTarget.parentElement?.classList.add("category-cover-fallback"); }} /><span>{book.emoji}</span></div><div className="category-page-info"><div className="category-page-rating">{book.rating}</div><h2>{book.title}</h2><p>by {book.author}</p><strong>{book.price}</strong><div className="category-page-actions"><button type="button" onClick={() => onAddToCart(book)}>Add to Cart</button><button type="button" onClick={() => removeBook(book.id)}>Remove</button></div></div></article>)}</section>}
  </main>;
}

export default Wishlist;
