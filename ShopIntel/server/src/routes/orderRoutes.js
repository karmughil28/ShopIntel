import express from "express";
import {
  createOrder,
  getMyOrders,
  getSupplierOrders,
} from "../controllers/orderController.js";
import {
  updateSupplierOrderStatus,
  cancelMyOrder,
} from "../controllers/orderPhase4Controller.js";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();
const buyerRoles = ["customer", "supplier", "supermarket"];

router.use(protect);

router.post("/", authorize(...buyerRoles), createOrder);
router.get("/my", authorize(...buyerRoles), getMyOrders);
router.get("/supplier", authorize("supplier"), getSupplierOrders);

router.patch(
  "/:orderId/status",
  authorize("supplier"),
  updateSupplierOrderStatus
);

router.patch(
  "/:orderId/cancel",
  authorize(...buyerRoles),
  cancelMyOrder
);

export default router;
