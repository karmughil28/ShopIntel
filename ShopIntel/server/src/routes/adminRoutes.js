import express from "express";

import {
  getPendingAccounts,
  approveAccount,
} from "../controllers/adminController.js";

import {
  getPendingProducts,
  approveProduct,
  rejectProduct,
} from "../controllers/productController.js";

import {
  protect,
  authorize,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// ============================================
// ADMIN ACCOUNT APPROVAL
// ============================================

// Get pending accounts
router.get(
  "/pending-accounts",
  protect,
  authorize("admin"),
  getPendingAccounts
);

// Approve account
router.patch(
  "/approve-account/:id",
  protect,
  authorize("admin"),
  approveAccount
);

// ============================================
// ADMIN PRODUCT APPROVAL
// ============================================

// Get pending products
router.get(
  "/pending-products",
  protect,
  authorize("admin"),
  getPendingProducts
);

// Approve product
router.patch(
  "/approve-product/:id",
  protect,
  authorize("admin"),
  approveProduct
);

// Reject product
router.patch(
  "/reject-product/:id",
  protect,
  authorize("admin"),
  rejectProduct
);

export default router;