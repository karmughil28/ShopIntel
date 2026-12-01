import "./styles/ShopIntelRedesign.css";
import { useEffect, useState } from "react";
import "./App.css";
import "./GlassTheme.css";

import { getDashboardStats } from "./services/dashboardService";
import Products from "./pages/Products";
import MarketInsight from "./pages/MarketInsight";
import AdminApprovals from "./pages/AdminApprovals";
import SupplierPortal from "./pages/SupplierPortal";
import RFMAnalysis from "./pages/RFMAnalysis";
import ProductAssociations from "./pages/ProductAssociations";

import Orders from "./pages/Orders";
import MarketplaceOrders from "./pages/MarketplaceOrders";
import Customers from "./pages/Customers";
import Suppliers from "./pages/Suppliers";
import CartPage from "./pages/CartPage";

import { useAuth } from "./context/AuthContext";
import RoleDashboard from "./jsx/components/dashboard/RoleDashboard";

function App() {
  const { user } = useAuth();

  const [activePage, setActivePage] = useState("Dashboard");

  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("shopintel_cart") || "[]");
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem("shopintel_cart", JSON.stringify(cart));
  }, [cart]);

  // Role-based sidebar navigation
  const roleNavigation = {
    customer: [
      "Dashboard",
      "Market Insights",
      "Products",
      "Cart",
      "Orders",
    ],

    supplier: [
      "Dashboard",
      "Products",
      "Cart",
      "Orders",
      "Supplier Portal",
    ],

    supermarket: [
      "Dashboard",
      "Products",
      "Cart",
      "Suppliers",
      "Customers",
      "Orders",
      "RFM Analysis",
    ],

    admin: [
      "Dashboard",
      "Market Insights",
      "Products",
      "Suppliers",
      "Customers",
      "Orders",
      "RFM Analysis",
      "Product Associations",
      "Admin Approvals",
    ],
  };

  const navigation =
    roleNavigation[user?.role] || ["Dashboard"];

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
          <RoleDashboard
            user={user}
            stats={stats}
            loading={loading}
            error={error}
            setActivePage={setActivePage}
          />
        );

      case "Market Insights":
        return <MarketInsight />;

      case "Products":
        return (
          <Products
            cart={cart}
            setCart={setCart}
            user={user}
          />
        );

      case "Cart":
        return (
          <CartPage
            cart={cart}
            setCart={setCart}
            setActivePage={setActivePage}
          />
        );

      case "Suppliers":
        return <Suppliers />;

      case "Customers":
        return <Customers />;

      case "Orders":
        return user?.role === "admin"
          ? <Orders />
          : <MarketplaceOrders user={user} />;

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
