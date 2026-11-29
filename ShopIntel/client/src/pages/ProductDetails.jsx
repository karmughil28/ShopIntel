import { useEffect, useState } from "react";
import api from "../services/api";
import "./ProductDetails.css";

function ProductDetails({ productId, onBack }) {
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get(`/products/${productId}`);

        setProduct(response.data.product);
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load product details."
        );
      } finally {
        setLoading(false);
      }
    };

    if (productId) {
      fetchProduct();
    }
  }, [productId]);

  if (loading) {
    return <div className="product-details-message">Loading product...</div>;
  }

  if (error || !product) {
    return (
      <div className="product-details-message">
        <p>{error || "Product not found."}</p>
        <button onClick={onBack}>Back to Marketplace</button>
      </div>
    );
  }

  return (
    <section className="product-details-page">
      <button className="product-details-back" onClick={onBack}>
        ← Back to Marketplace
      </button>

      <div className="product-details-card">
        <div className="product-details-info">
          <span className="product-details-category">
            {product.category}
          </span>

          <h1>{product.name}</h1>

          <p className="product-details-description">
            {product.description || "No description available."}
          </p>

          <h2>₹{Number(product.price).toLocaleString("en-IN")}</h2>

          <p>
            Available Stock: <strong>{product.quantity}</strong>
          </p>

          <div className="product-details-supplier">
            <h3>Supplier Information</h3>
            <p>
              {product.supplier?.name || "ShopIntel Supplier"}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default ProductDetails;