import express from "express";
import {
  getOrders,
  getCustomers,
  getSuppliers,
} from "../controllers/businessManagementController.js";

import {
  protect,
  authorize,
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect, authorize("admin"));

router.get("/orders", getOrders);
router.get("/customers", getCustomers);
router.get("/suppliers", getSuppliers);

export default router;