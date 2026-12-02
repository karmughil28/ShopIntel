import Transaction from "../models/Transaction.js";
import Customer from "../models/Customer.js";
import User from "../models/User.js";
import Product from "../models/Product.js";

// GET /api/orders
export const getOrders = async (req, res, next) => {
  try {
    const orders = await Transaction.find()
      .populate("customer", "name email phone location")
      .populate("products.product", "name category")
      .sort({ purchaseDate: -1 })
      .lean();

    res.status(200).json({
      success: true,
      count: orders.length,
      orders,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/customers
export const getCustomers = async (req, res, next) => {
  try {
    const customers = await Customer.find()
      .sort({ createdAt: -1 })
      .lean();

    res.status(200).json({
      success: true,
      count: customers.length,
      customers,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/suppliers
export const getSuppliers = async (req, res, next) => {
  try {
    const suppliers = await User.find({
      role: "supplier",
    })
      .select("name email status createdAt")
      .sort({ createdAt: -1 })
      .lean();

    const supplierIds = suppliers.map((supplier) => supplier._id);

    const products = await Product.find({
      supplier: { $in: supplierIds },
    })
      .select("name category price quantity status supplier")
      .lean();

    const suppliersWithProducts = suppliers.map((supplier) => {
      const supplierProducts = products.filter(
        (product) =>
          String(product.supplier) === String(supplier._id)
      );

      return {
        ...supplier,
        products: supplierProducts,
        productCount: supplierProducts.length,
      };
    });

    res.status(200).json({
      success: true,
      count: suppliersWithProducts.length,
      suppliers: suppliersWithProducts,
    });
  } catch (error) {
    next(error);
  }
};