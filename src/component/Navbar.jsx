import { Link, useNavigate } from "react-router-dom";
import "./Navbar.css";

function Navbar({
  cartCount = 0,
  searchQuery = "",
  onSearchChange = () => {},
  onSearch = () => {},
  user = null,
  onLogout = () => {},
}) {
  const navigate = useNavigate();

  const handleSearch = (event) => {
    event.preventDefault();
    navigate("/");
    onSearch();
  };

  const handleAdminClick = () => {
    if (user?.role === "admin") {
      navigate("/admin/dashboard");
    } else {
      navigate("/login?mode=admin");
    }
  };

  return (
    <nav className="navbar">
      <div className="logo" aria-label="The Magic Shelf">
        <span className="brand-mark brand-mark--small" aria-hidden="true">
          <span className="brand-mark__cover" />
          <span className="brand-mark__pages" />
          <span className="brand-mark__spark">✦</span>
        </span>
        <span>The Magic Shelf</span>
      </div>

      <form className="search-box" onSubmit={handleSearch}>
        <input
          type="search"
          value={searchQuery}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search books or authors..."
          aria-label="Search books or authors"
        />
        <button aria-label="Search" type="submit">
          ⌕
        </button>
      </form>

      <div className="account-links">
        {user ? (
          <>
            <span className="account-name" title={user.email}>
              Hi, {user.name?.split(" ")[0] || "User"}
            </span>

            {user.role !== "admin" && (
              <Link to="/orders" className="login-link">
                Orders
              </Link>
            )}

            <button
              type="button"
              className="logout-link"
              onClick={onLogout}
            >
              Log out
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="login-link">
              Log in
            </Link>

            <Link to="/login?mode=signup" className="register-link">
              Sign up
            </Link>
          </>
        )}

        <button
          type="button"
          className="login-link"
          onClick={handleAdminClick}
        >
          {user?.role === "admin" ? "Admin Dashboard" : "Admin Login"}
        </button>
      </div>

      <div className="nav-actions">
        <Link to="/wishlist" className="icon-btn" aria-label="Wishlist">
          ♡
        </Link>

        <Link to="/cart" className="cart-btn">
          Cart{cartCount > 0 ? ` (${cartCount})` : ""}
        </Link>

        <Link to="/cart" className="buy-btn">
          Buy Books
        </Link>
      </div>
    </nav>
  );
}

export default Navbar;