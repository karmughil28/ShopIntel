import Transaction from "../models/Transaction.js";

export const getDemandTrends = async (req, res) => {
  try {
    const { location = "all" } = req.query;

    const query = {};

    if (location.toLowerCase() !== "all") {
      query.location = {
        $regex: location,
        $options: "i",
      };
    }

    const transactions = await Transaction.find(query)
      .populate("products.product", "name category")
      .lean();

    const monthlyData = {};
    const productSales = {};

    const now = new Date();

    for (let i = 5; i >= 0; i--) {
      const date = new Date(
        now.getFullYear(),
        now.getMonth() - i,
        1
      );

      const key = `${date.getFullYear()}-${String(
        date.getMonth() + 1
      ).padStart(2, "0")}`;

      monthlyData[key] = {
        month: date.toLocaleString("en-IN", {
          month: "short",
          year: "numeric",
        }),
        revenue: 0,
        unitsSold: 0,
        transactions: 0,
      };
    }

    transactions.forEach((transaction) => {
      const date = new Date(transaction.purchaseDate);

      const key = `${date.getFullYear()}-${String(
        date.getMonth() + 1
      ).padStart(2, "0")}`;

      if (!monthlyData[key]) return;

      monthlyData[key].revenue += Number(
        transaction.totalAmount || 0
      );

      monthlyData[key].transactions += 1;

      transaction.products?.forEach((item) => {
        const quantity = Number(item.quantity || 0);
        const product = item.product;

        monthlyData[key].unitsSold += quantity;

        if (!product) return;

        const name = product.name || "Unknown Product";

        if (!productSales[name]) {
          productSales[name] = {
            name,
            unitsSold: 0,
            revenue: 0,
          };
        }

        productSales[name].unitsSold += quantity;
        productSales[name].revenue +=
          quantity * Number(item.unitPrice || 0);
      });
    });

    const topProducts = Object.values(productSales)
      .sort((a, b) => b.unitsSold - a.unitsSold)
      .slice(0, 5);

    res.status(200).json({
      success: true,
      data: {
        monthlyTrends: Object.values(monthlyData),
        topProducts,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch demand trends",
      error: error.message,
    });
  }
};