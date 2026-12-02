import { useCallback, useEffect, useMemo, useState } from "react";
import api from "../services/api";
import "./SupplierPortal.css";

const initialForm = {
  name: "",
  description: "",
  imageUrl: "",
  category: "",
  price: "",
  quantity: "",
};

const money = (value) =>
  `₹${Number(value || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

function SupplierPortal() {
  const [products, setProducts] = useState([]);
  const [stats, setStats] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState("");

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [productsResponse, dashboardResponse] = await Promise.all([
        api.get("/products/mine"),
        api.get("/products/supplier/dashboard"),
      ]);

      setProducts(productsResponse.data.products || []);
      setStats(dashboardResponse.data.dashboard || null);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load supplier dashboard."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const categories = useMemo(() => {
    const unique = [
      ...new Set(products.map((product) => product.category).filter(Boolean)),
    ].sort((a, b) => a.localeCompare(b));

    return ["All", ...unique];
  }, [products]);

  const filteredProducts = useMemo(() => {
    const term = search.trim().toLowerCase();

    return products.filter((product) => {
      const matchesSearch =
        product.name?.toLowerCase().includes(term) ||
        product.category?.toLowerCase().includes(term);

      const matchesCategory =
        categoryFilter === "All" ||
        product.category === categoryFilter;

      const matchesStatus =
        statusFilter === "All" ||
        product.status === statusFilter;

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [products, search, categoryFilter, statusFilter]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const resetForm = () => {
    setForm(initialForm);
    setEditingId(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const productData = {
      name: form.name.trim(),
      description: form.description.trim(),
      imageUrl: form.imageUrl.trim(),
      category: form.category.trim(),
      price: Number(form.price),
      quantity: Number(form.quantity || 0),
    };

    if (
      !productData.name ||
      !productData.category ||
      !Number.isFinite(productData.price) ||
      productData.price < 0 ||
      !Number.isInteger(productData.quantity) ||
      productData.quantity < 0
    ) {
      setError("Enter valid product details and whole-number stock.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setMessage("");

      if (editingId) {
        await api.put(`/products/${editingId}`, productData);
        setMessage("Product updated successfully.");
      } else {
        await api.post("/products", productData);
        setMessage("Product submitted. Admin approval is required.");
      }

      resetForm();
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to save product.");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (product) => {
    setEditingId(product._id);
    setForm({
      name: product.name || "",
      description: product.description || "",
      imageUrl: product.imageUrl || "",
      category: product.category || "",
      price: String(product.price ?? ""),
      quantity: String(product.quantity ?? ""),
    });

    setError("");
    setMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const updateStock = async (product, change) => {
    const newQuantity = Number(product.quantity || 0) + change;

    if (newQuantity < 0) return;

    try {
      setBusyId(product._id);
      setError("");
      setMessage("");

      await api.put(`/products/${product._id}`, {
        quantity: newQuantity,
      });

      setMessage(`${product.name} stock updated to ${newQuantity}.`);
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Stock update failed.");
    } finally {
      setBusyId("");
    }
  };

  const handleDelete = async (productId) => {
    if (!window.confirm("Delete this product listing?")) return;

    try {
      setBusyId(productId);
      setError("");
      setMessage("");

      await api.delete(`/products/${productId}`);
      setProducts((previous) =>
        previous.filter((product) => product._id !== productId)
      );

      if (editingId === productId) resetForm();

      setMessage("Product deleted.");
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Product delete failed.");
    } finally {
      setBusyId("");
    }
  };

  return (
    <section className="supplier-portal">
      <header className="supplier-heading">
        <div>
          <p className="eyebrow">SHOPINTEL / SUPPLIER WORKSPACE</p>
          <h1>Supplier Dashboard.</h1>
          <p>Manage listings, inventory, orders and earnings.</p>
        </div>

        <button
          type="button"
          className="supplier-refresh"
          onClick={loadData}
          disabled={loading}
        >
          {loading ? "Loading..." : "Refresh Data"}
        </button>
      </header>

      {error && <div className="supplier-alert error">{error}</div>}
      {message && <div className="supplier-alert success">{message}</div>}

      <section className="supplier-stats-grid">
        <article className="supplier-stat">
          <span>Total Products</span>
          <strong>{stats?.productCount ?? products.length}</strong>
          <small>{stats?.activeProducts ?? 0} active listings</small>
        </article>

        <article className="supplier-stat">
          <span>Orders Received</span>
          <strong>{stats?.orderCount ?? 0}</strong>
          <small>Orders containing your products</small>
        </article>

        <article className="supplier-stat">
          <span>Delivered Sales</span>
          <strong>{money(stats?.totalSales)}</strong>
          <small>Completed product sales</small>
        </article>

        <article className="supplier-stat earnings">
          <span>Net Earnings</span>
          <strong>{money(stats?.netEarnings)}</strong>
          <small>{stats?.commissionRate ?? 5}% platform commission</small>
        </article>
      </section>

      <section className="supplier-alert-grid">
        <article className="supplier-alert-card">
          <span>Low Stock</span>
          <strong>{stats?.lowStockCount ?? 0}</strong>
          <small>1–5 units remaining</small>
        </article>

        <article className="supplier-alert-card critical">
          <span>Out of Stock</span>
          <strong>{stats?.outOfStockCount ?? 0}</strong>
          <small>Active products with zero stock</small>
        </article>

        <article className="supplier-alert-card">
          <span>Pending Approval</span>
          <strong>{stats?.pendingProducts ?? 0}</strong>
          <small>Waiting for admin review</small>
        </article>

        <article className="supplier-alert-card">
          <span>Platform Commission</span>
          <strong>{money(stats?.commission)}</strong>
          <small>5% of delivered sales</small>
        </article>
      </section>

      <div className="supplier-content">
        <form className="supplier-form" onSubmit={handleSubmit}>
          <h2>{editingId ? "Edit Product" : "Add Product"}</h2>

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
              placeholder="Product details"
            />
          </label>

          <label>
            Product Image URL
            <input
              name="imageUrl"
              type="url"
              value={form.imageUrl}
              onChange={handleChange}
              placeholder="https://..."
            />
          </label>

          <label>
            Category
            <input
              name="category"
              value={form.category}
              onChange={handleChange}
              required
              placeholder="Grocery"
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
              Stock
              <input
                name="quantity"
                type="number"
                min="0"
                step="1"
                value={form.quantity}
                onChange={handleChange}
                required
              />
            </label>
          </div>

          <button className="supplier-submit" type="submit" disabled={saving}>
            {saving
              ? "Saving..."
              : editingId
              ? "Save Changes"
              : "Submit Product"}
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

        <section className="supplier-products">
          <div className="supplier-products-heading">
            <h2>Inventory Management</h2>
            <span>{filteredProducts.length} listings</span>
          </div>

          <div className="supplier-filters">
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search product..."
            />

            <select
              value={categoryFilter}
              onChange={(event) => setCategoryFilter(event.target.value)}
            >
              {categories.map((category) => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
            >
              <option value="All">All Statuses</option>
              <option value="active">Active</option>
              <option value="pending">Pending</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>

          {loading ? (
            <div className="supplier-empty">Loading inventory...</div>
          ) : filteredProducts.length === 0 ? (
            <div className="supplier-empty">
              <h3>No matching products</h3>
              <p>Try another search or add a new product.</p>
            </div>
          ) : (
            <div className="supplier-product-list">
              {filteredProducts.map((product) => {
                const stock = Number(product.quantity || 0);
                const stockClass =
                  stock <= 0 ? "stock-out" : stock <= 5 ? "stock-low" : "stock-ok";

                return (
                  <article className="supplier-product-card" key={product._id}>
                    <div className="supplier-product-info">
                      <h3>{product.name}</h3>
                      <p>{product.category}</p>

                      <div className="supplier-product-meta">
                        <strong>{money(product.price)}</strong>
                        <span className={stockClass}>Stock: {stock}</span>
                      </div>

                      <span className={`supplier-status ${product.status}`}>
                        {product.status}
                      </span>

                      {stock <= 5 && product.status === "active" && (
                        <span className="supplier-stock-warning">
                          {stock === 0 ? "Out of stock" : "Restock soon"}
                        </span>
                      )}
                    </div>

                    <div className="supplier-product-actions">
                      <div className="stock-stepper">
                        <button
                          type="button"
                          disabled={busyId === product._id || stock <= 0}
                          onClick={() => updateStock(product, -1)}
                        >
                          −
                        </button>
                        <span>{stock}</span>
                        <button
                          type="button"
                          disabled={busyId === product._id}
                          onClick={() => updateStock(product, 1)}
                        >
                          +
                        </button>
                      </div>

                      <button type="button" onClick={() => handleEdit(product)}>
                        Edit
                      </button>

                      <button
                        type="button"
                        className="delete"
                        disabled={busyId === product._id}
                        onClick={() => handleDelete(product._id)}
                      >
                        {busyId === product._id ? "Working..." : "Delete"}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </section>
  );
}

export default SupplierPortal;
