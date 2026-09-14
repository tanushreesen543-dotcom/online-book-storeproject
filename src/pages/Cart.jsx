import { Link } from "react-router-dom";
import "./Cart.css";

const getPrice = (price) => Number(String(price).replace(/[^0-9]/g, ""));

function Cart({ items, onUpdateQuantity }) {
  const total = items.reduce((sum, item) => sum + getPrice(item.price) * item.quantity, 0);
  const count = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <main className="cart-page">
      <div className="cart-header">
        <Link to="/" className="back-link">← Continue shopping</Link>
        <h1>Your Book Cart</h1>
        <p>Keep your next great reads together.</p>
      </div>
      {items.length === 0 ? (
        <section className="empty-cart"><span aria-hidden="true">📚</span><h2>Your cart is empty</h2><p>Explore our collection and add a book you love.</p><Link to="/" className="shop-link">Browse books</Link></section>
      ) : (
        <section className="cart-layout">
          <div className="cart-items">{items.map((item) => (
            <article className="cart-item" key={item.id}>
              <div className="cart-book-icon" aria-hidden="true">{item.emoji}</div>
              <div className="cart-book-details"><h2>{item.title}</h2><p>by {item.author}</p><strong>{item.price}</strong></div>
              <div className="quantity-controls" aria-label={`Quantity for ${item.title}`}><button onClick={() => onUpdateQuantity(item.id, -1)} aria-label={`Remove one ${item.title}`}>−</button><span>{item.quantity}</span><button onClick={() => onUpdateQuantity(item.id, 1)} aria-label={`Add one ${item.title}`}>+</button></div>
              <button className="remove-button" onClick={() => onUpdateQuantity(item.id, -item.quantity)}>Remove</button>
            </article>
          ))}</div>
          <aside className="order-summary"><h2>Order Summary</h2><div><span>Books ({count})</span><span>₹{total}</span></div><div><span>Delivery</span><span>Free</span></div><hr /><div className="total"><span>Total</span><span>₹{total}</span></div><Link to="/checkout" className="checkout-button">Proceed to checkout</Link></aside>
        </section>
      )}
    </main>
  );
}

export default Cart;
