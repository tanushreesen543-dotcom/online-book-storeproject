import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { categories, booksByCategory } from "../data/catalog.js";
import "./Categories.css";
import "./CategoryCatalog.css";

function CategoryCatalog({ onAddToCart }) {
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedBook, setSelectedBook] = useState(null);
  const navigate = useNavigate();
  const books = selectedCategory ? booksByCategory[selectedCategory] : [];

  const buyNow = (book) => {
    onAddToCart(book);
    navigate("/cart");
  };

  return (
    <section className="categories" id="categories">
      <div className="category-heading"><p>EXPLORE THE LIBRARY</p><h2>Browse Book Categories</h2></div>
      <div className="category-container">
        {categories.map((category) => <button className={`category-card ${selectedCategory === category.name ? "selected" : ""}`} key={category.name} onClick={() => navigate(`/category/${encodeURIComponent(category.name)}`)}><div className="category-icon">{category.icon}</div><h3>{category.name}</h3></button>)}
      </div>
      {selectedCategory && <div className="category-books" id="category-books"><div className="catalog-title"><p>{selectedCategory.toUpperCase()} COLLECTION</p><h2>{selectedCategory} Books</h2><span>Click a book to view details and purchase options.</span></div><div className="catalog-grid">{books.map((book) => <button className="catalog-book" key={book.id} onClick={() => setSelectedBook(book)}><div className="catalog-cover">{book.emoji}</div><div><span className="catalog-rating">{book.rating}</span><h3>{book.title}</h3><p>by {book.author}</p><strong>{book.price}</strong></div></button>)}</div></div>}
      {selectedBook && <div className="book-modal-backdrop" role="presentation" onClick={() => setSelectedBook(null)}><article className="book-modal" role="dialog" aria-modal="true" aria-label={`${selectedBook.title} details`} onClick={(event) => event.stopPropagation()}><button className="modal-close" onClick={() => setSelectedBook(null)} aria-label="Close details">×</button><div className="modal-cover">{selectedBook.emoji}</div><div className="modal-content"><p>{selectedBook.category}</p><h2>{selectedBook.title}</h2><h3>by {selectedBook.author}</h3><div className="catalog-rating">{selectedBook.rating}</div><p className="book-description">{selectedBook.description}</p><strong className="modal-price">{selectedBook.price}</strong><div className="modal-actions"><button onClick={() => onAddToCart(selectedBook)}>Add to Cart</button><button className="buy-now" onClick={() => buyNow(selectedBook)}>Buy Now</button></div></div></article></div>}
    </section>
  );
}

export default CategoryCatalog;
