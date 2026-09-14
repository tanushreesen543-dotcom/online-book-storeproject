import { Link, useNavigate } from "react-router-dom";
import "./Navbar.css";

function Navbar({ cartCount = 0, searchQuery = "", onSearchChange = () => {}, onSearch = () => {} }) {
  const navigate = useNavigate();

  const handleSearch = (event) => {
    event.preventDefault();
    navigate("/");
    onSearch();
  };
  return (
    <nav className="navbar">
      <div className="logo" aria-label="The Magic Shelf">
        <span className="brand-mark brand-mark--small" aria-hidden="true">
          <span className="brand-mark__cover" /><span className="brand-mark__pages" />
          <span className="brand-mark__spark">✦</span>
        </span>
        <span>The Magic Shelf</span>
      </div>

      <form className="search-box" onSubmit={handleSearch}>
        <input type="search" value={searchQuery} onChange={(event) => onSearchChange(event.target.value)} placeholder="Search books or authors..." aria-label="Search books or authors" />
        <button aria-label="Search" type="submit">⌕</button>
      </form>

      <div className="account-links">
        <Link to="/login" className="login-link">Log in</Link>
        <Link to="/login" className="register-link">Sign up</Link>
      </div>

      <div className="nav-actions">
        <button className="icon-btn" aria-label="Wishlist">♡</button>
        <Link to="/cart" className="cart-btn">Cart{cartCount > 0 ? ` (${cartCount})` : ""}</Link>
        <Link to="/cart" className="buy-btn">Buy Books</Link>
      </div>
    </nav>
  );
}

export default Navbar;
