import "./Navbar.css";

function Navbar() {
  return (
    <nav className="navbar">
      <div className="logo">
        <span className="logo-icon">✦</span>
        <span>BookNest</span>
      </div>

      <div className="search-box">
        <input
          type="text"
          placeholder="Search magical books, authors..."
        />
        <button>⌕</button>
      </div>

      <div className="nav-actions">
        <button className="icon-btn">♡</button>

        <button className="cart-btn">
          🛒 Cart
        </button>
      </div>
    </nav>
  );
}

export default Navbar;