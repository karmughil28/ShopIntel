import { useEffect, useState } from "react";
import api from "../services/api";
import "./AdminApprovals.css";

function AdminApprovals() {
  const [accounts, setAccounts] = useState([]);
  const [products, setProducts] = useState([]);

  const [loadingAccounts, setLoadingAccounts] = useState(true);
  const [loadingProducts, setLoadingProducts] = useState(true);

  const [accountError, setAccountError] = useState("");
  const [productError, setProductError] = useState("");

  const [processingId, setProcessingId] = useState("");

  // Load pending accounts
  const loadPendingAccounts = async () => {
    try {
      setLoadingAccounts(true);
      setAccountError("");

      const response = await api.get("/admin/pending-accounts");
      const data = response.data;

      const pendingAccounts =
        data.accounts ||
        data.users ||
        data.pendingAccounts ||
        data.data ||
        [];

      setAccounts(pendingAccounts);
    } catch (err) {
      console.error("Pending accounts error:", err);

      setAccountError(
        err.response?.data?.message ||
          "Unable to load pending accounts."
      );
    } finally {
      setLoadingAccounts(false);
    }
  };

  // Load pending supplier products
  const loadPendingProducts = async () => {
    try {
      setLoadingProducts(true);
      setProductError("");

      // Correct backend route
      const response = await api.get(
        "/products/admin/pending"
      );

      setProducts(response.data.products || []);
    } catch (err) {
      console.error("Pending products error:", err);

      setProductError(
        err.response?.data?.message ||
          "Unable to load pending products."
      );
    } finally {
      setLoadingProducts(false);
    }
  };

  useEffect(() => {
    loadPendingAccounts();
    loadPendingProducts();
  }, []);

  // Approve account
  const handleApproveAccount = async (accountId) => {
    try {
      setProcessingId(accountId);
      setAccountError("");

      await api.patch(
        `/admin/approve-account/${accountId}`
      );

      setAccounts((previousAccounts) =>
        previousAccounts.filter(
          (account) => account._id !== accountId
        )
      );
    } catch (err) {
      console.error("Account approval error:", err);

      setAccountError(
        err.response?.data?.message ||
          "Unable to approve this account."
      );
    } finally {
      setProcessingId("");
    }
  };

  // Approve product
  const handleApproveProduct = async (productId) => {
    try {
      setProcessingId(productId);
      setProductError("");

      // Correct backend route
      await api.patch(
        `/products/admin/approve/${productId}`
      );

      setProducts((previousProducts) =>
        previousProducts.filter(
          (product) => product._id !== productId
        )
      );
    } catch (err) {
      console.error("Product approval error:", err);

      setProductError(
        err.response?.data?.message ||
          "Unable to approve this product."
      );
    } finally {
      setProcessingId("");
    }
  };

  // Reject product
  const handleRejectProduct = async (productId) => {
    const confirmed = window.confirm(
      "Are you sure you want to reject this product?"
    );

    if (!confirmed) return;

    try {
      setProcessingId(productId);
      setProductError("");

      // Correct backend route
      await api.patch(
        `/products/admin/reject/${productId}`
      );

      setProducts((previousProducts) =>
        previousProducts.filter(
          (product) => product._id !== productId
        )
      );
    } catch (err) {
      console.error("Product rejection error:", err);

      setProductError(
        err.response?.data?.message ||
          "Unable to reject this product."
      );
    } finally {
      setProcessingId("");
    }
  };

  // Refresh both approval lists
  const handleRefresh = () => {
    loadPendingAccounts();
    loadPendingProducts();
  };

  return (
    <section className="admin-approvals">
      {/* ACCOUNT APPROVALS */}

      <div className="admin-page-heading">
        <div>
          <p className="eyebrow">ADMIN WORKSPACE</p>

          <h1>Account Approvals.</h1>

          <p>
            Review supplier and supermarket account requests.
          </p>
        </div>

        <div className="pending-count">
          <span>{accounts.length}</span>
          <strong>PENDING</strong>
        </div>
      </div>

      {accountError && (
        <div className="admin-error">
          {accountError}
        </div>
      )}

      {loadingAccounts ? (
        <div className="admin-empty">
          Loading pending accounts...
        </div>
      ) : accounts.length === 0 ? (
        <div className="admin-empty">
          <h2>All caught up.</h2>
          <p>No pending accounts to approve.</p>
        </div>
      ) : (
        <div className="approval-list">
          {accounts.map((account) => (
            <article
              className="approval-card"
              key={account._id}
            >
              <div className="approval-details">
                <h2>{account.name}</h2>

                <p>{account.email}</p>

                <span className="account-role">
                  {account.role}
                </span>
              </div>

              <button
                className="approve-button"
                disabled={processingId === account._id}
                onClick={() =>
                  handleApproveAccount(account._id)
                }
              >
                {processingId === account._id
                  ? "Approving..."
                  : "Approve Account"}
              </button>
            </article>
          ))}
        </div>
      )}

      {/* PRODUCT APPROVALS */}

      <div className="admin-page-heading product-approval-heading">
        <div>
          <p className="eyebrow">
            MARKETPLACE MODERATION
          </p>

          <h1>Product Approvals.</h1>

          <p>
            Review supplier product listings before they
            become available in the marketplace.
          </p>
        </div>

        <div className="pending-count">
          <span>{products.length}</span>
          <strong>PENDING</strong>
        </div>
      </div>

      {productError && (
        <div className="admin-error">
          {productError}
        </div>
      )}

      {loadingProducts ? (
        <div className="admin-empty">
          Loading pending products...
        </div>
      ) : products.length === 0 ? (
        <div className="admin-empty">
          <h2>No pending products.</h2>
          <p>
            Supplier products waiting for approval will
            appear here.
          </p>
        </div>
      ) : (
        <div className="approval-list">
          {products.map((product) => (
            <article
              className="approval-card"
              key={product._id}
            >
              <div className="approval-details">
                <h2>{product.name}</h2>

                <p>{product.category}</p>

                {product.description && (
                  <p>{product.description}</p>
                )}

                <p>
                  Supplier:{" "}
                  {product.supplier?.name ||
                    "Unknown supplier"}
                </p>

                <p>
                  Email:{" "}
                  {product.supplier?.email ||
                    "Not available"}
                </p>

                <p>
                  Price: ₹
                  {Number(product.price).toLocaleString(
                    "en-IN"
                  )}
                </p>

                <p>Stock: {product.quantity}</p>

                <span className="account-role">
                  {product.status}
                </span>
              </div>

              <div className="product-approval-actions">
                <button
                  className="approve-button"
                  disabled={processingId === product._id}
                  onClick={() =>
                    handleApproveProduct(product._id)
                  }
                >
                  {processingId === product._id
                    ? "Processing..."
                    : "Approve Product"}
                </button>

                <button
                  className="reject-product-button"
                  disabled={processingId === product._id}
                  onClick={() =>
                    handleRejectProduct(product._id)
                  }
                >
                  Reject
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* REFRESH */}

      <div className="admin-refresh-actions">
        <button
          className="approve-button"
          type="button"
          onClick={handleRefresh}
          disabled={loadingAccounts || loadingProducts}
        >
          {loadingAccounts || loadingProducts
            ? "Refreshing..."
            : "Refresh Approvals"}
        </button>
      </div>
    </section>
  );
}

export default AdminApprovals;
