
import { useEffect, useState } from "react";
import { Routes, Route, Link, Navigate } from "react-router-dom";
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

function Home({
  cartCount,
  onAddToCart,
  searchQuery,
  onSearchChange,
  onSearch,
  user,
  onLogout,
}) {
  return (
    <>
      <Navbar
        cartCount={cartCount}
        searchQuery={searchQuery}
        onSearchChange={onSearchChange}
        onSearch={onSearch}
        user={user}
        onLogout={onLogout}
      />

      <main className="hero">
        <div className="magic-overlay" />

        <div className="hero-content">
          <p className="welcome-text">✦ Welcome to The Magic Shelf ✦</p>

          <h1>
            Discover Your Next
            <br />
            Favorite Book
          </h1>

          <p className="hero-description">
            Step into magical worlds, discover unforgettable stories,
            and let every book take you on an extraordinary adventure.
          </p>

          <button
            className="explore-btn"
            onClick={() =>
              document.getElementById("categories")?.scrollIntoView({
                behavior: "smooth",
                block: "start",
              })
            }
          >
            Explore Books ✨ →
          </button>
        </div>

        <div className="magic-elements">✨ 📖 ✨ 🌙</div>
      </main>

      <FeaturedBooks
        onAddToCart={onAddToCart}
        searchQuery={searchQuery}
      />

      <CategoryCatalog />
      <Footer />
    </>
  );
}

