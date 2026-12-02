import { useEffect, useMemo, useState } from "react";
import api from "../services/api";
import "./Products.css";

function Products({ cart, setCart, user }) {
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

  const handleAddToCart = (product) => {
    setMessage("");
    setError("");

    const existingItem = cart.find(
      (item) => item._id === product._id
    );

    if (existingItem) {
      if (existingItem.cartQuantity >= Number(product.quantity)) {
        setMessage("Maximum available stock already added.");
        return;
      }

      setCart((previous) =>
        previous.map((item) =>
          item._id === product._id
            ? {
                ...item,
                cartQuantity: item.cartQuantity + 1,
              }
            : item
        )
      );
    } else {
      setCart((previous) => [
        ...previous,
        { ...product, cartQuantity: 1 },
      ]);
    }

    setMessage(product.name + " added to cart.");
  };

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
          <div className="product-card-grid">
            {sortedProducts.map((product) => {
              const quantity = Number(product.quantity || 0);
              const isInStock = quantity > 0;

              const supplierId =
                typeof product.supplier === "object"
                  ? product.supplier?._id
                  : product.supplier;

              const currentUserId = user?._id || user?.id;

              const isOwnProduct =
                user?.role === "supplier" &&
                supplierId &&
                String(supplierId) === String(currentUserId);

              const cartItem = cart.find(
                (item) => item._id === product._id
              );

              const cartQuantity = cartItem?.cartQuantity || 0;
              const isStockLimitReached = cartQuantity >= quantity;

              const fallbackImage =
                "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80";

              return (
                <article className="product-card" key={product._id}>
                  <div className="product-card-image-wrap">
                    <img
                      className="product-card-image"
                      src={product.imageUrl || fallbackImage}
                      alt={product.name}
                      loading="lazy"
                      onError={(event) => {
                        event.currentTarget.onerror = null;
                        event.currentTarget.src = fallbackImage;
                      }}
                    />

                    <span
                      className={
                        isInStock
                          ? "stock-status in-stock product-card-stock"
                          : "stock-status out-of-stock product-card-stock"
                      }
                    >
                      {isInStock ? "In Stock" : "Out of Stock"}
                    </span>
                  </div>

                  <div className="product-card-content">
                    <p className="product-card-category">
                      {product.category}
                    </p>

                    <h3>{product.name}</h3>

                    {product.description && (
                      <p className="product-card-description">
                        {product.description}
                      </p>
                    )}

                    <div className="product-card-bottom">
                      <div>
                        <strong className="product-card-price">
                          ₹{Number(product.price).toLocaleString("en-IN")}
                        </strong>
                        <small>{quantity} available</small>
                      </div>

                      <button
                        type="button"
                        className="add-to-cart-btn"
                        onClick={() => handleAddToCart(product)}
                        disabled={
                          !isInStock ||
                          isOwnProduct ||
                          isStockLimitReached
                        }
                      >
                        {isOwnProduct
                          ? "Your Product"
                          : !isInStock
                          ? "Out of Stock"
                          : isStockLimitReached
                          ? "Stock Limit"
                          : cartQuantity > 0
                          ? "Add More"
                          : "Add to Cart"}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

export default Products;
