import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../lib/api.js";
import "./Cart.css";

function Orders({ user }) {
  const [orders, setOrders] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(Boolean(user));
  const loadOrders = useCallback(async () => {
    try {
      const result = await apiRequest("/orders/mine");
      setOrders(result.orders);
      setMessage("");
    } catch (error) { setMessage(error.message); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => {
    if (!user) return undefined;
    let active = true;
    apiRequest("/orders/mine").then((result) => { if (active) { setOrders(result.orders); setMessage(""); } })
      .catch((error) => { if (active) setMessage(error.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [user]);

  const cancelOrder = async (id) => {
    try { await apiRequest(`/orders/${id}/cancel`, { method: "PATCH" }); await loadOrders(); }
    catch (error) { setMessage(error.message); }
  };

  return <main className="cart-page"><header className="cart-header"><Link to="/" className="back-link">Continue shopping</Link><h1>Your orders</h1><p>Review your order history and delivery status.</p></header>
    {!user ? <section className="empty-cart"><h2>Sign in to view your orders</h2><Link to="/login" className="shop-link">Sign in</Link></section> : loading ? <p>Loading your orders…</p> : message ? <p className="payment-message" role="alert">{message}</p> : !orders.length ? <section className="empty-cart"><h2>No orders yet</h2><p>Your placed orders will appear here.</p><Link to="/" className="shop-link">Browse books</Link></section> : <section className="orders-list">{orders.map((order) => <article className="order-card" key={order._id}><div className="order-card-heading"><div><h2>Order {order._id.slice(-8).toUpperCase()}</h2><p>{new Date(order.createdAt).toLocaleDateString()}</p></div><strong className={`order-status order-status--${order.status}`}>{order.status.replaceAll("_", " ")}</strong></div><ul>{order.items.map((item) => <li key={item.book}>{item.title} × {item.quantity} <span>₹{item.unitPrice * item.quantity}</span></li>)}</ul><div className="order-card-total"><span>Total · Cash on delivery</span><strong>₹{order.total}</strong></div>{order.status === "placed" && <button type="button" className="cancel-order" onClick={() => cancelOrder(order._id)}>Cancel order</button>}</article>)}</section>}
  </main>;
}

export default Orders;
