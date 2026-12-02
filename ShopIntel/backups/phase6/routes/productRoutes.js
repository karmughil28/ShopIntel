import express from "express";

import {
  getProducts,
  getMyProducts,
  createProduct,
  getProductById,
  updateProduct,
  deleteProduct,
  getPendingProducts,
  approveProduct,
  rejectProduct,
} from "../controllers/productController.js";

import {
  protect,
  authorize,
} from "../middleware/authMiddleware.js";

import { getSupplierDashboard } from "../controllers/supplierDashboardController.js";

const router = express.Router();

// Supplier: view own products
router.get(
  "/mine",
  protect,
  authorize("supplier"),
  getMyProducts
);

// Admin: view products waiting for approval
router.get(
  "/admin/pending",
  protect,
  authorize("admin"),
  getPendingProducts
);

// Admin: approve supplier product
router.patch(
  "/admin/approve/:id",
  protect,
  authorize("admin"),
  approveProduct
);

// Admin: reject supplier product
router.patch(
  "/admin/reject/:id",
  protect,
  authorize("admin"),
  rejectProduct
);

// Supplier dashboard analytics
router.get(
  "/supplier/dashboard",
  protect,
  authorize("supplier"),
  getSupplierDashboard
);

// Public: view active products
router.get("/", getProducts);

// Public: view one active product
router.get("/:id", getProductById);

// Admin and supplier: create product
router.post(
  "/",
  protect,
  authorize("admin", "supplier"),
  createProduct
);

// Admin and supplier: update product
router.put(
  "/:id",
  protect,
  authorize("admin", "supplier"),
  updateProduct
);

// Admin and supplier: delete product
router.delete(
  "/:id",
  protect,
  authorize("admin", "supplier"),
  deleteProduct
);

export default router;