import Transaction from "../../models/Transaction.js";

const getAssociationAnalysis = async (filters = {}) => {
  const {
    location = "All",
    minSupport = 0.01,
    minConfidence = 0.1,
    limit = 50,
  } = filters;

  // Build transaction query
  const query = {};

  if (location && location !== "All") {
    query.location = location;
  }

  // Fetch transactions and populate product names
  const transactions = await Transaction.find(query)
    .populate("products.product", "name category price")
    .lean();

  const totalTransactions = transactions.length;

  if (totalTransactions === 0) {
    return {
      totalTransactions: 0,
      totalAssociations: 0,
      associations: [],
    };
  }

  // Store unique products in each transaction
  const baskets = transactions.map((transaction) => {
    const productIds = transaction.products
      .filter((item) => item.product)
      .map((item) => item.product._id.toString());

    return [...new Set(productIds)];
  });

  // Count individual product occurrences
  const productCounts = new Map();

  // Count product pair occurrences
  const pairCounts = new Map();

  baskets.forEach((basket) => {
    basket.forEach((productId) => {
      productCounts.set(
        productId,
        (productCounts.get(productId) || 0) + 1
      );
    });

    // Generate unique product pairs
    for (let i = 0; i < basket.length; i++) {
      for (let j = i + 1; j < basket.length; j++) {
        const productA = basket[i];
        const productB = basket[j];

        const pairKey = [productA, productB]
          .sort()
          .join("_");

        pairCounts.set(
          pairKey,
          (pairCounts.get(pairKey) || 0) + 1
        );
      }
    }
  });

  const associations = [];

  // Calculate Support, Confidence and Lift
  pairCounts.forEach((pairCount, pairKey) => {
    const [productAId, productBId] = pairKey.split("_");

    const countA = productCounts.get(productAId) || 0;
    const countB = productCounts.get(productBId) || 0;

    const support = pairCount / totalTransactions;

    const confidenceAtoB =
      countA > 0 ? pairCount / countA : 0;

    const confidenceBtoA =
      countB > 0 ? pairCount / countB : 0;

    const supportA = countA / totalTransactions;
    const supportB = countB / totalTransactions;

    const liftAtoB =
      supportB > 0 ? confidenceAtoB / supportB : 0;

    const liftBtoA =
      supportA > 0 ? confidenceBtoA / supportA : 0;

    // Skip associations below configured thresholds
    if (
      support < minSupport ||
      (
        confidenceAtoB < minConfidence &&
        confidenceBtoA < minConfidence
      )
    ) {
      return;
    }

    const productA = transactions
      .flatMap((transaction) => transaction.products)
      .find(
        (item) =>
          item.product?._id.toString() === productAId
      )?.product;

    const productB = transactions
      .flatMap((transaction) => transaction.products)
      .find(
        (item) =>
          item.product?._id.toString() === productBId
      )?.product;

    if (!productA || !productB) {
      return;
    }

    // Association A -> B
    if (confidenceAtoB >= minConfidence) {
      associations.push({
        productA: {
          id: productAId,
          name: productA.name,
          category: productA.category,
        },
        productB: {
          id: productBId,
          name: productB.name,
          category: productB.category,
        },
        support: Number((support * 100).toFixed(2)),
        confidence: Number(
          (confidenceAtoB * 100).toFixed(2)
        ),
        lift: Number(liftAtoB.toFixed(2)),
        pairCount,
        insight:
          liftAtoB > 1
            ? "Products are positively associated"
            : "Products show a weak association",
      });
    }

    // Association B -> A
    if (confidenceBtoA >= minConfidence) {
      associations.push({
        productA: {
          id: productBId,
          name: productB.name,
          category: productB.category,
        },
        productB: {
          id: productAId,
          name: productA.name,
          category: productA.category,
        },
        support: Number((support * 100).toFixed(2)),
        confidence: Number(
          (confidenceBtoA * 100).toFixed(2)
        ),
        lift: Number(liftBtoA.toFixed(2)),
        pairCount,
        insight:
          liftBtoA > 1
            ? "Products are positively associated"
            : "Products show a weak association",
      });
    }
  });

  // Highest lift first
  associations.sort((a, b) => b.lift - a.lift);

  return {
    totalTransactions,
    totalAssociations: associations.length,
    associations: associations.slice(0, limit),
  };
};

export default getAssociationAnalysis;