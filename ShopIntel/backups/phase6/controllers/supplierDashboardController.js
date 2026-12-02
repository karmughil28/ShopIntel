import Product from "../models/Product.js";
import Order from "../models/Order.js";

export const getSupplierDashboard = async (req, res, next) => {
  try {
    const supplierId = req.user._id;

    const products = await Product.find({
      supplier: supplierId,
    }).lean();

    const orders = await Order.find({
      "items.supplier": supplierId,
    })
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    const productCount = products.length;
    const activeProducts = products.filter(
      (product) => product.status === "active"
    ).length;

    const pendingProducts = products.filter(
      (product) => product.status === "pending"
    ).length;

    const lowStockProducts = products.filter(
      (product) =>
        product.status === "active" &&
        Number(product.quantity) > 0 &&
        Number(product.quantity) <= 5
    );

    const outOfStockProducts = products.filter(
      (product) =>
        product.status === "active" &&
        Number(product.quantity) <= 0
    );

    let totalSales = 0;
    let commission = 0;
    let netEarnings = 0;
    let deliveredItems = 0;

    const supplierOrders = orders.map((order) => {
      const items = order.items.filter(
        (item) =>
          item.supplier &&
          String(item.supplier) === String(supplierId)
      );

      const supplierTotal = items.reduce(
        (sum, item) => sum + Number(item.subtotal || 0),
        0
      );

      for (const item of items) {
        const itemStatus = item.status || order.status;

        if (itemStatus === "delivered") {
          const itemSales = Number(item.subtotal || 0);
          const itemCommission = itemSales * 0.05;

          totalSales += itemSales;
          commission += itemCommission;
          netEarnings += itemSales - itemCommission;
          deliveredItems += 1;
        }
      }

      return {
        _id: order._id,
        createdAt: order.createdAt,
        status: order.status,
        itemCount: items.length,
        supplierTotal,
      };
    });

    res.json({
      success: true,
      dashboard: {
        productCount,
        activeProducts,
        pendingProducts,
        lowStockCount: lowStockProducts.length,
        outOfStockCount: outOfStockProducts.length,
        orderCount: orders.length,
        deliveredItems,
        totalSales: Number(totalSales.toFixed(2)),
        commission: Number(commission.toFixed(2)),
        netEarnings: Number(netEarnings.toFixed(2)),
        commissionRate: 5,
        lowStockProducts: lowStockProducts.map((product) => ({
          _id: product._id,
          name: product.name,
          quantity: product.quantity,
        })),
        outOfStockProducts: outOfStockProducts.map((product) => ({
          _id: product._id,
          name: product.name,
          quantity: product.quantity,
        })),
        recentOrders: supplierOrders.slice(0, 5),
      },
    });
  } catch (error) {
    next(error);
  }
};
