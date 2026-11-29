import { useEffect, useState } from "react";
import api from "../services/api";

function Suppliers() {
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchSuppliers = async () => {
      try {
        const response = await api.get("/suppliers");
        setSuppliers(response.data.suppliers || []);
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load suppliers."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchSuppliers();
  }, []);

  const totalProducts = suppliers.reduce(
    (total, supplier) => total + (supplier.productCount || 0),
    0
  );

  const getStatusClass = (status) => {
    if (status === "active") return "status-active";
    if (status === "pending") return "status-pending";
    return "status-inactive";
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <p className="eyebrow">SUPPLIER MANAGEMENT</p>
        <h1>Suppliers</h1>
        <p>Manage marketplace suppliers and their listed products.</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <p>Total Suppliers</p>
          <h2>{suppliers.length}</h2>
        </div>

        <div className="stat-card">
          <p>Listed Products</p>
          <h2>{totalProducts}</h2>
        </div>
      </div>

      {loading && <p>Loading suppliers...</p>}

      {error && <p className="error-message">{error}</p>}

      {!loading && !error && suppliers.length === 0 && (
        <div className="content-card">
          <h2>No Suppliers Found</h2>
          <p>Supplier accounts will appear here when available.</p>
        </div>
      )}

      {!loading && !error && suppliers.length > 0 && (
        <div className="supplier-grid">
          {suppliers.map((supplier) => (
            <div className="content-card supplier-card" key={supplier._id}>
              <div className="supplier-card-header">
                <div>
                  <h2>{supplier.name}</h2>
                  <p>{supplier.email}</p>
                </div>

                <span className={getStatusClass(supplier.status)}>
                  {supplier.status}
                </span>
              </div>

              <div className="supplier-product-count">
                <span>Products Listed</span>
                <strong>{supplier.productCount || 0}</strong>
              </div>

              <div className="supplier-products">
                <h3>Supplier Products</h3>

                {supplier.products?.length > 0 ? (
                  supplier.products.map((product) => (
                    <div className="supplier-product-row" key={product._id}>
                      <div>
                        <strong>{product.name}</strong>
                        <small>{product.category || "Uncategorized"}</small>
                      </div>

                      <span>₹{product.price}</span>
                    </div>
                  ))
                ) : (
                  <p>No products listed yet.</p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Suppliers;