import { useCallback, useEffect, useState } from "react";
import api from "../services/api";
import "./MarketplaceOrders.css";

const statusFlow = ["pending", "confirmed", "processing", "shipped", "delivered"];

const getNextStatus = (status = "pending") => {
  const index = statusFlow.indexOf(status);
  return index >= 0 ? statusFlow[index + 1] : null;
};

const formatStatus = (status = "pending") =>
  status.charAt(0).toUpperCase() + status.slice(1);

function MarketplaceOrders({ user }) {
  const isSupplier = user?.role === "supplier";
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyOrder, setBusyOrder] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadOrders = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const endpoint = isSupplier
        ? "/marketplace/orders/supplier"
        : "/marketplace/orders/my";

      const response = await api.get(endpoint);
      setOrders(response.data.orders || []);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load orders.");
    } finally {
      setLoading(false);
    }
  }, [isSupplier]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const updateStatus = async (orderId, status) => {
    try {
      setBusyOrder(orderId);
      setError("");
      setMessage("");

      await api.patch(`/marketplace/orders/${orderId}/status`, { status });
      setMessage(`Order status updated to ${formatStatus(status)}.`);
      await loadOrders();
    } catch (err) {
      setError(err.response?.data?.message || "Status update failed.");
    } finally {
      setBusyOrder("");
    }
  };

  const cancelOrder = async (orderId) => {
    const confirmed = window.confirm(
      "Cancel this order? Stock will be restored."
    );
    if (!confirmed) return;

    try {
      setBusyOrder(orderId);
      setError("");
      setMessage("");

      await api.patch(`/marketplace/orders/${orderId}/cancel`);
      setMessage("Order cancelled. Stock has been restored.");
      await loadOrders();
    } catch (err) {
      setError(err.response?.data?.message || "Order cancellation failed.");
    } finally {
      setBusyOrder("");
    }
  };

  if (loading) {
    return <main className="market-orders"><p>Loading orders...</p></main>;
  }

  return (
    <main className="market-orders">
      <div className="orders-heading">
        <div>
          <p className="orders-eyebrow">SHOPINTEL MARKETPLACE</p>
          <h1>{isSupplier ? "Received Orders" : "My Orders"}</h1>
          <p className="orders-subtitle">
            {isSupplier
              ? "Manage orders containing your products."
              : "Track your purchases and delivery progress."}
          </p>
        </div>

        <button className="orders-refresh" onClick={loadOrders}>
          Refresh
        </button>
      </div>

      {error && <div className="orders-alert error">{error}</div>}
      {message && <div className="orders-alert success">{message}</div>}

      {orders.length === 0 ? (
        <section className="orders-empty">
          <h2>No orders yet</h2>
          <p>Your orders will appear here after an order is placed.</p>
        </section>
      ) : (
        <div className="orders-list">
          {orders.map((order) => {
            const items = order.items || [];
            const nextStatus = getNextStatus(
              items[0]?.status || order.status || "pending"
            );
            const isCancelled = order.status === "cancelled";
            const canCancel =
              !isSupplier &&
              order.status === "pending" &&
              items.every((item) => (item.status || "pending") === "pending");

            return (
              <article className="market-order-card" key={order._id}>
                <div className="order-card-top">
                  <div>
                    <span className="order-label">ORDER ID</span>
                    <h2>#{order._id.slice(-8).toUpperCase()}</h2>
                    <p className="order-date">
                      {new Date(order.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <span className={`order-status status-${order.status || "pending"}`}>
                    {formatStatus(order.status)}
                  </span>
                </div>

                <div className="order-items">
                  {items.map((item, index) => (
                    <div className="order-item" key={`${item.product}-${index}`}>
                      <div className="order-item-info">
                        <strong>{item.productName}</strong>
                        <span>
                          {item.quantity} × ₹{Number(item.price).toFixed(2)}
                        </span>
                      </div>
                      <div className="order-item-right">
                        <strong>₹{Number(item.subtotal).toFixed(2)}</strong>
                        <span className={`item-status status-${item.status || "pending"}`}>
                          {formatStatus(item.status || "pending")}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="order-card-bottom">
                  <div>
                    <span className="order-label">TOTAL</span>
                    <strong className="order-total">
                      ₹{Number(
                        isSupplier ? order.supplierTotal : order.totalAmount
                      ).toFixed(2)}
                    </strong>
                  </div>

                  <div className="order-actions">
                    {isSupplier && nextStatus && !isCancelled && (
                      <button
                        className="order-action primary"
                        disabled={busyOrder === order._id}
                        onClick={() => updateStatus(order._id, nextStatus)}
                      >
                        {busyOrder === order._id
                          ? "Updating..."
                          : `Mark ${formatStatus(nextStatus)}`}
                      </button>
                    )}

                    {canCancel && (
                      <button
                        className="order-action danger"
                        disabled={busyOrder === order._id}
                        onClick={() => cancelOrder(order._id)}
                      >
                        {busyOrder === order._id ? "Cancelling..." : "Cancel Order"}
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}

export default MarketplaceOrders;
