import { useEffect, useMemo, useState } from "react";
import api from "../services/api";
import "./Products.css";

function Products() {
  const [products, setProducts] = useState([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sortBy, setSortBy] = useState("newest");

  // Fetch active marketplace products
  const fetchProducts = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");
      setMessage("");

      const response = await api.get("/products");

      // Backend response: { success, count, products }
      setProducts(response.data.products || []);
    } catch (err) {
      console.error("Products loading error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load marketplace products."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // Create category options
  const categories = useMemo(() => {
    const uniqueCategories = [
      ...new Set(
        products
          .map((product) => product.category)
          .filter(Boolean)
      ),
    ].sort((a, b) => a.localeCompare(b));

    return ["All", ...uniqueCategories];
  }, [products]);

  // Search and filter products
  const filteredProducts = useMemo(() => {
    const search = searchTerm.toLowerCase().trim();

    return products.filter((product) => {
      const name = product.name?.toLowerCase() || "";
      const category =
        product.category?.toLowerCase() || "";
      const description =
        product.description?.toLowerCase() || "";

      const matchesSearch =
        name.includes(search) ||
        category.includes(search) ||
        description.includes(search);

      const matchesCategory =
        selectedCategory === "All" ||
        product.category === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [products, searchTerm, selectedCategory]);

  // Sort products
  const sortedProducts = useMemo(() => {
    return [...filteredProducts].sort((a, b) => {
      if (sortBy === "priceLow") {
        return Number(a.price) - Number(b.price);
      }

      if (sortBy === "priceHigh") {
        return Number(b.price) - Number(a.price);
      }

      if (sortBy === "name") {
        return (a.name || "").localeCompare(b.name || "");
      }

      return (
        new Date(b.createdAt || 0) -
        new Date(a.createdAt || 0)
      );
    });
  }, [filteredProducts, sortBy]);

  const inStockCount = products.filter(
    (product) => Number(product.quantity) > 0
  ).length;

  const outOfStockCount = products.filter(
    (product) => Number(product.quantity) <= 0
  ).length;

  return (
    <div className="products-page">
      {/* Page heading */}
      <div className="products-heading">
        <div>
          <p className="products-label">
            SHOPINTEL / MARKETPLACE
          </p>

          <h1>Discover Products.</h1>

          <p>
            Explore products from suppliers across the
            ShopIntel marketplace.
          </p>
        </div>

        <div className="products-count">
          {sortedProducts.length} PRODUCTS
        </div>
      </div>

      {/* Marketplace summary */}
      <div className="stock-summary">
        <div className="stock-summary-card">
          <span>Available Products</span>
          <strong>{products.length}</strong>
        </div>

        <div className="stock-summary-card in-stock-card">
          <span>In Stock</span>
          <strong>{inStockCount}</strong>
        </div>

        <div className="stock-summary-card out-stock-card">
          <span>Out of Stock</span>
          <strong>{outOfStockCount}</strong>
        </div>
      </div>

      {/* Error message */}
      {error && (
        <div className="products-message">
          {error}
          <button
            type="button"
            onClick={() => fetchProducts()}
          >
            Try Again
          </button>
        </div>
      )}

      {message && (
        <div className="products-message">
          {message}
        </div>
      )}

      {/* Product browsing section */}
      <section className="product-list-section">
        <div className="supplier-products-heading">
          <h2>Marketplace Products</h2>

          <button
            type="button"
            className="supplier-refresh"
            onClick={() => fetchProducts(true)}
            disabled={refreshing}
          >
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        {/* Search, category and sorting */}
        <div className="product-filters">
          <input
            type="text"
            placeholder="Search products..."
            value={searchTerm}
            onChange={(event) =>
              setSearchTerm(event.target.value)
            }
            className="product-search-input"
          />

          <select
            value={selectedCategory}
            onChange={(event) =>
              setSelectedCategory(event.target.value)
            }
            className="product-category-select"
          >
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(event) =>
              setSortBy(event.target.value)
            }
            className="product-sort-select"
          >
            <option value="newest">Newest First</option>
            <option value="priceLow">
              Price: Low to High
            </option>
            <option value="priceHigh">
              Price: High to Low
            </option>
            <option value="name">Name: A to Z</option>
          </select>
        </div>

        {/* Product list */}
        {loading ? (
          <div className="empty-products">
            Loading marketplace products...
          </div>
        ) : error && products.length === 0 ? (
          <div className="empty-products">
            Products could not be loaded.
          </div>
        ) : sortedProducts.length === 0 ? (
          <div className="empty-products">
            <h3>No matching products found.</h3>
            <p>
              Try changing your search or category filter.
            </p>
          </div>
        ) : (
          <div className="products-table-wrapper">
            <table className="products-table">
              <thead>
                <tr>
                  <th>PRODUCT</th>
                  <th>CATEGORY</th>
                  <th>PRICE</th>
                  <th>QUANTITY</th>
                  <th>STOCK STATUS</th>
                </tr>
              </thead>

              <tbody>
                {sortedProducts.map((product) => {
                  const quantity = Number(
                    product.quantity || 0
                  );

                  const isInStock = quantity > 0;

                  return (
                    <tr key={product._id}>
                      <td>
                        <strong>{product.name}</strong>

                        {product.description && (
                          <p className="product-description">
                            {product.description}
                          </p>
                        )}
                      </td>

                      <td>{product.category}</td>

                      <td>
                        ₹
                        {Number(product.price).toLocaleString(
                          "en-IN",
                          {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          }
                        )}
                      </td>

                      <td>{quantity}</td>

                      <td>
                        <span
                          className={
                            isInStock
                              ? "stock-status in-stock"
                              : "stock-status out-of-stock"
                          }
                        >
                          {isInStock
                            ? "In Stock"
                            : "Out of Stock"}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default Products;
