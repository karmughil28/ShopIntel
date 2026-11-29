import { useEffect, useState } from "react";
import api from "../services/api";

function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await api.get("/orders");
        setOrders(response.data.orders || []);
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load orders."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  const formatDate = (date) =>
    date ? new Date(date).toLocaleDateString("en-IN") : "-";

  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount || 0);

  return (
    <section style={{ padding: "24px" }}>
      <div style={{ marginBottom: "24px" }}>
        <p className="eyebrow">ORDER MANAGEMENT</p>
        <h1>Orders</h1>
        <p>View customer purchases and transaction details.</p>
      </div>

      {loading && <p>Loading orders...</p>}

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      {!loading && !error && (
        <>
          <div className="stats-grid">
            <div className="stat-card">
              <p>TOTAL ORDERS</p>
              <h2>{orders.length}</h2>
            </div>

            <div className="stat-card blue-card">
              <p>TOTAL REVENUE</p>
              <h2>
                {formatCurrency(
                  orders.reduce(
                    (total, order) =>
                      total + Number(order.totalAmount || 0),
                    0
                  )
                )}
              </h2>
            </div>
          </div>

          <div
            style={{
              overflowX: "auto",
              marginTop: "24px",
              border: "2px solid #222",
              background: "#fff",
            }}
          >
            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                minWidth: "700px",
              }}
            >
              <thead>
                <tr style={{ background: "#e9e4d8" }}>
                  {[
                    "ORDER ID",
                    "CUSTOMER",
                    "DATE",
                    "ITEMS",
                    "PAYMENT",
                    "TOTAL",
                  ].map((heading) => (
                    <th
                      key={heading}
                      style={{
                        padding: "14px",
                        textAlign: "left",
                        borderBottom: "2px solid #222",
                      }}
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {orders.map((order) => (
                  <tr key={order._id}>
                    <td style={cellStyle}>
                      #{order._id.slice(-6).toUpperCase()}
                    </td>

                    <td style={cellStyle}>
                      {order.customer?.name || "Customer"}
                      <br />
                      <small>
                        {order.customer?.email || ""}
                      </small>
                    </td>

                    <td style={cellStyle}>
                      {formatDate(order.purchaseDate)}
                    </td>

                    <td style={cellStyle}>
                      {order.products?.reduce(
                        (total, item) =>
                          total + Number(item.quantity || 0),
                        0
                      ) || 0}
                    </td>

                    <td style={cellStyle}>
                      {order.paymentMethod || "-"}
                    </td>

                    <td style={cellStyle}>
                      <strong>
                        {formatCurrency(order.totalAmount)}
                      </strong>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {orders.length === 0 && (
              <p style={{ padding: "20px" }}>
                No orders found.
              </p>
            )}
          </div>
        </>
      )}
    </section>
  );
}

const cellStyle = {
  padding: "14px",
  borderBottom: "1px solid #ddd",
  textAlign: "left",
};

export default Orders;