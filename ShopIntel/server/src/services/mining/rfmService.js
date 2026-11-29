import Transaction from "../../models/Transaction.js";
import Customer from "../../models/Customer.js";

const calculateScore = (values, higherIsBetter = true) => {
  if (values.length === 0) return [];

  const sortedValues = [...values].sort((a, b) => a - b);

  return values.map((value) => {
    const rank = sortedValues.indexOf(value);
    const percentile = rank / Math.max(sortedValues.length - 1, 1);

    const score = higherIsBetter
      ? Math.ceil(percentile * 4) + 1
      : 5 - Math.ceil(percentile * 4);

    return Math.max(1, Math.min(5, score));
  });
};

const getCustomerSegment = (r, f, m) => {
  if (r >= 4 && f >= 4 && m >= 4) {
    return "Champions";
  }

  if (f >= 4 && r >= 3) {
    return "Loyal Customers";
  }

  if (r >= 4 && f <= 2) {
    return "Recent Customers";
  }

  if (r <= 2 && f >= 3) {
    return "At Risk";
  }

  if (r <= 2) {
    return "Needs Attention";
  }

  return "Potential Customers";
};

const getRFMAnalysis = async (filters = {}) => {
  const query = {};

  if (filters.location && filters.location !== "All") {
    query.location = filters.location;
  }

  if (filters.startDate || filters.endDate) {
    query.purchaseDate = {};

    if (filters.startDate) {
      query.purchaseDate.$gte = new Date(filters.startDate);
    }

    if (filters.endDate) {
      query.purchaseDate.$lte = new Date(filters.endDate);
    }
  }

  const transactions = await Transaction.find(query)
    .populate("customer", "name email location")
    .sort({ purchaseDate: -1 });

  const customerMap = new Map();

  transactions.forEach((transaction) => {
    if (!transaction.customer) return;

    const customerId = transaction.customer._id.toString();

    if (!customerMap.has(customerId)) {
      customerMap.set(customerId, {
        customer: transaction.customer,
        frequency: 0,
        monetary: 0,
        lastPurchaseDate: transaction.purchaseDate,
      });
    }

    const customerData = customerMap.get(customerId);

    customerData.frequency += 1;
    customerData.monetary += transaction.totalAmount;

    if (
      new Date(transaction.purchaseDate) >
      new Date(customerData.lastPurchaseDate)
    ) {
      customerData.lastPurchaseDate = transaction.purchaseDate;
    }
  });

  const referenceDate = filters.endDate
    ? new Date(filters.endDate)
    : new Date();

  const customerData = Array.from(customerMap.values()).map((data) => {
    const difference =
      referenceDate - new Date(data.lastPurchaseDate);

    const recency = Math.max(
      0,
      Math.floor(difference / (1000 * 60 * 60 * 24))
    );

    return {
      ...data,
      recency,
    };
  });

  const recencyValues = customerData.map((item) => item.recency);
  const frequencyValues = customerData.map((item) => item.frequency);
  const monetaryValues = customerData.map((item) => item.monetary);

  const recencyScores = calculateScore(recencyValues, false);
  const frequencyScores = calculateScore(frequencyValues, true);
  const monetaryScores = calculateScore(monetaryValues, true);

  const customers = customerData.map((item, index) => {
    const r = recencyScores[index];
    const f = frequencyScores[index];
    const m = monetaryScores[index];

    return {
      customerId: item.customer._id,
      name: item.customer.name,
      email: item.customer.email,
      location: item.customer.location,
      recency: item.recency,
      frequency: item.frequency,
      monetary: Number(item.monetary.toFixed(2)),
      rScore: r,
      fScore: f,
      mScore: m,
      rfmScore: `${r}${f}${m}`,
      segment: getCustomerSegment(r, f, m),
      lastPurchaseDate: item.lastPurchaseDate,
    };
  });

  const segmentSummary = {};

  customers.forEach((customer) => {
    segmentSummary[customer.segment] =
      (segmentSummary[customer.segment] || 0) + 1;
  });

  return {
    totalCustomers: customers.length,
    totalTransactions: transactions.length,
    totalRevenue: Number(
      transactions
        .reduce((total, transaction) => {
          return total + transaction.totalAmount;
        }, 0)
        .toFixed(2)
    ),
    segmentSummary,
    customers,
  };
};

export default getRFMAnalysis;