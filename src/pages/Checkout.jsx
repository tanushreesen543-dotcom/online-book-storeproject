
import { useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../lib/api.js";
import "./Cart.css";

const getPrice = (price) =>
  Number(String(price).replace(/[^0-9]/g, ""));

function loadRazorpayScript() {
  return new Promise((resolve, reject) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";

    script.onload = () => resolve(true);
    script.onerror = () =>
      reject(new Error("Could not load Razorpay checkout. Check your internet connection."));

    document.body.appendChild(script);
  });
}

function Checkout({ items, user, onOrderPlaced }) {
  const [shipping, setShipping] = useState({
    fullName: user?.name || "",
    phone: "",
    address: "",
    city: "",
    postalCode: "",
  });

  const [paymentMethod, setPaymentMethod] = useState("cash_on_delivery");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [order, setOrder] = useState(null);

  const total = items.reduce(
    (sum, item) => sum + getPrice(item.price) * item.quantity,
    0
  );

  const updateField = (event) => {
    setShipping((values) => ({
      ...values,
      [event.target.name]: event.target.value,
    }));
  };

  const cancelPendingOrder = async (orderId) => {
    try {
      await apiRequest(`/orders/${orderId}/cancel`, {
        method: "PATCH",
      });
    } catch {
      // The order can still be checked from the orders page.
    }
  };

  const placeOrder = async (event) => {
    event.preventDefault();
    setMessage("");
    setIsSubmitting(true);

    try {
      const orderItems = items.map(({ id, quantity }) => ({
        id,
        quantity,
      }));

      // Cash on delivery
      if (paymentMethod === "cash_on_delivery") {
        const result = await apiRequest("/orders", {
          method: "POST",
          body: JSON.stringify({
            items: orderItems,
            shipping,
          }),
        });

        setOrder(result.order);
        setMessage(result.message);
        onOrderPlaced();
        return;
      }

      // Razorpay online payment
      await loadRazorpayScript();

      const result = await apiRequest("/orders/razorpay/create", {
        method: "POST",
        body: JSON.stringify({
          items: orderItems,
          shipping,
        }),
      });

      const options = {
        key: result.keyId,
        amount: result.amount,
        currency: result.currency,
        name: result.name,
        description: result.description,
        order_id: result.razorpayOrderId,

        prefill: {
          name: shipping.fullName,
          contact: shipping.phone,
        },

        theme: {
          color: "#8b5cf6",
        },

        handler: async (paymentResponse) => {
          setIsSubmitting(true);
          setMessage("Verifying your payment...");

          try {
            const verification = await apiRequest(
              "/orders/razorpay/verify",
              {
                method: "POST",
                body: JSON.stringify({
                  orderId: result.orderId,
                  razorpay_order_id: paymentResponse.razorpay_order_id,
                  razorpay_payment_id: paymentResponse.razorpay_payment_id,
                  razorpay_signature: paymentResponse.razorpay_signature,
                }),
              }
            );

            setOrder({
              ...verification.order,
              id: verification.order._id || verification.order.id,
            });

            setMessage(verification.message);
            onOrderPlaced();
          } catch (error) {
            setMessage(error.message);
          } finally {
            setIsSubmitting(false);
          }
        },

        modal: {
          ondismiss: async () => {
            await cancelPendingOrder(result.orderId);
            setMessage("Payment cancelled. You can try again.");
            setIsSubmitting(false);
          },
        },
      };

      const razorpay = new window.Razorpay(options);

      razorpay.on("payment.failed", async (response) => {
        await cancelPendingOrder(result.orderId);

        setMessage(
          response.error?.description ||
          "Payment failed. Please try again."
        );

        setIsSubmitting(false);
      });

      razorpay.open();
    } catch (error) {
      setMessage(error.message);
      setIsSubmitting(false);
    }
  };

  if (order) {
    return (
      <main className="cart-page">
        <section className="empty-cart">
          <span aria-hidden="true">✓</span>
          <h1>Order placed</h1>
          <p>{message || "Your books are on their way."}</p>
          <p>Order reference: {order.id}</p>
          <Link to="/orders" className="shop-link">
            View your orders
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main className="cart-page">
      <div className="cart-header">
        <Link to="/cart" className="back-link">
          Back to cart
        </Link>

        <h1>Checkout</h1>
        <p>Enter a delivery address and place your order.</p>
      </div>

      {!items.length ? (
        <section className="empty-cart">
          <span aria-hidden="true">📚</span>
          <h2>Your cart is empty</h2>
          <Link to="/" className="shop-link">
            Browse books
          </Link>
        </section>
      ) : !user ? (
        <section className="empty-cart">
          <h2>Sign in to place your order</h2>
          <p>Your cart will stay saved on this device.</p>
          <Link to="/login" className="shop-link">
            Sign in
          </Link>
        </section>
      ) : (
        <section className="cart-layout">
          <form className="shipping-form" onSubmit={placeOrder}>
            <h2>Delivery details</h2>

            <label>
              Full name
              <input
                name="fullName"
                autoComplete="name"
                value={shipping.fullName}
                onChange={updateField}
                required
                minLength={2}
                maxLength={100}
              />
            </label>

            <label>
              Phone number
              <input
                name="phone"
                type="tel"
                autoComplete="tel"
                value={shipping.phone}
                onChange={updateField}
                required
                minLength={7}
                maxLength={20}
              />
            </label>

            <label>
              Street address
              <textarea
                name="address"
                autoComplete="street-address"
                value={shipping.address}
                onChange={updateField}
                required
                minLength={6}
                maxLength={250}
                rows={3}
              />
            </label>

            <div className="shipping-fields">
              <label>
                City
                <input
                  name="city"
                  autoComplete="address-level2"
                  value={shipping.city}
                  onChange={updateField}
                  required
                  minLength={2}
                  maxLength={80}
                />
              </label>

              <label>
                Postal code
                <input
                  name="postalCode"
                  autoComplete="postal-code"
                  value={shipping.postalCode}
                  onChange={updateField}
                  required
                  minLength={4}
                  maxLength={12}
                />
              </label>
            </div>

            <h2>Payment method</h2>

            <label>
              <input
                type="radio"
                name="paymentMethod"
                value="cash_on_delivery"
                checked={paymentMethod === "cash_on_delivery"}
                onChange={(event) => setPaymentMethod(event.target.value)}
              />
              Cash on Delivery
            </label>

            <label>
              <input
                type="radio"
                name="paymentMethod"
                value="razorpay"
                checked={paymentMethod === "razorpay"}
                onChange={(event) => setPaymentMethod(event.target.value)}
              />
              Pay Online (Razorpay Test Mode)
            </label>

            {message && (
              <p className="payment-message" role="alert">
                {message}
              </p>
            )}

            <button
              className="checkout-button"
              type="submit"
              disabled={isSubmitting}
            >
              {isSubmitting
                ? "Please wait..."
                : paymentMethod === "razorpay"
                  ? "Pay Online"
                  : "Place cash on delivery order"}
            </button>
          </form>

          <aside className="order-summary">
            <h2>Order Summary</h2>

            {items.map((item) => (
              <div key={item.id}>
                <span>
                  {item.title} × {item.quantity}
                </span>
                <span>
                  ₹{getPrice(item.price) * item.quantity}
                </span>
              </div>
            ))}

            <hr />

            <div className="total">
              <span>Total</span>
              <span>₹{total}</span>
            </div>

            <p>
              {paymentMethod === "razorpay"
                ? "Pay securely through Razorpay Test Mode."
                : "Pay in cash when your books arrive."}
            </p>
          </aside>
        </section>
      )}
    </main>
  );
}

export default Checkout;

