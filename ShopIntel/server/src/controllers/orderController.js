import mongoose from "mongoose";
import Order from "../models/Order.js";
import Product from "../models/Product.js";

// POST /api/marketplace/orders
// Create an order and reduce product stock
export const createOrder = async (req, res, next) => {
  const stockUpdates = [];

  try {
    const { items } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Cart is empty.",
      });
    }

    // Validate and combine duplicate product IDs
    const productQuantities = new Map();

    for (const item of items) {
      const { productId, quantity } = item;

      if (
        !mongoose.Types.ObjectId.isValid(productId) ||
        !Number.isInteger(quantity) ||
        quantity < 1
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid product or quantity.",
        });
      }

      const currentQuantity =
        productQuantities.get(productId) || 0;

      productQuantities.set(
        productId,
        currentQuantity + quantity
      );
    }

    const orderItems = [];
    let totalAmount = 0;

    for (const [productId, quantity] of productQuantities) {
      const product = await Product.findById(productId);

      if (!product || product.status !== "active") {
        throw new Error("One or more products are unavailable.");
      }

      // Suppliers cannot purchase their own products
      if (
        req.user.role === "supplier" &&
        product.supplier &&
        String(product.supplier) === String(req.user._id)
      ) {
        throw new Error("You cannot purchase your own product.");
      }

      if (product.quantity < quantity) {
        throw new Error(
          `Insufficient stock for ${product.name}. Available: ${product.quantity}`
        );
      }

      // Atomic stock reduction prevents overselling
      const stockResult = await Product.updateOne(
        {
          _id: product._id,
          status: "active",
          quantity: { $gte: quantity },
        },
        {
          $inc: { quantity: -quantity },
        }
      );

      if (stockResult.modifiedCount !== 1) {
        throw new Error(
          `Stock changed for ${product.name}. Please try again.`
        );
      }

      stockUpdates.push({
        productId: product._id,
        quantity,
      });

      const subtotal = product.price * quantity;
      totalAmount += subtotal;

      orderItems.push({
        product: product._id,
        supplier: product.supplier || null,
        productName: product.name,
        price: product.price,
        quantity,
        subtotal,
      });
    }

    const order = await Order.create({
      buyer: req.user._id,
      buyerRole: req.user.role,
      items: orderItems,
      totalAmount,
    });

    res.status(201).json({
      success: true,
      message: "Order placed successfully.",
      order,
    });
  } catch (error) {
    // Restore stock if order creation fails
    for (const update of stockUpdates) {
      await Product.updateOne(
        { _id: update.productId },
        { $inc: { quantity: update.quantity } }
      );
    }

    if (
      error.message.includes("unavailable") ||
      error.message.includes("own product") ||
      error.message.includes("Insufficient stock") ||
      error.message.includes("Stock changed")
    ) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    next(error);
  }
};

// GET /api/marketplace/orders/my
// Get orders placed by the logged-in buyer
export const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({
      buyer: req.user._id,
    })
      .sort({ createdAt: -1 })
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

// GET /api/marketplace/orders/supplier
// Get orders containing products supplied by the logged-in supplier
export const getSupplierOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({
      "items.supplier": req.user._id,
    })
      .sort({ createdAt: -1 })
      .lean();

    const supplierOrders = orders.map((order) => {
      const supplierItems = order.items.filter(
        (item) =>
          item.supplier &&
          String(item.supplier) === String(req.user._id)
      );

      return {
        ...order,
        items: supplierItems,
        supplierTotal: supplierItems.reduce(
          (sum, item) => sum + item.subtotal,
          0
        ),
      };
    });

    res.status(200).json({
      success: true,
      count: supplierOrders.length,
      orders: supplierOrders,
    });
  } catch (error) {
    next(error);
  }
};
