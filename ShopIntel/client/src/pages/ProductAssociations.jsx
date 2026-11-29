import { useEffect, useState } from "react";
import api from "../services/api";
import "../styles/CustomerAnalytics.css";

function ProductAssociations() {
  const [data, setData] = useState(null);
  const [location, setLocation] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchAssociations = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(
        "/product-associations",
        {
          params: {
            location,
            minSupport: 0.01,
            minConfidence: 0.1,
            limit: 50,
          },
        }
      );

      setData(response.data.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to load product associations"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAssociations();
  }, [location]);

  if (loading) {
    return (
      <div className="rfm-page">
        <div className="rfm-loading">
          Loading product association analysis...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rfm-page">
        <div className="rfm-error">
          <h2>Unable to load associations</h2>
          <p>{error}</p>

          <button onClick={fetchAssociations}>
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
            MARKET BASKET INTELLIGENCE
          </p>

          <h1>Product Associations</h1>

          <p>
            Discover products customers frequently
            purchase together and identify cross-selling
            opportunities.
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

      {/* Summary */}
      <div className="rfm-stats">
        <div className="rfm-stat">
          <span>Total Transactions</span>
          <strong>
            {data?.totalTransactions ?? 0}
          </strong>
        </div>

        <div className="rfm-stat">
          <span>Product Associations</span>
          <strong>
            {data?.totalAssociations ?? 0}
          </strong>
        </div>

        <div className="rfm-stat">
          <span>Location</span>
          <strong>{location}</strong>
        </div>
      </div>

      {/* Explanation */}
      <section className="rfm-section">
        <h2>Understanding the Metrics</h2>

        <div className="rfm-segments">
          <div className="rfm-segment">
            <span>Support</span>
            <strong>%</strong>
          </div>

          <div className="rfm-segment">
            <span>Confidence</span>
            <strong>%</strong>
          </div>

          <div className="rfm-segment">
            <span>Lift</span>
            <strong>×</strong>
          </div>
        </div>

        <p>
          Support measures how often products appear
          together. Confidence measures the likelihood
          of buying one product when another is bought.
          Lift measures how strong the association is
          compared with random purchasing.
        </p>
      </section>

      {/* Association Results */}
      <section className="rfm-section">
        <h2>Products Frequently Bought Together</h2>

        {data?.associations?.length > 0 ? (
          <div className="rfm-table-wrapper">
            <table className="rfm-table">
              <thead>
                <tr>
                  <th>Product A</th>
                  <th>Product B</th>
                  <th>Support</th>
                  <th>Confidence</th>
                  <th>Lift</th>
                  <th>Transactions</th>
                  <th>Insight</th>
                </tr>
              </thead>

              <tbody>
                {data.associations.map(
                  (association, index) => (
                    <tr
                      key={`${association.productA.id}-${association.productB.id}-${index}`}
                    >
                      <td>
                        <strong>
                          {association.productA.name}
                        </strong>
                      </td>

                      <td>
                        <strong>
                          {association.productB.name}
                        </strong>
                      </td>

                      <td>
                        {association.support}%
                      </td>

                      <td>
                        {association.confidence}%
                      </td>

                      <td>
                        <span className="rfm-badge">
                          {association.lift}×
                        </span>
                      </td>

                      <td>
                        {association.pairCount}
                      </td>

                      <td>
                        {association.insight}
                      </td>
                    </tr>
                  )
                )}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="rfm-empty">
            No product associations found for this
            location. Try selecting All Locations or
            adding more transaction data.
          </div>
        )}
      </section>
    </div>
  );
}

export default ProductAssociations;