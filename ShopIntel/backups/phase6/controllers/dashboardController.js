import Product from "../models/Product.js";
import User from "../models/User.js";
import MarketOpportunity from "../models/MarketOpportunity.js";

export const getDashboardStats = async (req, res, next) => {
  try {
    const [products, suppliers, customers, opportunities] =
      await Promise.all([
        Product.countDocuments(),
        User.countDocuments({ role: "supplier" }),
        User.countDocuments({ role: "customer" }),
        MarketOpportunity.countDocuments(),
      ]);

    res.status(200).json({
      status: "success",
      data: {
        products,
        suppliers,
        customers,
        opportunities,
      },
    });
  } catch (error) {
    next(error);
  }
};
