import { useEffect, useState } from "react";
import api from "../services/api";
import "./SupplierPortal.css";

const initialForm = {
  name: "",
  description: "",
  category: "",
  price: "",
  quantity: "",
};

function SupplierPortal() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // Load products belonging to the logged-in supplier
  const loadProducts = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/products/mine");

      // Backend returns { success, count, products }
      setProducts(response.data.products || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load your products."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  // Update form fields
  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Reset form and editing state
  const resetForm = () => {
    setForm(initialForm);
    setEditingId(null);
  };

  // Add or update product
  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const productData = {
        name: form.name.trim(),
        description: form.description.trim(),
        category: form.category.trim(),
        price: Number(form.price),
        quantity: Number(form.quantity || 0),
      };

      if (
        !productData.name ||
        !productData.category ||
        !Number.isFinite(productData.price) ||
        productData.price < 0 ||
        !Number.isFinite(productData.quantity) ||
        productData.quantity < 0
      ) {
        setError("Please enter valid product details.");
        return;
      }

      if (editingId) {
        await api.put(
          `/products/${editingId}`,
          productData
        );

        setMessage("Product updated successfully.");
      } else {
        await api.post("/products", productData);

        setMessage(
          "Product submitted successfully. It will remain pending until admin approval."
        );
      }

      resetForm();
      await loadProducts();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to save product."
      );
    } finally {
      setSaving(false);
    }
  };

  // Fill form with selected product
  const handleEdit = (product) => {
    setEditingId(product._id);

    setForm({
      name: product.name || "",
      description: product.description || "",
      category: product.category || "",
      price: String(product.price ?? ""),
      quantity: String(product.quantity ?? ""),
    });

    setMessage("");
    setError("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // Delete product
  const handleDelete = async (productId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (!confirmed) return;

    try {
      setDeletingId(productId);
      setError("");
      setMessage("");

      await api.delete(`/products/${productId}`);

      setProducts((previous) =>
        previous.filter(
          (product) => product._id !== productId
        )
      );

      if (editingId === productId) {
        resetForm();
      }

      setMessage("Product deleted successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to delete product."
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section className="supplier-portal">
      <div className="supplier-heading">
        <div>
          <p className="eyebrow">SUPPLIER WORKSPACE</p>
          <h1>My Products.</h1>
          <p>
            Manage your product listings, prices and stock.
          </p>
        </div>

        <div className="supplier-total">
          <strong>{products.length}</strong>
          <span>MY PRODUCTS</span>
        </div>
      </div>

      {error && (
        <div className="supplier-alert error">
          {error}
        </div>
      )}

      {message && (
        <div className="supplier-alert success">
          {message}
        </div>
      )}

      <div className="supplier-content">
        <form
          className="supplier-form"
          onSubmit={handleSubmit}
        >
          <h2>
            {editingId ? "Edit Product" : "Add Product"}
          </h2>

          <label>
            Product Name
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              required
              maxLength={100}
              placeholder="Example: Premium Rice"
            />
          </label>

          <label>
            Description
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              rows="3"
              placeholder="Describe your product"
            />
          </label>

          <label>
            Category
            <input
              name="category"
              value={form.category}
              onChange={handleChange}
              required
              placeholder="Example: Grocery"
            />
          </label>

          <div className="supplier-form-row">
            <label>
              Price (₹)
              <input
                name="price"
                type="number"
                min="0"
                step="0.01"
                value={form.price}
                onChange={handleChange}
                required
              />
            </label>

            <label>
              Stock Quantity
              <input
                name="quantity"
                type="number"
                min="0"
                step="1"
                value={form.quantity}
                onChange={handleChange}
              />
            </label>
          </div>

          <button
            className="supplier-submit"
            type="submit"
            disabled={saving}
          >
            {saving
              ? "Saving..."
              : editingId
              ? "Update Product"
              : "Add Product"}
          </button>

          {editingId && (
            <button
              className="supplier-cancel"
              type="button"
              onClick={resetForm}
              disabled={saving}
            >
              Cancel Editing
            </button>
          )}
        </form>

        <div className="supplier-products">
          <div className="supplier-products-heading">
            <h2>Product Inventory</h2>

            <button
              type="button"
              onClick={loadProducts}
              className="supplier-refresh"
              disabled={loading}
            >
              {loading ? "Loading..." : "Refresh"}
            </button>
          </div>

          {loading ? (
            <div className="supplier-empty">
              Loading your products...
            </div>
          ) : products.length === 0 ? (
            <div className="supplier-empty">
              <h3>No products yet.</h3>
              <p>
                Add your first product using the form.
              </p>
            </div>
          ) : (
            <div className="supplier-product-list">
              {products.map((product) => (
                <article
                  className="supplier-product-card"
                  key={product._id}
                >
                  <div className="supplier-product-info">
                    <h3>{product.name}</h3>

                    <p>{product.category}</p>

                    <div className="supplier-product-meta">
                      <strong>
                        ₹
                        {Number(product.price).toLocaleString(
                          "en-IN"
                        )}
                      </strong>

                      <span>
                        Stock: {product.quantity}
                      </span>
                    </div>

                    <span
                      className={`supplier-status ${product.status}`}
                    >
                      {product.status}
                    </span>
                  </div>

                  <div className="supplier-product-actions">
                    <button
                      type="button"
                      onClick={() => handleEdit(product)}
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      className="delete"
                      onClick={() =>
                        handleDelete(product._id)
                      }
                      disabled={deletingId === product._id}
                    >
                      {deletingId === product._id
                        ? "Deleting..."
                        : "Delete"}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default SupplierPortal;
