import { useEffect, useState } from "react";
import "./App.css";

import { getDashboardStats } from "./services/dashboardService";
import Products from "./pages/Products";
import MarketInsight from "./pages/MarketInsight";
import AdminApprovals from "./pages/AdminApprovals";
import SupplierPortal from "./pages/SupplierPortal";
import RFMAnalysis from "./pages/RFMAnalysis";
import ProductAssociations from "./pages/ProductAssociations";

import Orders from "./pages/Orders";
import Customers from "./pages/Customers";
import Suppliers from "./pages/Suppliers";

import { useAuth } from "./context/AuthContext";

function App() {
  const { user } = useAuth();

  const [activePage, setActivePage] = useState("Dashboard");

  const navigation = [
    "Dashboard",
    "Market Insights",
    "Products",
    "Suppliers",
    "Customers",
    "Orders",
    "RFM Analysis",
    "Product Associations",
  ];

  // Admin navigation
  if (user?.role === "admin") {
    navigation.push("Admin Approvals");
  }

  // Supplier navigation
  if (user?.role === "supplier") {
    navigation.push("Supplier Portal");
  }

  const [stats, setStats] = useState({
    products: 0,
    suppliers: 0,
    customers: 0,
    opportunities: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadDashboardStats = async () => {
      try {
        const data = await getDashboardStats();

        setStats({
          products: data.products ?? 0,
          suppliers: data.suppliers ?? 0,
          customers: data.customers ?? 0,
          opportunities: data.opportunities ?? 0,
        });
      } catch (error) {
        console.error("Dashboard statistics error:", error);
        setError("Unable to load dashboard statistics.");
      } finally {
        setLoading(false);
      }
    };

    loadDashboardStats();
  }, []);

  const renderPage = () => {
    switch (activePage) {
      case "Dashboard":
        return (
          <>
            <section className="dashboard-heading">
              <div>
                <p className="eyebrow">
                  YOUR BUSINESS, BETTER INFORMED
                </p>

                <h1>
                  Market
                  <br />
                  Intelligence.
                </h1>

                <p className="heading-description">
                  Discover opportunities. Understand demand. Build
                  smarter businesses.
                </p>
              </div>

              <div className="heading-badge">
                <span>TN</span>

                <strong>
                  TAMIL NADU
                  <br />
                  MARKET DATA
                </strong>
              </div>
            </section>

            {/* Dashboard Statistics */}
            <section className="stats-grid">
              <div className="stat-card">
                <p>MARKET OPPORTUNITIES</p>

                <h2>
                  {loading ? "..." : stats.opportunities}
                </h2>

                <span>Business opportunities</span>
              </div>

              <div className="stat-card blue-card">
                <p>PRODUCTS TRACKED</p>

                <h2>
                  {loading ? "..." : stats.products}
                </h2>

                <span>Product intelligence</span>
              </div>

              <div className="stat-card lime-card">
                <p>TOTAL CUSTOMERS</p>

                <h2>
                  {loading ? "..." : stats.customers}
                </h2>

                <span>Registered customers</span>
              </div>

              <div className="stat-card">
                <p>TOTAL SUPPLIERS</p>

                <h2>
                  {loading ? "..." : stats.suppliers}
                </h2>

                <span>Marketplace suppliers</span>
              </div>
            </section>

            {error && (
              <div className="error-message">
                {error}
              </div>
            )}

            <section className="welcome-panel">
              <div>
                <p className="eyebrow">START EXPLORING</p>

                <h2>
                  Find your next
                  <br />
                  business opportunity.
                </h2>

                <p>
                  Choose a location and budget to discover business
                  ideas backed by market data.
                </p>
              </div>

              <button
                className="primary-button"
                onClick={() => setActivePage("Market Insights")}
              >
                Explore Opportunities ↗
              </button>
            </section>

            <footer className="dashboard-footer">
              <span>SHOPINTEL © 2026</span>
              <span>LOCAL DATA. SMARTER DECISIONS.</span>
            </footer>
          </>
        );

      case "Market Insights":
        return <MarketInsight />;

      case "Products":
        return <Products />;

      case "Suppliers":
        return <Suppliers />;

      case "Customers":
        return <Customers />;

      case "Orders":
        return <Orders />;

      case "RFM Analysis":
        return <RFMAnalysis />;

      case "Product Associations":
        return <ProductAssociations />;

      case "Admin Approvals":
        return <AdminApprovals />;

      case "Supplier Portal":
        return <SupplierPortal />;

      default:
        return (
          <section className="welcome-panel">
            <div>
              <p className="eyebrow">SHOPINTEL WORKSPACE</p>

              <h2>{activePage}</h2>

              <p>
                This section is under development. We will build it
                in the upcoming project phases.
              </p>
            </div>

            <button
              className="primary-button"
              onClick={() => setActivePage("Dashboard")}
            >
              Back to Dashboard
            </button>
          </section>
        );
    }
  };

  return (
    <div className="app-layout">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">S</div>
          <h2>ShopIntel</h2>
        </div>

        <p className="sidebar-label">WORKSPACE</p>

        <nav className="sidebar-nav">
          {navigation.map((item, index) => (
            <button
              key={item}
              className={`nav-item ${
                activePage === item ? "active" : ""
              }`}
              onClick={() => setActivePage(item)}
            >
              <span className="nav-number">
                {String(index + 1).padStart(2, "0")}
              </span>

              {item}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <p>BUSINESS INTELLIGENCE</p>
          <strong>Built for local business.</strong>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        <header className="topbar">
          <span>
            SHOPINTEL / {activePage.toUpperCase()}
          </span>

          <button className="profile-button">
            {user?.name?.charAt(0)?.toUpperCase() || "MK"}
          </button>
        </header>

        {renderPage()}
      </main>
    </div>
  );
}

export default App;