import { useEffect, useState } from "react";
import api from "../services/api";

function Customers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        const response = await api.get("/customers");
        setCustomers(response.data.customers || []);
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load customers."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchCustomers();
  }, []);

  const totalSpent = customers.reduce(
    (total, customer) => total + (customer.totalSpent || 0),
    0
  );

  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount || 0);

  const formatDate = (date) =>
    date ? new Date(date).toLocaleDateString("en-IN") : "—";

  return (
    <div className="page-container">
      <div className="page-header">
        <p className="eyebrow">CUSTOMER MANAGEMENT</p>
        <h1>Customers</h1>
        <p>View customer details and their purchase activity.</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <p>Total Customers</p>
          <h2>{customers.length}</h2>
        </div>

        <div className="stat-card">
          <p>Total Customer Spending</p>
          <h2>{formatCurrency(totalSpent)}</h2>
        </div>
      </div>

      <div className="content-card">
        <h2>Customer Directory</h2>

        {loading && <p>Loading customers...</p>}

        {error && <p className="error-message">{error}</p>}

        {!loading && !error && customers.length === 0 && (
          <p>No customers found.</p>
        )}

        {!loading && !error && customers.length > 0 && (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Contact</th>
                  <th>Location</th>
                  <th>Orders</th>
                  <th>Total Spent</th>
                  <th>Last Purchase</th>
                </tr>
              </thead>

              <tbody>
                {customers.map((customer) => (
                  <tr key={customer._id}>
                    <td>{customer.name}</td>
                    <td>
                      <div>{customer.email}</div>
                      <small>{customer.phone || "No phone"}</small>
                    </td>
                    <td>{customer.location || "—"}</td>
                    <td>{customer.totalOrders || 0}</td>
                    <td>{formatCurrency(customer.totalSpent)}</td>
                    <td>{formatDate(customer.lastPurchaseDate)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default Customers;