// ADMIN DASHBOARD
function AdminDashboard({ onLogout }) {
  const [section, setSection] = useState("overview");
  const [books, setBooks] = useState([]);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [editingId, setEditingId] = useState(null);

  const emptyBook = {
    title: "",
    author: "",
    category: "",
    price: "",
    stock: 25,
    emoji: "📖",
    description: "",
    coverUrl: "",
    featured: false,
  };

  const [bookForm, setBookForm] = useState(emptyBook);

  const loadDashboard = async () => {
    setLoading(true);
    setMessage("");

    const results = await Promise.allSettled([
      apiRequest("/books?limit=100"),
      apiRequest("/orders/admin/all"),
      apiRequest("/users/admin/all"),
    ]);

    if (results[0].status === "fulfilled") {
      setBooks(results[0].value.books || []);
    }

    if (results[1].status === "fulfilled") {
      setOrders(results[1].value.orders || []);
    }

    if (results[2].status === "fulfilled") {
      setUsers(results[2].value.users || []);
    }

    const failed = results.filter(
      (result) => result.status === "rejected"
    );

    if (failed.length) {
      setMessage(
        "Some dashboard data could not load. Check Admin access and server connection."
      );
    }

    setLoading(false);
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const saveBook = async (event) => {
    event.preventDefault();
    setMessage("");

    try {
      const payload = {
        ...bookForm,
        price: Number(bookForm.price),
        stock: Number(bookForm.stock),
      };

      if (editingId) {
        await apiRequest(
          `/books/admin/${encodeURIComponent(editingId)}`,
          {
            method: "PATCH",
            body: payload,
          }
        );

        setMessage("Book updated successfully.");
      } else {
        await apiRequest("/books/admin", {
          method: "POST",
          body: payload,
        });

        setMessage("Book added successfully.");
      }

      setBookForm(emptyBook);
      setEditingId(null);

      await loadDashboard();
    } catch (error) {
      setMessage(error.message || "Could not save book.");
    }
  };

  const editBook = (book) => {
    setEditingId(book.id);

    setBookForm({
      title: book.title || "",
      author: book.author || "",
      category: book.category || "",
      price: book.priceValue ?? "",
      stock: book.stock ?? 0,
      emoji: book.emoji || "📖",
      description: book.description || "",
      coverUrl: book.coverUrl || "",
      featured: Boolean(book.featured),
    });

    setSection("books");
  };

  const deleteBook = async (id) => {
    if (!window.confirm("Are you sure you want to delete this book?")) {
      return;
    }

    try {
      await apiRequest(
        `/books/admin/${encodeURIComponent(id)}`,
        {
          method: "DELETE",
        }
      );

      setMessage("Book deleted successfully.");

      await loadDashboard();
    } catch (error) {
      setMessage(error.message || "Could not delete book.");
    }
  };

  const updateOrderStatus = async (id, status) => {
    try {
      await apiRequest(`/orders/admin/${id}/status`, {
        method: "PATCH",
        body: { status },
      });

      setMessage("Order status updated.");

      await loadDashboard();
    } catch (error) {
      setMessage(error.message || "Could not update order.");
    }
  };

  const totalSales = orders
    .filter((order) => order.paymentStatus === "paid")
    .reduce(
      (sum, order) => sum + Number(order.total || 0),
      0
    );

  const paidOrders = orders.filter(
    (order) => order.paymentStatus === "paid"
  ).length;

  const pendingOrders = orders.filter(
    (order) => order.status === "placed"
  ).length;

  const money = (value) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(Number(value || 0));

  const sections = [
    ["overview", "Dashboard Overview"],
    ["books", "Manage Books"],
    ["orders", "Manage Orders"],
    ["users", "Manage Users"],
    ["sales", "Sales Report"],
  ];

  return (
    <main
      className="admin-dashboard"
      style={{
        padding: "24px",
        maxWidth: "1200px",
        margin: "auto",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "12px",
        }}
      >
        <div>
          <h1>✨ The Magic Shelf Admin</h1>
          <p>Manage your online bookstore</p>
        </div>

        <div style={{ display: "flex", gap: "10px" }}>
          <Link to="/" className="explore-btn">
            Visit Store
          </Link>

          <button type="button" onClick={onLogout}>
            Admin Logout
          </button>
        </div>
      </div>

      <nav
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "8px",
          margin: "24px 0",
        }}
      >
        {sections.map(([key, label]) => (
          <button
            key={key}
            onClick={() => setSection(key)}
            style={{
              padding: "10px 14px",
              borderRadius: "8px",
              border: "1px solid #888",
              cursor: "pointer",
              background:
                section === key ? "#6b46c1" : "transparent",
              color: section === key ? "white" : "inherit",
            }}
          >
            {label}
          </button>
        ))}
      </nav>

      {message && (
        <p
          role="status"
          style={{
            padding: "12px",
            background: "#eee",
            color: "#333",
            borderRadius: "8px",
          }}
        >
          {message}
        </p>
      )}

      {loading ? (
        <p>Loading dashboard...</p>
      ) : (
        <>
          {section === "overview" && (
            <>
              <h2>Dashboard Overview</h2>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns:
                    "repeat(auto-fit, minmax(160px, 1fr))",
                  gap: "14px",
                }}
              >
                {[
                  ["Total Books", books.length],
                  ["Total Orders", orders.length],
                  ["Total Users", users.length],
                  ["Pending Orders", pendingOrders],
                  ["Paid Orders", paidOrders],
                  ["Paid Revenue", money(totalSales)],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    style={{
                      padding: "20px",
                      border: "1px solid #999",
                      borderRadius: "12px",
                    }}
                  >
                    <p>{label}</p>
                    <h2>{value}</h2>
                  </div>
                ))}
              </div>
            </>
          )}

          {section === "books" && (
            <>
              <h2>{editingId ? "Edit Book" : "Add New Book"}</h2>

              <form
                onSubmit={saveBook}
                style={{
                  display: "grid",
                  gap: "12px",
                  maxWidth: "600px",
                  marginBottom: "30px",
                }}
              >
                <input
                  required
                  placeholder="Book title"
                  value={bookForm.title}
                  onChange={(e) =>
                    setBookForm({
                      ...bookForm,
                      title: e.target.value,
                    })
                  }
                />

                <input
                  required
                  placeholder="Author"
                  value={bookForm.author}
                  onChange={(e) =>
                    setBookForm({
                      ...bookForm,
                      author: e.target.value,
                    })
                  }
                />

                <input
                  required
                  placeholder="Category"
                  value={bookForm.category}
                  onChange={(e) =>
                    setBookForm({
                      ...bookForm,
                      category: e.target.value,
                    })
                  }
                />

                <input
                  required
                  type="number"
                  min="0"
                  placeholder="Price"
                  value={bookForm.price}
                  onChange={(e) =>
                    setBookForm({
                      ...bookForm,
                      price: e.target.value,
                    })
                  }
                />

                <input
                  type="number"
                  min="0"
                  placeholder="Stock"
                  value={bookForm.stock}
                  onChange={(e) =>
                    setBookForm({
                      ...bookForm,
                      stock: e.target.value,
                    })
                  }
                />

                <input
                  placeholder="Emoji (optional)"
                  value={bookForm.emoji}
                  onChange={(e) =>
                    setBookForm({
                      ...bookForm,
                      emoji: e.target.value,
                    })
                  }
                />

                <input
                  placeholder="Cover image URL (optional)"
                  value={bookForm.coverUrl}
                  onChange={(e) =>
                    setBookForm({
                      ...bookForm,
                      coverUrl: e.target.value,
                    })
                  }
                />

                <textarea
                  placeholder="Book description"
                  value={bookForm.description}
                  onChange={(e) =>
                    setBookForm({
                      ...bookForm,
                      description: e.target.value,
                    })
                  }
                />

                <label>
                  <input
                    type="checkbox"
                    checked={bookForm.featured}
                    onChange={(e) =>
                      setBookForm({
                        ...bookForm,
                        featured: e.target.checked,
                      })
                    }
                  />
                  Featured book
                </label>

                <button type="submit">
                  {editingId ? "Update Book" : "Add Book"}
                </button>

                {editingId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(null);
                      setBookForm(emptyBook);
                    }}
                  >
                    Cancel Editing
                  </button>
                )}
              </form>

              <h2>All Books ({books.length})</h2>

              <div style={{ overflowX: "auto" }}>
                <table
                  style={{
                    width: "100%",
                    borderCollapse: "collapse",
                  }}
                >
                  <thead>
                    <tr>
                      <th>Book</th>
                      <th>Category</th>
                      <th>Price</th>
                      <th>Stock</th>
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {books.map((book) => (
                      <tr key={book.id}>
                        <td>
                          {book.emoji} {book.title}
                        </td>
                        <td>{book.category}</td>
                        <td>{money(book.priceValue)}</td>
                        <td>{book.stock}</td>
                        <td>
                          <button onClick={() => editBook(book)}>
                            Edit
                          </button>{" "}
                          <button onClick={() => deleteBook(book.id)}>
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {section === "orders" && (
            <>
              <h2>Manage Orders ({orders.length})</h2>

              <div style={{ overflowX: "auto" }}>
                <table
                  style={{
                    width: "100%",
                    borderCollapse: "collapse",
                  }}
                >
                  <thead>
                    <tr>
                      <th>Order ID</th>
                      <th>Customer</th>
                      <th>Total</th>
                      <th>Payment</th>
                      <th>Status</th>
                      <th>Update</th>
                    </tr>
                  </thead>

                  <tbody>
                    {orders.map((order) => (
                      <tr key={order._id}>
                        <td>{order._id}</td>

                        <td>
                          {order.shipping?.fullName ||
                            order.user?.name ||
                            "Customer"}
                        </td>

                        <td>{money(order.total)}</td>
                        <td>{order.paymentStatus}</td>
                        <td>{order.status}</td>

                        <td>
                          <select
                            value={order.status}
                            onChange={(e) =>
                              updateOrderStatus(
                                order._id,
                                e.target.value
                              )
                            }
                          >
                            {[
                              "placed",
                              "processing",
                              "shipped",
                              "delivered",
                              "cancelled",
                            ].map((status) => (
                              <option key={status} value={status}>
                                {status}
                              </option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {section === "users" && (
            <>
              <h2>Manage Users ({users.length})</h2>

              <div style={{ overflowX: "auto" }}>
                <table
                  style={{
                    width: "100%",
                    borderCollapse: "collapse",
                  }}
                >
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Role</th>
                      <th>Verified</th>
                      <th>Orders</th>
                    </tr>
                  </thead>

                  <tbody>
                    {users.map((user) => (
                      <tr key={user.id}>
                        <td>{user.name}</td>
                        <td>{user.email}</td>
                        <td>{user.role}</td>
                        <td>{user.isVerified ? "Yes" : "No"}</td>
                        <td>{user.totalOrders}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {section === "sales" && (
            <>
              <h2>Sales Report</h2>

              <div
                style={{
                  padding: "20px",
                  border: "1px solid #999",
                  borderRadius: "12px",
                }}
              >
                <p>Total Orders: {orders.length}</p>
                <p>Successfully Paid Orders: {paidOrders}</p>
                <p>Pending Orders: {pendingOrders}</p>

                <h2>Total Confirmed Revenue: {money(totalSales)}</h2>

                <p>
                  Revenue calculation includes orders with payment
                  status marked as paid.
                </p>
              </div>
            </>
          )}
        </>
      )}
    </main>
  );
}

// ADMIN ROUTE PROTECTION
function AdminProtectedRoute({ children }) {
  const [status, setStatus] = useState("checking");

  useEffect(() => {
    let active = true;

    const token = localStorage.getItem("magic-shelf-token");

    if (!token) {
      setStatus("denied");
      return () => {
        active = false;
      };
    }

    apiRequest("/auth/me")
      .then((result) => {
        if (!active) return;

        if (result.user?.role === "admin") {
          setStatus("allowed");
        } else {
          setStatus("denied");
        }
      })
      .catch(() => {
        if (active) {
          setStatus("denied");
        }
      });

    return () => {
      active = false;
    };
  }, []);

  if (status === "checking") {
    return (
      <main style={{ padding: "40px", textAlign: "center" }}>
        <h2>Verifying Admin Access...</h2>
        <p>Please wait.</p>
      </main>
    );
  }

  if (status === "denied") {
    return <Navigate to="/login?mode=admin" replace />;
  }

  return children;
}

function App() {
  const [cartItems, setCartItems] = useState(() =>
    readStoredJson("magic-shelf-cart", [])
  );

  const [searchQuery, setSearchQuery] = useState("");

  const [wishlistIds, setWishlistIds] = useState(() =>
    readStoredJson("magic-shelf-wishlist", [])
  );

  const [user, setUser] = useState(() =>
    readStoredJson("magic-shelf-user", null)
  );

  useEffect(() => {
    localStorage.setItem(
      "magic-shelf-cart",
      JSON.stringify(cartItems)
    );
  }, [cartItems]);

  useEffect(() => {
    localStorage.setItem(
      "magic-shelf-wishlist",
      JSON.stringify(wishlistIds)
    );
  }, [wishlistIds]);

  useEffect(() => {
    const updateUser = () =>
      setUser(readStoredJson("magic-shelf-user", null));

    window.addEventListener(
      "magic-shelf-auth-change",
      updateUser
    );

    window.addEventListener("storage", updateUser);

    return () => {
      window.removeEventListener(
        "magic-shelf-auth-change",
        updateUser
      );

      window.removeEventListener("storage", updateUser);
    };
  }, []);

  useEffect(() => {
    if (!user || !localStorage.getItem("magic-shelf-token")) {
      return undefined;
    }

    let active = true;

    apiRequest("/books/wishlist/mine")
      .then((result) => {
        if (active) {
          setWishlistIds(result.books.map((book) => book.id));
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [user]);

  const addToCart = (book) => {
    setCartItems((items) => {
      const existingBook = items.find(
        (item) => item.id === book.id
      );

      return existingBook
        ? items.map((item) =>
            item.id === book.id
              ? {
                  ...item,
                  quantity: item.quantity + 1,
                }
              : item
          )
        : [...items, { ...book, quantity: 1 }];
    });
  };

  const updateQuantity = (id, change) => {
    setCartItems((items) =>
      items.flatMap((item) => {
        if (item.id !== id) return [item];

        const quantity = item.quantity + change;

        return quantity > 0
          ? [{ ...item, quantity }]
          : [];
      })
    );
  };

  const toggleWishlist = (book) => {
    const alreadySaved = wishlistIds.includes(book.id);

    setWishlistIds((ids) =>
      alreadySaved
        ? ids.filter((id) => id !== book.id)
        : [...ids, book.id]
    );

    if (localStorage.getItem("magic-shelf-token")) {
      apiRequest(
        `/books/wishlist/${encodeURIComponent(book.id)}`,
        {
          method: "PUT",
        }
      ).catch(() => {
        setWishlistIds((ids) =>
          alreadySaved
            ? [...ids, book.id]
            : ids.filter((id) => id !== book.id)
        );
      });
    }
  };

  const logout = () => {
    localStorage.removeItem("magic-shelf-token");
    localStorage.removeItem("magic-shelf-user");

    setUser(null);

    window.dispatchEvent(
      new Event("magic-shelf-auth-change")
    );
  };

  const adminLogout = () => {
    logout();
    window.location.href = "/login?mode=admin";
  };

  const cartCount = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const showSearchResults = () => {
    window.setTimeout(() => {
      document.getElementById("books")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 0);
  };

  const homeProps = {
    cartCount,
    onAddToCart: addToCart,
    searchQuery,
    onSearchChange: setSearchQuery,
    onSearch: showSearchResults,
    user,
    onLogout: logout,
  };

  return (
    <Routes>
      <Route path="/" element={<Home {...homeProps} />} />

      <Route path="/home" element={<Home {...homeProps} />} />

      <Route path="/login" element={<Login />} />

      {/* Admin entry point */}
      <Route
        path="/admin"
        element={<Navigate to="/login?mode=admin" replace />}
      />

      {/* Protected Admin Dashboard */}
      <Route
        path="/admin/dashboard"
        element={
          <AdminProtectedRoute>
            <AdminDashboard onLogout={adminLogout} />
          </AdminProtectedRoute>
        }
      />

      <Route
        path="/cart"
        element={
          <Cart
            items={cartItems}
            onUpdateQuantity={updateQuantity}
          />
        }
      />

      <Route
        path="/checkout"
        element={
          <Checkout
            items={cartItems}
            user={user}
            onOrderPlaced={() => setCartItems([])}
          />
        }
      />

      <Route
        path="/orders"
        element={<Orders user={user} />}
      />

      <Route
        path="/wishlist"
        element={
          <Wishlist
            user={user}
            onAddToCart={addToCart}
          />
        }
      />

      <Route
        path="/category/:categoryName"
        element={
          <CategoryBooks
            cartCount={cartCount}
            onAddToCart={addToCart}
            wishlistIds={wishlistIds}
            onToggleWishlist={toggleWishlist}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onSearch={showSearchResults}
            user={user}
            onLogout={logout}
          />
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
