import { useEffect, useState } from "react";
import api from "../services/api";
import "./MarketInsight.css";

const STORAGE_KEY = "shopintel_saved_opportunities";

function MarketInsight() {
  const [location, setLocation] = useState("Coimbatore");
  const [budget, setBudget] = useState("50000");

  const [opportunities, setOpportunities] = useState([]);
  const [selectedOpportunity, setSelectedOpportunity] = useState(null);
  const [savedOpportunities, setSavedOpportunities] = useState([]);

  const [monthlySales, setMonthlySales] = useState("50000");
  const [monthlyExpenses, setMonthlyExpenses] = useState("20000");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Load saved opportunities from browser storage
  useEffect(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem(STORAGE_KEY) || "[]"
      );

      setSavedOpportunities(
        Array.isArray(saved) ? saved : []
      );
    } catch {
      setSavedOpportunities([]);
    }
  }, []);

  // Load opportunities when page opens
  useEffect(() => {
    fetchOpportunities();
  }, []);

  const fetchOpportunities = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/market-insights", {
        params: {
          location,
          budget,
        },
      });

      const data = Array.isArray(response.data)
        ? response.data
        : response.data.opportunities || [];

      setOpportunities(data);

      if (data.length > 0) {
        setSelectedOpportunity(data[0]);
      } else {
        setSelectedOpportunity(null);
      }
    } catch (err) {
      console.error("Market insights error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load market opportunities. Please check the backend."
      );

      setOpportunities([]);
      setSelectedOpportunity(null);
    } finally {
      setLoading(false);
    }
  };

  const handleAnalyze = (event) => {
    event.preventDefault();
    fetchOpportunities();
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(Number(value) || 0);
  };

  const isOpportunitySaved = (opportunity) => {
    return savedOpportunities.some(
      (item) =>
        item._id === opportunity._id ||
        (item.productName === opportunity.productName &&
          item.location === opportunity.location)
    );
  };

  const toggleSavedOpportunity = (opportunity) => {
    let updatedSaved;

    if (isOpportunitySaved(opportunity)) {
      updatedSaved = savedOpportunities.filter(
        (item) =>
          !(
            item._id === opportunity._id ||
            (item.productName === opportunity.productName &&
              item.location === opportunity.location)
          )
      );
    } else {
      updatedSaved = [
        ...savedOpportunities,
        opportunity,
      ];
    }

    setSavedOpportunities(updatedSaved);

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(updatedSaved)
    );
  };

  // Monthly sales and expenses
  const sales = Math.max(
    0,
    Number(monthlySales) || 0
  );

  const expenses = Math.max(
    0,
    Number(monthlyExpenses) || 0
  );

  // Net Profit = Total Sales - Total Expenses
  const estimatedNetProfit = sales - expenses;

  // Monthly profit used for break-even calculation
  const monthlyContribution = estimatedNetProfit;

  // Break-even = Investment / Monthly Net Profit
  const breakEvenMonths =
    selectedOpportunity && monthlyContribution > 0
      ? Number(
          selectedOpportunity.estimatedInvestment
        ) / monthlyContribution
      : null;

  const downloadBusinessPlan = () => {
    if (!selectedOpportunity) return;

    const demandMetrics =
      selectedOpportunity.demandMetrics || {};

    const plan = `
SHOPINTEL - BUSINESS STARTER PLAN

Business: ${selectedOpportunity.productName}
Location: ${selectedOpportunity.location}
Category: ${selectedOpportunity.category || "Not specified"}

ESTIMATED BUSINESS DETAILS
Investment: ${formatCurrency(
      selectedOpportunity.estimatedInvestment
    )}
Estimated Profit Margin: ${
      selectedOpportunity.estimatedProfitMargin
    }%
Demand Level: ${selectedOpportunity.demandLevel}
Opportunity Score: ${selectedOpportunity.opportunityScore}/100

CUSTOMER DEMAND
Units Sold: ${demandMetrics.unitsSold ?? 0}
Purchase Frequency: ${
      demandMetrics.transactionCount ?? 0
    }
Score Source: ${
      selectedOpportunity.scoreSource || "seed"
    }

BUSINESS DESCRIPTION
${selectedOpportunity.description || "No description available."}

STARTUP STEPS
${
  selectedOpportunity.businessSteps?.length
    ? selectedOpportunity.businessSteps
        .map(
          (step, index) =>
            `${index + 1}. ${step}`
        )
        .join("\n")
    : "Startup steps not available."
}

MONTHLY PROFIT ESTIMATE
Monthly Sales: ${formatCurrency(sales)}
Monthly Expenses: ${formatCurrency(expenses)}
Estimated Net Profit: ${formatCurrency(
      estimatedNetProfit
    )}

BREAK-EVEN ESTIMATE
${
  breakEvenMonths !== null
    ? `${breakEvenMonths.toFixed(1)} months`
    : "Unable to calculate with the current sales and expenses."
}

IMPORTANT
This business plan contains estimates.
Actual investment, sales, expenses, and profit may vary.
Please validate suppliers, customer demand, pricing, and local business requirements before investing.
`;

    const blob = new Blob([plan], {
      type: "text/plain;charset=utf-8",
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;

    link.download = `${selectedOpportunity.productName
      .replace(/\s+/g, "-")
      .toLowerCase()}-business-plan.txt`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  };

  // Select business details
  const openBusinessDetails = (opportunity) => {
    setSelectedOpportunity(opportunity);
    setMonthlySales("50000");
    setMonthlyExpenses("20000");
  };

  // Get a readable source label
  const getScoreSourceLabel = (opportunity) => {
    if (opportunity.scoreSource === "transaction") {
      return "Based on customer transactions";
    }

    if (opportunity.scoreSource === "sample") {
      return "Sample data";
    }

    return "Seeded opportunity score";
  };

  // Check whether actual transaction data is available
  const hasTransactionData = (opportunity) => {
    return opportunity.scoreSource === "transaction";
  };

  return (
    <div className="market-insight-page">
      {/* Page Header */}
      <header className="market-insight-header">
        <div>
          <p className="market-eyebrow">
            SHOPINTEL / BUSINESS INTELLIGENCE
          </p>

          <h1>Market Insights</h1>

          <p className="market-subtitle">
            Discover business opportunities, estimate
            profit, and plan your next move.
          </p>
        </div>
      </header>

      {/* Location and Budget Filters */}
      <section className="market-filter-panel">
        <form
          onSubmit={handleAnalyze}
          className="market-filter-form"
        >
          <div className="market-input-group">
            <label htmlFor="market-location">
              Business location
            </label>

            <input
              id="market-location"
              type="text"
              value={location}
              onChange={(event) =>
                setLocation(event.target.value)
              }
              placeholder="Enter city or district"
              required
            />
          </div>

          <div className="market-input-group">
            <label htmlFor="market-budget">
              Investment budget (₹)
            </label>

            <input
              id="market-budget"
              type="number"
              min="0"
              value={budget}
              onChange={(event) =>
                setBudget(event.target.value)
              }
              placeholder="Enter your budget"
              required
            />
          </div>

          <button
            type="submit"
            className="market-primary-button"
            disabled={loading}
          >
            {loading
              ? "Analyzing..."
              : "Find Opportunities"}
          </button>
        </form>
      </section>

      {/* Error Message */}
      {error && (
        <div className="market-error">
          {error}
        </div>
      )}

      {/* Opportunity Results */}
      <section className="market-results-section">
        <div className="market-section-heading">
          <div>
            <p className="market-eyebrow">
              OPPORTUNITY EXPLORER
            </p>

            <h2>Business opportunities</h2>
          </div>

          <span className="market-result-count">
            {opportunities.length} RESULTS
          </span>
        </div>

        {loading ? (
          <div className="market-empty-state">
            Loading opportunities...
          </div>
        ) : opportunities.length === 0 ? (
          <div className="market-empty-state">
            <h3>No opportunities found</h3>

            <p>
              Try another location or increase your
              investment budget.
            </p>
          </div>
        ) : (
          <div className="market-opportunity-grid">
            {opportunities.map((opportunity) => (
              <article
                className={`market-opportunity-card ${
                  selectedOpportunity?._id ===
                  opportunity._id
                    ? "market-card-selected"
                    : ""
                }`}
                key={
                  opportunity._id ||
                  `${opportunity.productName}-${opportunity.location}`
                }
              >
                {/* Card Header */}
                <div className="market-card-top">
                  <span className="market-category">
                    {opportunity.category || "Business"}
                  </span>

                  <span
                    className={`market-demand market-demand-${(
                      opportunity.demandLevel || "medium"
                    ).toLowerCase()}`}
                  >
                    {opportunity.demandLevel || "Medium"}{" "}
                    demand
                  </span>
                </div>

                <h3>{opportunity.productName}</h3>

                <p className="market-card-location">
                  {opportunity.location}
                </p>

                {/* Investment and Margin */}
                <div className="market-card-metrics">
                  <div>
                    <span>Investment</span>

                    <strong>
                      {formatCurrency(
                        opportunity.estimatedInvestment
                      )}
                    </strong>
                  </div>

                  <div>
                    <span>Profit margin</span>

                    <strong>
                      {opportunity.estimatedProfitMargin}%
                    </strong>
                  </div>
                </div>

                {/* Opportunity Score */}
                <div className="market-score-row">
                  <span>Opportunity score</span>

                  <strong>
                    {opportunity.opportunityScore}/100
                  </strong>
                </div>

                {/* Dynamic Customer Demand Metrics */}
                <div className="market-demand-metrics">
                  <div>
                    <span>Units sold</span>

                    <strong>
                      {opportunity.demandMetrics
                        ?.unitsSold ?? 0}
                    </strong>
                  </div>

                  <div>
                    <span>Purchase frequency</span>

                    <strong>
                      {opportunity.demandMetrics
                        ?.transactionCount ?? 0}
                    </strong>
                  </div>
                </div>

                {/* Score Source */}
                <div className="market-score-source">
                  {getScoreSourceLabel(opportunity)}
                </div>

                {/* Card Actions */}
                <div className="market-card-actions">
                  <button
                    type="button"
                    className="market-secondary-button"
                    onClick={() =>
                      openBusinessDetails(opportunity)
                    }
                  >
                    View business
                  </button>

                  <button
                    type="button"
                    className={`market-save-button ${
                      isOpportunitySaved(opportunity)
                        ? "market-save-active"
                        : ""
                    }`}
                    onClick={() =>
                      toggleSavedOpportunity(opportunity)
                    }
                  >
                    {isOpportunitySaved(opportunity)
                      ? "Saved"
                      : "Save"}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Saved Opportunities */}
      {savedOpportunities.length > 0 && (
        <section className="market-saved-section">
          <div className="market-section-heading">
            <div>
              <p className="market-eyebrow">
                YOUR SHORTLIST
              </p>

              <h2>Saved opportunities</h2>
            </div>

            <span className="market-result-count">
              {savedOpportunities.length} SAVED
            </span>
          </div>

          <div className="market-saved-list">
            {savedOpportunities.map(
              (opportunity, index) => (
                <div
                  className="market-saved-item"
                  key={
                    opportunity._id ||
                    `${opportunity.productName}-${opportunity.location}-${index}`
                  }
                >
                  <div>
                    <strong>
                      {opportunity.productName}
                    </strong>

                    <span>
                      {opportunity.location}
                    </span>
                  </div>

                  <button
                    type="button"
                    className="market-text-button"
                    onClick={() =>
                      openBusinessDetails(opportunity)
                    }
                  >
                    View
                  </button>

                  <button
                    type="button"
                    className="market-text-button"
                    onClick={() =>
                      toggleSavedOpportunity(opportunity)
                    }
                  >
                    Remove
                  </button>
                </div>
              )
            )}
          </div>
        </section>
      )}

      {/* Business Details */}
      {selectedOpportunity && (
        <section className="market-business-detail">
          <div className="market-section-heading">
            <div>
              <p className="market-eyebrow">
                BUSINESS STARTER
              </p>

              <h2>
                {selectedOpportunity.productName}
              </h2>
            </div>

            <button
              type="button"
              className="market-download-button"
              onClick={downloadBusinessPlan}
            >
              Download Business Plan
            </button>
          </div>

          <p className="market-business-description">
            {selectedOpportunity.description}
          </p>

          {/* Business Metrics */}
          <div className="market-detail-metrics">
            <div className="market-detail-metric">
              <span>Estimated investment</span>

              <strong>
                {formatCurrency(
                  selectedOpportunity.estimatedInvestment
                )}
              </strong>
            </div>

            <div className="market-detail-metric">
              <span>Profit margin</span>

              <strong>
                {selectedOpportunity.estimatedProfitMargin}%
              </strong>
            </div>

            <div className="market-detail-metric">
              <span>Demand</span>

              <strong>
                {selectedOpportunity.demandLevel}
              </strong>
            </div>

            <div className="market-detail-metric">
              <span>Opportunity score</span>

              <strong>
                {selectedOpportunity.opportunityScore}/100
              </strong>
            </div>

            <div className="market-detail-metric">
              <span>Units sold</span>

              <strong>
                {selectedOpportunity.demandMetrics
                  ?.unitsSold ?? 0}
              </strong>
            </div>

            <div className="market-detail-metric">
              <span>Purchase frequency</span>

              <strong>
                {selectedOpportunity.demandMetrics
                  ?.transactionCount ?? 0}
              </strong>
            </div>
          </div>

          {/* Startup Steps */}
          <div className="market-startup-steps">
            <h3>How to start this business</h3>

            {selectedOpportunity.businessSteps?.length ? (
              <ol>
                {selectedOpportunity.businessSteps.map(
                  (step, index) => (
                    <li key={index}>{step}</li>
                  )
                )}
              </ol>
            ) : (
              <p>
                Startup steps are not available for
                this opportunity.
              </p>
            )}
          </div>

          {/* Profit Calculator */}
          <div className="market-profit-calculator">
            <div className="market-calculator-heading">
              <div>
                <p className="market-eyebrow">
                  ESTIMATE YOUR NUMBERS
                </p>

                <h3>Monthly profit calculator</h3>
              </div>
            </div>

            <div className="market-calculator-inputs">
              <div className="market-input-group">
                <label htmlFor="monthly-sales">
                  Monthly sales (₹)
                </label>

                <input
                  id="monthly-sales"
                  type="number"
                  min="0"
                  value={monthlySales}
                  onChange={(event) =>
                    setMonthlySales(event.target.value)
                  }
                />
              </div>

              <div className="market-input-group">
                <label htmlFor="monthly-expenses">
                  Monthly expenses (₹)
                </label>

                <input
                  id="monthly-expenses"
                  type="number"
                  min="0"
                  value={monthlyExpenses}
                  onChange={(event) =>
                    setMonthlyExpenses(event.target.value)
                  }
                />
              </div>
            </div>

            <div className="market-profit-results">
              <div>
                <span>Monthly sales</span>

                <strong>
                  {formatCurrency(sales)}
                </strong>
              </div>

              <div>
                <span>Monthly expenses</span>

                <strong>
                  {formatCurrency(expenses)}
                </strong>
              </div>

              <div className="market-net-profit">
                <span>
                  Estimated net profit / month
                </span>

                <strong>
                  {formatCurrency(
                    estimatedNetProfit
                  )}
                </strong>
              </div>

              <div>
                <span>Estimated break-even</span>

                <strong>
                  {breakEvenMonths !== null
                    ? `${breakEvenMonths.toFixed(1)} months`
                    : "Not calculable"}
                </strong>
              </div>
            </div>

            <p className="market-calculator-note">
              Net profit is calculated as monthly sales
              minus monthly expenses. This estimate
              assumes expenses include all business
              costs. Actual profit may vary.
            </p>
          </div>

          {/* Data Disclaimer */}
          <p className="market-data-note">
            {hasTransactionData(selectedOpportunity)
              ? "Opportunity score uses recorded customer transactions. Validate local demand and business costs before investing."
              : "This opportunity uses sample or seeded data because matching customer transactions are unavailable. Validate local demand and costs before investing."}
          </p>
        </section>
      )}
    </div>
  );
}

export default MarketInsight;