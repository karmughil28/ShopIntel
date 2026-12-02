import api from "../services/api";
import "./CartPage.css";

function CartPage({ cart, setCart, setActivePage }) {
  const [placingOrder, setPlacingOrder] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const updateQuantity = (productId, quantity) => {
    if (quantity < 1) return;

    setCart((previous) =>
      previous.map((item) =>
        item._id === productId
          ? {
              ...item,
              cartQuantity: Math.min(
                quantity,
                Number(item.quantity)
              ),
            }
          : item
      )
    );
  };

  const removeItem = (productId) => {
    setCart((previous) =>
      previous.filter((item) => item._id !== productId)
    );
  };

  const totalAmount = cart.reduce(
    (total, item) =>
      total + Number(item.price) * Number(item.cartQuantity),
    0
  );

  const placeOrder = async () => {
    try {
      setPlacingOrder(true);
      setError("");
      setMessage("");

      const response = await api.post(
        "/marketplace/orders",
        {
          items: cart.map((item) => ({
            productId: item._id,
            quantity: item.cartQuantity,
          })),
        }
      );

      setCart([]);
      setMessage(
        response.data.message || "Order placed successfully."
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to place order. Please check stock and try again."
      );
    } finally {
      setPlacingOrder(false);
    }
  };

  return (
    <div className="cart-page">
      <div className="cart-heading">
        <div>
          <p className="cart-eyebrow">SHOPINTEL / MARKETPLACE</p>
          <h1>Your Cart</h1>
          <p>Review your items before placing the order.</p>
        </div>
        <strong>{cart.length} ITEMS</strong>
      </div>

      {message && (
        <div className="cart-message cart-success">
          {message}
          <button onClick={() => setActivePage("Orders")}>
            View Orders
          </button>
        </div>
      )}

      {error && <div className="cart-message cart-error">{error}</div>}

      {cart.length === 0 ? (
        <div className="cart-empty">
          <h2>Your cart is empty</h2>
          <p>Add products from the marketplace to get started.</p>
          <button onClick={() => setActivePage("Products")}>
            Browse Products
          </button>
        </div>
      ) : (
        <>
          <div className="cart-items">
            {cart.map((item) => (
              <div className="cart-item" key={item._id}>
                <div className="cart-item-info">
                  <h3>{item.name}</h3>
                  <p>{item.category || "Product"}</p>
                  <strong>₹{Number(item.price).toLocaleString("en-IN")}</strong>
                </div>

                <div className="cart-item-controls">
                  <button
                    onClick={() =>
                      updateQuantity(
                        item._id,
                        Number(item.cartQuantity) - 1
                      )
                    }
                    disabled={item.cartQuantity <= 1}
                  >
                    −
                  </button>

                  <span>{item.cartQuantity}</span>

                  <button
                    onClick={() =>
                      updateQuantity(
                        item._id,
                        Number(item.cartQuantity) + 1
                      )
                    }
                    disabled={item.cartQuantity >= Number(item.quantity)}
                  >
                    +
                  </button>
                </div>

                <strong className="cart-item-subtotal">
                  ₹
                  {(
                    Number(item.price) * Number(item.cartQuantity)
                  ).toLocaleString("en-IN")}
                </strong>

                <button
                  className="cart-remove-btn"
                  onClick={() => removeItem(item._id)}
                >
                  Remove
                </button>
              </div>
            ))}
          </div>

          <div className="cart-summary">
            <div>
              <span>Order Total</span>
              <strong>₹{totalAmount.toLocaleString("en-IN")}</strong>
            </div>

            <button
              onClick={placeOrder}
              disabled={placingOrder || cart.length === 0}
            >
              {placingOrder ? "Placing Order..." : "Place Order"}
            </button>
          </div>
        </>
      )}
    </div>
  );
}

import { useState } from "react";

export default CartPage;
