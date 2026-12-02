import React from "react";

const dashboardContent = {
  customer: {
    eyebrow: "YOUR BUSINESS, BETTER INFORMED",
    title: "Discover Market Opportunities.",
    description:
      "Explore local demand, compare products, and find business opportunities across Tamil Nadu.",
    panelEyebrow: "START EXPLORING",
    panelTitle: "Find your next business opportunity.",
    panelDescription:
      "Explore market insights and discover products with business potential.",
    action: "Explore Opportunities",
    target: "Market Insights",
  },

  supplier: {
    eyebrow: "SUPPLIER WORKSPACE",
    title: "Grow Your Marketplace Business.",
    description:
      "Manage your products and understand market opportunities.",
    panelEyebrow: "SUPPLIER ACTIONS",
    panelTitle: "Manage your products and business.",
    panelDescription:
      "Open your supplier portal to manage your marketplace activities.",
    action: "Open Supplier Portal",
    target: "Supplier Portal",
  },

  supermarket: {
    eyebrow: "SUPERMARKET WORKSPACE",
    title: "Make Smarter Stock Decisions.",
    description:
      "Explore products, suppliers, and customer behaviour for better business decisions.",
    panelEyebrow: "BUSINESS INSIGHTS",
    panelTitle: "Understand your customers and products.",
    panelDescription:
      "Explore product information and customer analytics available in ShopIntel.",
    action: "View Customer Analytics",
    target: "Customers",
  },

  admin: {
    eyebrow: "PLATFORM MANAGEMENT",
    title: "ShopIntel Market Intelligence.",
    description:
      "Monitor marketplace activity, explore market insights, and manage platform approvals.",
    panelEyebrow: "ADMIN ACTIONS",
    panelTitle: "Manage the ShopIntel marketplace.",
    panelDescription:
      "Review registered business accounts and explore platform insights.",
    action: "Manage Approvals",
    target: "Admin Approvals",
  },
};

function RoleDashboard({ user, stats, loading, error, setActivePage }) {
  const content =
    dashboardContent[user?.role] || dashboardContent.customer;

  const statItems = [
    {
      label: "MARKET OPPORTUNITIES",
      value: stats.opportunities,
      description: "Business opportunities",
    },
    {
      label: "PRODUCTS TRACKED",
      value: stats.products,
      description: "Product intelligence",
    },
    {
      label: "TOTAL CUSTOMERS",
      value: stats.customers,
      description: "Registered customers",
    },
    {
      label: "TOTAL SUPPLIERS",
      value: stats.suppliers,
      description: "Marketplace suppliers",
    },
  ];

  return (
    <>
      <section className="dashboard-heading">
        <div>
          <p className="eyebrow">{content.eyebrow}</p>

          <h1>{content.title}</h1>

          <p className="heading-description">
            {content.description}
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

      <section className="stats-grid">
        {statItems.map((item, index) => (
          <div
            className={`stat-card ${index === 1 ? "blue-card" : ""} ${
              index === 2 ? "lime-card" : ""
            }`}
            key={item.label}
          >
            <p>{item.label}</p>
            <h2>{loading ? "..." : item.value}</h2>
            <span>{item.description}</span>
          </div>
        ))}
      </section>

      {error && <div className="error-message">{error}</div>}

      <section className="welcome-panel">
        <div>
          <p className="eyebrow">{content.panelEyebrow}</p>
          <h2>{content.panelTitle}</h2>
          <p>{content.panelDescription}</p>
        </div>

        <button
          className="primary-button"
          onClick={() => setActivePage(content.target)}
        >
          {content.action} ↗
        </button>
      </section>

      <footer className="dashboard-footer">
        <span>SHOPINTEL © 2026</span>
        <span>LOCAL DATA. SMARTER DECISIONS.</span>
      </footer>
    </>
  );
}

export default RoleDashboard;
