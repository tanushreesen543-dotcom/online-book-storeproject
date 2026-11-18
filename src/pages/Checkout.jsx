import { useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../lib/api.js";
import "./Cart.css";

const getPrice = (price) => Number(String(price).replace(/[^0-9]/g, ""));

function Checkout({ items, user, onOrderPlaced }) {
  const [shipping, setShipping] = useState({ fullName: user?.name || "", phone: "", address: "", city: "", postalCode: "" });
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [order, setOrder] = useState(null);
  const total = items.reduce((sum, item) => sum + getPrice(item.price) * item.quantity, 0);

  const updateField = (event) => setShipping((values) => ({ ...values, [event.target.name]: event.target.value }));
  const placeOrder = async (event) => {
    event.preventDefault();
    setMessage("");
    setIsSubmitting(true);
    try {
      const result = await apiRequest("/orders", { method: "POST", body: JSON.stringify({ items: items.map(({ id, quantity }) => ({ id, quantity })), shipping }) });
      setOrder(result.order);
      setMessage(result.message);
      onOrderPlaced();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (order) return <main className="cart-page"><section className="empty-cart"><span aria-hidden="true">✓</span><h1>Order placed</h1><p>{message || "Your books are on their way."}</p><p>Order reference: {order.id}</p><Link to="/orders" className="shop-link">View your orders</Link></section></main>;

  return (
    <main className="cart-page">
      <div className="cart-header"><Link to="/cart" className="back-link">Back to cart</Link><h1>Checkout</h1><p>Enter a delivery address and place your order.</p></div>
      {!items.length ? <section className="empty-cart"><span aria-hidden="true">📚</span><h2>Your cart is empty</h2><Link to="/" className="shop-link">Browse books</Link></section> : !user ? (
        <section className="empty-cart"><h2>Sign in to place your order</h2><p>Your cart will stay saved on this device.</p><Link to="/login" className="shop-link">Sign in</Link></section>
      ) : (
        <section className="cart-layout">
          <form className="shipping-form" onSubmit={placeOrder}>
            <h2>Delivery details</h2>
            <label>Full name<input name="fullName" autoComplete="name" value={shipping.fullName} onChange={updateField} required minLength={2} maxLength={100} /></label>
            <label>Phone number<input name="phone" type="tel" autoComplete="tel" value={shipping.phone} onChange={updateField} required minLength={7} maxLength={20} /></label>
            <label>Street address<textarea name="address" autoComplete="street-address" value={shipping.address} onChange={updateField} required minLength={6} maxLength={250} rows={3} /></label>
            <div className="shipping-fields"><label>City<input name="city" autoComplete="address-level2" value={shipping.city} onChange={updateField} required minLength={2} maxLength={80} /></label><label>Postal code<input name="postalCode" autoComplete="postal-code" value={shipping.postalCode} onChange={updateField} required minLength={4} maxLength={12} /></label></div>
            {message && <p className="payment-message" role="alert">{message}</p>}
            <button className="checkout-button" type="submit" disabled={isSubmitting}>{isSubmitting ? "Placing order…" : "Place cash on delivery order"}</button>
          </form>
          <aside className="order-summary"><h2>Order Summary</h2>{items.map((item) => <div key={item.id}><span>{item.title} × {item.quantity}</span><span>₹{getPrice(item.price) * item.quantity}</span></div>)}<hr /><div className="total"><span>Total</span><span>₹{total}</span></div><p>Pay in cash when your books arrive.</p></aside>
        </section>
      )}
    </main>
  );
}

export default Checkout;
