import { useEffect, useState } from "react";
import api from "../services/api";
import "../styles/CustomerAnalytics.css";

function RFMAnalysis() {
  const [data, setData] = useState(null);
  const [location, setLocation] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchRFMAnalysis = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/customer-analytics/rfm", {
        params: {
          location,
        },
      });

      setData(response.data.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to load RFM analysis"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRFMAnalysis();
  }, [location]);

  if (loading) {
    return (
      <div className="rfm-page">
        <div className="rfm-loading">
          Loading RFM analysis...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rfm-page">
        <div className="rfm-error">
          <h2>Unable to load RFM analysis</h2>
          <p>{error}</p>
          <button onClick={fetchRFMAnalysis}>
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="rfm-page">
      {/* Page Header */}
      <div className="rfm-header">
        <div>
          <p className="rfm-eyebrow">
            CUSTOMER INTELLIGENCE
          </p>

          <h1>RFM Analysis</h1>

          <p>
            Understand customer purchase behaviour using
            Recency, Frequency and Monetary analysis.
          </p>
        </div>

        <select
          value={location}
          onChange={(event) =>
            setLocation(event.target.value)
          }
        >
          <option value="All">All Locations</option>
          <option value="Coimbatore">Coimbatore</option>
          <option value="Chennai">Chennai</option>
        </select>
      </div>

      {/* Summary Statistics */}
      <div className="rfm-stats">
        <div className="rfm-stat">
          <span>Total Customers</span>
          <strong>
            {data?.totalCustomers ?? 0}
          </strong>
        </div>

        <div className="rfm-stat">
          <span>Total Transactions</span>
          <strong>
            {data?.totalTransactions ?? 0}
          </strong>
        </div>

        <div className="rfm-stat">
          <span>Total Revenue</span>
          <strong>
            ₹
            {(data?.totalRevenue ?? 0).toLocaleString(
              "en-IN"
            )}
          </strong>
        </div>
      </div>

      {/* Customer Segments */}
      <section className="rfm-section">
        <h2>Customer Segments</h2>

        <div className="rfm-segments">
          {Object.entries(
            data?.segmentSummary || {}
          ).map(([segment, count]) => (
            <div
              className="rfm-segment"
              key={segment}
            >
              <span>{segment}</span>
              <strong>{count}</strong>
            </div>
          ))}

          {Object.keys(
            data?.segmentSummary || {}
          ).length === 0 && (
            <p className="rfm-empty">
              No customer segments available.
            </p>
          )}
        </div>
      </section>

      {/* Customer RFM Table */}
      <section className="rfm-section">
        <h2>Customer RFM Scores</h2>

        <div className="rfm-table-wrapper">
          <table className="rfm-table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Location</th>
                <th>Recency</th>
                <th>Frequency</th>
                <th>Monetary</th>
                <th>RFM Score</th>
                <th>Segment</th>
              </tr>
            </thead>

            <tbody>
              {data?.customers?.map((customer) => (
                <tr key={customer.customerId}>
                  <td>
                    <strong>{customer.name}</strong>
                    <small>{customer.email}</small>
                  </td>

                  <td>{customer.location}</td>

                  <td>
                    {customer.recency} days
                  </td>

                  <td>
                    {customer.frequency} orders
                  </td>

                  <td>
                    ₹
                    {(
                      customer.monetary ?? 0
                    ).toLocaleString("en-IN")}
                  </td>

                  <td>
                    <strong>
                      {customer.rfmScore}
                    </strong>
                  </td>

                  <td>
                    <span className="rfm-badge">
                      {customer.segment}
                    </span>
                  </td>
                </tr>
              ))}

              {data?.customers?.length === 0 && (
                <tr>
                  <td colSpan="7">
                    No customer transaction data available.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default RFMAnalysis;