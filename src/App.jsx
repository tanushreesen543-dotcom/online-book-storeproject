import { useState } from "react";
import { Routes, Route } from "react-router-dom";
import Login from "./pages/Login.jsx";
import Navbar from "./component/Navbar.jsx";
import FeaturedBooks from "./component/FeaturedBooks.jsx";
import CategoryCatalog from "./component/CategoryCatalog.jsx";
import Footer from "./component/Footer.jsx";
import Cart from "./pages/Cart.jsx";
import Checkout from "./pages/Checkout.jsx";
import CategoryBooks from "./pages/CategoryBooks.jsx";
import "./App.css";

function Home({ cartCount, onAddToCart, searchQuery, onSearchChange, onSearch }) {
  return (
    <>
      <Navbar cartCount={cartCount} searchQuery={searchQuery} onSearchChange={onSearchChange} onSearch={onSearch} />
      <main className="hero">
        <div className="magic-overlay" />
        <div className="hero-content">
          <p className="welcome-text">✦ Welcome to The Magic Shelf ✦</p>
          <h1>Discover Your Next<br />Favorite Book</h1>
          <p className="hero-description">Step into magical worlds, discover unforgettable stories, and let every book take you on an extraordinary adventure.</p>
          <button className="explore-btn" onClick={() => document.getElementById("categories")?.scrollIntoView({ behavior: "smooth", block: "start" })}>Explore Books ✨ →</button>
        </div>
        <div className="magic-elements">✨ 📖 ✨ 🌙</div>
      </main>
      <FeaturedBooks onAddToCart={onAddToCart} searchQuery={searchQuery} />
      <CategoryCatalog onAddToCart={onAddToCart} />
      <Footer />
    </>
  );
}

function App() {
  const [cartItems, setCartItems] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [wishlistIds, setWishlistIds] = useState([]);

  const addToCart = (book) => {
    setCartItems((items) => {
      const existingBook = items.find((item) => item.id === book.id);
      return existingBook
        ? items.map((item) => item.id === book.id ? { ...item, quantity: item.quantity + 1 } : item)
        : [...items, { ...book, quantity: 1 }];
    });
  };

  const updateQuantity = (id, change) => {
    setCartItems((items) => items.flatMap((item) => {
      if (item.id !== id) return [item];
      const quantity = item.quantity + change;
      return quantity > 0 ? [{ ...item, quantity }] : [];
    }));
  };

  const toggleWishlist = (book) => {
    setWishlistIds((ids) => ids.includes(book.id) ? ids.filter((id) => id !== book.id) : [...ids, book.id]);
  };

  const cartCount = cartItems.reduce((total, item) => total + item.quantity, 0);
  const showSearchResults = () => {
    window.setTimeout(() => document.getElementById("books")?.scrollIntoView({ behavior: "smooth", block: "start" }), 0);
  };

  return (
    <Routes>
      <Route path="/" element={<Home cartCount={cartCount} onAddToCart={addToCart} searchQuery={searchQuery} onSearchChange={setSearchQuery} onSearch={showSearchResults} />} />
      <Route path="/home" element={<Home cartCount={cartCount} onAddToCart={addToCart} searchQuery={searchQuery} onSearchChange={setSearchQuery} onSearch={showSearchResults} />} />
      <Route path="/login" element={<Login />} />
      <Route path="/cart" element={<Cart items={cartItems} onUpdateQuantity={updateQuantity} />} />
      <Route path="/checkout" element={<Checkout items={cartItems} />} />
      <Route path="/category/:categoryName" element={<CategoryBooks cartCount={cartCount} onAddToCart={addToCart} wishlistIds={wishlistIds} onToggleWishlist={toggleWishlist} searchQuery={searchQuery} onSearchChange={setSearchQuery} onSearch={showSearchResults} />} />
    </Routes>
  );
}

export default App;
