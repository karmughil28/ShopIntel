import MarketOpportunity from "../../models/MarketOpportunity.js";
import Transaction from "../../models/Transaction.js";

const normalizeText = (value = "") => {
  return value.toLowerCase().trim().replace(/\s+/g, " ");
};

const escapeRegex = (value = "") => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

const getMarketInsights = async (filters = {}) => {
  const location = filters.location || "Coimbatore";
  const budget = Number(filters.budget) || 50000;

  // Step 1: Get opportunities within the selected budget
  const opportunityQuery = {
    estimatedInvestment: {
      $lte: budget,
    },
  };

  if (normalizeText(location) !== "all") {
    opportunityQuery.location = {
      $regex: escapeRegex(location),
      $options: "i",
    };
  }

  const opportunities = await MarketOpportunity.find(opportunityQuery)
    .lean();

  if (opportunities.length === 0) {
    return [];
  }

  // Step 2: Get customer transactions for the selected location
  const transactionQuery = {};

  if (normalizeText(location) !== "all") {
    transactionQuery.location = {
      $regex: escapeRegex(location),
      $options: "i",
    };
  }

  const transactions = await Transaction.find(transactionQuery)
    .populate("products.product", "name category")
    .lean();

  // Step 3: Calculate product demand from transactions
  const productStats = new Map();

  transactions.forEach((transaction) => {
    const transactionLocation = normalizeText(transaction.location);

    transaction.products.forEach((item) => {
      const product = item.product;

      if (!product || !product.name) {
        return;
      }

      const productName = normalizeText(product.name);

      const key =
        normalizeText(location) === "all"
          ? productName
          : `${productName}|${transactionLocation}`;

      if (!productStats.has(key)) {
        productStats.set(key, {
          unitsSold: 0,
          transactionIds: new Set(),
        });
      }

      const stats = productStats.get(key);

      stats.unitsSold += Number(item.quantity) || 0;
      stats.transactionIds.add(
        transaction._id.toString()
      );
    });
  });

  // Step 4: Find maximum demand and frequency for score normalization
  const matchedStats = opportunities.map((opportunity) => {
    const productName = normalizeText(
      opportunity.productName
    );

    const key =
      normalizeText(location) === "all"
        ? productName
        : `${productName}|${normalizeText(
            opportunity.location
          )}`;

    const stats = productStats.get(key);

    return {
      opportunity,
      unitsSold: stats ? stats.unitsSold : 0,
      transactionCount: stats
        ? stats.transactionIds.size
        : 0,
    };
  });

  const maxUnitsSold = Math.max(
    0,
    ...matchedStats.map((item) => item.unitsSold)
  );

  const maxTransactionCount = Math.max(
    0,
    ...matchedStats.map((item) => item.transactionCount)
  );

  // Step 5: Calculate dynamic opportunity score
  const scoredOpportunities = matchedStats.map((item) => {
    const opportunity = item.opportunity;

    const hasTransactionData =
      item.unitsSold > 0 &&
      item.transactionCount > 0;

    // Demand score: maximum 40 points
    const demandScore =
      maxUnitsSold > 0
        ? (item.unitsSold / maxUnitsSold) * 40
        : 0;

    // Purchase frequency score: maximum 25 points
    const frequencyScore =
      maxTransactionCount > 0
        ? (item.transactionCount /
            maxTransactionCount) *
          25
        : 0;

    // Profit margin score: maximum 20 points
    const marginScore =
      (opportunity.estimatedProfitMargin / 100) *
      20;

    // Budget suitability score: maximum 15 points
    const investmentRatio =
      budget > 0
        ? opportunity.estimatedInvestment / budget
        : 1;

    const budgetScore =
      budget > 0
        ? Math.max(
            0,
            15 * (1 - investmentRatio)
          )
        : 0;

    const calculatedScore = Math.round(
      demandScore +
        frequencyScore +
        marginScore +
        budgetScore
    );

    // If no matching transactions exist, keep the seeded score
    const finalScore = hasTransactionData
      ? Math.min(100, calculatedScore)
      : opportunity.opportunityScore;

    // Update demand level when transaction data is available
    let demandLevel = opportunity.demandLevel;

    if (hasTransactionData && maxUnitsSold > 0) {
      const demandRatio =
        item.unitsSold / maxUnitsSold;

      if (demandRatio >= 0.66) {
        demandLevel = "High";
      } else if (demandRatio >= 0.33) {
        demandLevel = "Medium";
      } else {
        demandLevel = "Low";
      }
    }

    return {
      ...opportunity,

      opportunityScore: finalScore,
      demandLevel,

      demandMetrics: {
        unitsSold: item.unitsSold,
        transactionCount: item.transactionCount,
      },

      scoreSource: hasTransactionData
        ? "transaction"
        : opportunity.dataType === "sample"
        ? "sample"
        : "seed",
    };
  });

  // Step 6: Sort by final opportunity score
  scoredOpportunities.sort(
    (a, b) =>
      b.opportunityScore - a.opportunityScore
  );

  return scoredOpportunities;
};

export default getMarketInsights;