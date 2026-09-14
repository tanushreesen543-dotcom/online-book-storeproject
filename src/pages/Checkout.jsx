import { useState } from "react";
import { Link } from "react-router-dom";
import "./Cart.css";

const getPrice = (price) => Number(String(price).replace(/[^0-9]/g, ""));

function loadRazorpay() {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

function Checkout({ items }) {
  const [message, setMessage] = useState("");
  const total = items.reduce((sum, item) => sum + getPrice(item.price) * item.quantity, 0);

  const payWithRazorpay = async () => {
    setMessage("");
    try {
      const response = await fetch("/api/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: total * 100, items }),
      });
      if (!response.ok) throw new Error("Unable to create payment order");
      const order = await response.json();
      const loaded = await loadRazorpay();
      if (!loaded) throw new Error("Razorpay checkout could not load");
      new window.Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: "INR",
        name: "The Magic Shelf",
        description: `${items.length} book order`,
        order_id: order.id,
        theme: { color: "#b8862f" },
        handler: () => setMessage("Payment received. Your payment is being verified."),
      }).open();
    } catch {
      setMessage("Razorpay is not configured yet. Add the secure /api/create-order server endpoint and Razorpay test or live keys before accepting payments.");
    }
  };

  return (
    <main className="cart-page">
      <div className="cart-header"><Link to="/cart" className="back-link">Back to cart</Link><h1>Checkout</h1><p>Review your order, then pay securely through Razorpay.</p></div>
      {items.length === 0 ? (
        <section className="empty-cart"><span aria-hidden="true">Books</span><h2>No books selected</h2><p>Add books to your cart before checking out.</p><Link to="/" className="shop-link">Browse books</Link></section>
      ) : (
        <section className="cart-layout">
          <div className="cart-items">{items.map((item) => <article className="cart-item" key={item.id}><div className="cart-book-icon" aria-hidden="true">{item.emoji}</div><div className="cart-book-details"><h2>{item.title}</h2><p>by {item.author} · Quantity: {item.quantity}</p><strong>{item.price}</strong></div></article>)}</div>
          <aside className="order-summary"><h2>Payment Summary</h2><div><span>Books</span><span>₹{total}</span></div><div><span>Delivery</span><span>Free</span></div><hr /><div className="total"><span>To pay</span><span>₹{total}</span></div><button className="checkout-button" onClick={payWithRazorpay}>Pay with Razorpay</button>{message && <p className="payment-message" role="status">{message}</p>}</aside>
        </section>
      )}
    </main>
  );
}

export default Checkout;
