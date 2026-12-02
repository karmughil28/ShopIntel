import Product from "../models/Product.js";
import User from "../models/User.js";

export const getDashboardStats = async (req, res, next) => {
  try {
    const [products, suppliers, customers] = await Promise.all([
      Product.countDocuments(),
      User.countDocuments({ role: "supplier" }),
      User.countDocuments({ role: "customer" }),
    ]);

    res.status(200).json({
      status: "success",
      data: {
        products,
        suppliers,
        customers,
        opportunities: 0,
      },
    });
  } catch (error) {
    next(error);
  }
};