import { useEffect, useState } from "react";
import { Routes, Route } from "react-router-dom";
import Login from "./pages/Login.jsx";
import Navbar from "./component/Navbar.jsx";
import FeaturedBooks from "./component/FeaturedBooks.jsx";
import CategoryCatalog from "./component/CategoryCatalog.jsx";
import Footer from "./component/Footer.jsx";
import Cart from "./pages/Cart.jsx";
import Checkout from "./pages/Checkout.jsx";
import CategoryBooks from "./pages/CategoryBooks.jsx";
import Orders from "./pages/Orders.jsx";
import Wishlist from "./pages/Wishlist.jsx";
import { apiRequest, readStoredJson } from "./lib/api.js";
import "./App.css";

function Home({ cartCount, onAddToCart, searchQuery, onSearchChange, onSearch, user, onLogout }) {
  return (
    <>
      <Navbar cartCount={cartCount} searchQuery={searchQuery} onSearchChange={onSearchChange} onSearch={onSearch} user={user} onLogout={onLogout} />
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
      <CategoryCatalog />
      <Footer />
    </>
  );
}

function App() {
  const [cartItems, setCartItems] = useState(() => readStoredJson("magic-shelf-cart", []));
  const [searchQuery, setSearchQuery] = useState("");
  const [wishlistIds, setWishlistIds] = useState(() => readStoredJson("magic-shelf-wishlist", []));
  const [user, setUser] = useState(() => readStoredJson("magic-shelf-user", null));

  useEffect(() => { localStorage.setItem("magic-shelf-cart", JSON.stringify(cartItems)); }, [cartItems]);
  useEffect(() => { localStorage.setItem("magic-shelf-wishlist", JSON.stringify(wishlistIds)); }, [wishlistIds]);
  useEffect(() => {
    const updateUser = () => setUser(readStoredJson("magic-shelf-user", null));
    window.addEventListener("magic-shelf-auth-change", updateUser);
    window.addEventListener("storage", updateUser);
    return () => {
      window.removeEventListener("magic-shelf-auth-change", updateUser);
      window.removeEventListener("storage", updateUser);
    };
  }, []);
  useEffect(() => {
    if (!user || !localStorage.getItem("magic-shelf-token")) return undefined;
    let active = true;
    apiRequest("/books/wishlist/mine").then((result) => {
      if (active) setWishlistIds(result.books.map((book) => book.id));
    }).catch(() => {});
    return () => { active = false; };
  }, [user]);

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
    const alreadySaved = wishlistIds.includes(book.id);
    setWishlistIds((ids) => alreadySaved ? ids.filter((id) => id !== book.id) : [...ids, book.id]);
    if (localStorage.getItem("magic-shelf-token")) {
      apiRequest(`/books/wishlist/${encodeURIComponent(book.id)}`, { method: "PUT" }).catch(() => {
        setWishlistIds((ids) => alreadySaved ? [...ids, book.id] : ids.filter((id) => id !== book.id));
      });
    }
  };

  const logout = () => {
    localStorage.removeItem("magic-shelf-token");
    localStorage.removeItem("magic-shelf-user");
    setUser(null);
    window.dispatchEvent(new Event("magic-shelf-auth-change"));
  };

  const cartCount = cartItems.reduce((total, item) => total + item.quantity, 0);
  const showSearchResults = () => {
    window.setTimeout(() => document.getElementById("books")?.scrollIntoView({ behavior: "smooth", block: "start" }), 0);
  };

  return (
    <Routes>
      <Route path="/" element={<Home cartCount={cartCount} onAddToCart={addToCart} searchQuery={searchQuery} onSearchChange={setSearchQuery} onSearch={showSearchResults} user={user} onLogout={logout} />} />
      <Route path="/home" element={<Home cartCount={cartCount} onAddToCart={addToCart} searchQuery={searchQuery} onSearchChange={setSearchQuery} onSearch={showSearchResults} user={user} onLogout={logout} />} />
      <Route path="/login" element={<Login />} />
      <Route path="/cart" element={<Cart items={cartItems} onUpdateQuantity={updateQuantity} />} />
      <Route path="/checkout" element={<Checkout items={cartItems} user={user} onOrderPlaced={() => setCartItems([])} />} />
      <Route path="/orders" element={<Orders user={user} />} />
      <Route path="/wishlist" element={<Wishlist user={user} onAddToCart={addToCart} />} />
      <Route path="/category/:categoryName" element={<CategoryBooks cartCount={cartCount} onAddToCart={addToCart} wishlistIds={wishlistIds} onToggleWishlist={toggleWishlist} searchQuery={searchQuery} onSearchChange={setSearchQuery} onSearch={showSearchResults} user={user} onLogout={logout} />} />
    </Routes>
  );
}

export default App;
