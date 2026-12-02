import mongoose from "mongoose";
import Order from "../models/Order.js";
import Product from "../models/Product.js";

const workflow = ["pending", "confirmed", "processing", "shipped", "delivered"];

const updateOverallStatus = async (orderId) => {
  const order = await Order.findById(orderId).lean();
  if (!order) return;

  const statuses = order.items.map((item) => item.status || "pending");
  let status = "pending";

  if (statuses.every((value) => value === "cancelled")) {
    status = "cancelled";
  } else {
    const activeStatuses = statuses.filter((value) => value !== "cancelled");
    const highest = Math.max(
      ...activeStatuses.map((value) => Math.max(workflow.indexOf(value), 0))
    );
    status = workflow[highest] || "pending";
  }

  await Order.collection.updateOne(
    { _id: new mongoose.Types.ObjectId(orderId) },
    { $set: { status } }
  );
};

// Supplier updates only the items belonging to their account.
export const updateSupplierOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const { orderId } = req.params;

    if (!workflow.includes(status) || status === "pending") {
      return res.status(400).json({
        success: false,
        message: "Invalid order status.",
      });
    }

    const order = await Order.findById(orderId).lean();

    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found." });
    }

    const supplierId = req.user._id.toString();
    const supplierItems = order.items.filter(
      (item) => item.supplier?.toString() === supplierId
    );

    if (!supplierItems.length) {
      return res.status(403).json({
        success: false,
        message: "This order does not contain your products.",
      });
    }

    const targetIndex = workflow.indexOf(status);

    for (const item of supplierItems) {
      const currentStatus = item.status || "pending";
      const currentIndex = workflow.indexOf(currentStatus);

      if (currentStatus === "cancelled" || targetIndex !== currentIndex + 1) {
        return res.status(400).json({
          success: false,
          message: `Status must move one step forward from ${currentStatus}.`,
        });
      }
    }

    for (const currentStatus of [...new Set(supplierItems.map((item) => item.status || "pending"))]) {
      await Order.collection.updateOne(
        { _id: new mongoose.Types.ObjectId(orderId) },
        {
          $set: {
            "items.$[item].status": status,
          },
        },
        {
          arrayFilters: [
            {
              "item.supplier": req.user._id,
              "item.status": currentStatus,
            },
          ],
        }
      );
    }

    // Existing order items may not have a status field yet.
    await Order.collection.updateOne(
      { _id: new mongoose.Types.ObjectId(orderId) },
      {
        $set: {
          "items.$[item].status": status,
        },
      },
      {
        arrayFilters: [
          {
            "item.supplier": req.user._id,
            "item.status": { $exists: false },
          },
        ],
      }
    );

    await updateOverallStatus(orderId);

    const updatedOrder = await Order.findById(orderId).lean();

    return res.json({
      success: true,
      message: "Supplier order status updated.",
      order: updatedOrder,
    });
  } catch (error) {
    next(error);
  }
};

// Customer can cancel only while every item is still pending.
// Stock restore and cancellation are performed in one transaction.
export const cancelMyOrder = async (req, res, next) => {
  const session = await mongoose.startSession();

  try {
    let cancelledOrder;

    await session.withTransaction(async () => {
      const order = await Order.findOne({
        _id: req.params.orderId,
        buyer: req.user._id,
      }).session(session);

      if (!order) {
        const error = new Error("Order not found.");
        error.statusCode = 404;
        throw error;
      }

      const items = order.items.map((item) => item.toObject());

      if (
        items.some((item) => (item.status || "pending") !== "pending") ||
        order.status !== "pending"
      ) {
        const error = new Error(
          "Order can be cancelled only before supplier confirmation."
        );
        error.statusCode = 400;
        throw error;
      }

      for (const item of items) {
        await Product.updateOne(
          { _id: item.product },
          { $inc: { quantity: item.quantity } },
          { session }
        );
      }

      await Order.collection.updateOne(
        { _id: order._id },
        {
          $set: {
            status: "cancelled",
            "items.$[].status": "cancelled",
          },
        },
        { session }
      );

      cancelledOrder = await Order.findById(order._id).session(session).lean();
    });

    return res.json({
      success: true,
      message: "Order cancelled and stock restored.",
      order: cancelledOrder,
    });
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
    }

    next(error);
  } finally {
    await session.endSession();
  }
};
