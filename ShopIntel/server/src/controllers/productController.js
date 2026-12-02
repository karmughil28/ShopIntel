import mongoose from "mongoose";
import Product from "../models/Product.js";

// GET /api/products
// Public: show only active products
export const getProducts = async (req, res, next) => {
  try {
    const products = await Product.find({ status: "active" })
      .populate("supplier", "name email role")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: products.length,
      products,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/products/mine
// Supplier: get products belonging to logged-in supplier
export const getMyProducts = async (req, res, next) => {
  try {
    const products = await Product.find({
      supplier: req.user._id,
    })
      .populate("supplier", "name email role")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: products.length,
      products,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/products
// Admin can create active products.
// Supplier can create pending products for approval.
export const createProduct = async (req, res, next) => {
  try {
    const {
      name,
      description = "",
      imageUrl = "",
      category,
      price,
      quantity = 0,
    } = req.body;

    if (
      typeof name !== "string" ||
      !name.trim() ||
      typeof category !== "string" ||
      !category.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Product name and category are required",
      });
    }

    const parsedPrice = Number(price);
    const parsedQuantity = Number(quantity);

    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
      return res.status(400).json({
        success: false,
        message: "Price must be a valid non-negative number",
      });
    }

    if (!Number.isFinite(parsedQuantity) || parsedQuantity < 0) {
      return res.status(400).json({
        success: false,
        message: "Quantity must be a valid non-negative number",
      });
    }

    const isAdmin = req.user.role === "admin";

    const product = await Product.create({
      name: name.trim(),
      description:
        typeof description === "string" ? description.trim() : "",
      imageUrl:
        typeof imageUrl === "string" ? imageUrl.trim() : "",
      category: category.trim(),
      price: parsedPrice,
      quantity: parsedQuantity,
      supplier: isAdmin ? null : req.user._id,
      status: isAdmin ? "active" : "pending",
    });

    res.status(201).json({
      success: true,
      message: isAdmin
        ? "Product created successfully"
        : "Product submitted for admin approval",
      product,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/products/:id
// Public: only return active products
export const getProductById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    const product = await Product.findOne({
      _id: id,
      status: "active",
    }).populate("supplier", "name email role");

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Active product not found",
      });
    }

    res.status(200).json({
      success: true,
      product,
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/products/:id
// Admin can update any product.
// Supplier can update only their own product.
export const updateProduct = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    const allowedFields = [
      "name",
      "description",
      "imageUrl",
      "category",
      "price",
      "quantity",
    ];

    if (req.user.role === "admin") {
      allowedFields.push("status");
    }

    const updateData = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field];
      }
    }

    if (updateData.name !== undefined) {
      if (
        typeof updateData.name !== "string" ||
        !updateData.name.trim()
      ) {
        return res.status(400).json({
          success: false,
          message: "Product name cannot be empty",
        });
      }

      updateData.name = updateData.name.trim();
    }

    if (updateData.category !== undefined) {
      if (
        typeof updateData.category !== "string" ||
        !updateData.category.trim()
      ) {
        return res.status(400).json({
          success: false,
          message: "Product category cannot be empty",
        });
      }

      updateData.category = updateData.category.trim();
    }

    if (updateData.description !== undefined) {
      updateData.description =
        typeof updateData.description === "string"
          ? updateData.description.trim()
          : "";
    }

    if (updateData.imageUrl !== undefined) {
      if (typeof updateData.imageUrl !== "string") {
        return res.status(400).json({
          success: false,
          message: "Image URL must be a string",
        });
      }

      updateData.imageUrl = updateData.imageUrl.trim();
    }

    if (updateData.price !== undefined) {
      updateData.price = Number(updateData.price);

      if (
        !Number.isFinite(updateData.price) ||
        updateData.price < 0
      ) {
        return res.status(400).json({
          success: false,
          message: "Price must be a valid non-negative number",
        });
      }
    }

    if (updateData.quantity !== undefined) {
      updateData.quantity = Number(updateData.quantity);

      if (
        !Number.isFinite(updateData.quantity) ||
        updateData.quantity < 0
      ) {
        return res.status(400).json({
          success: false,
          message: "Quantity must be a valid non-negative number",
        });
      }
    }

    if (
      updateData.status !== undefined &&
      !["active", "pending", "inactive"].includes(
        updateData.status
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid product status",
      });
    }

    const filter = { _id: id };

    if (req.user.role !== "admin") {
      filter.supplier = req.user._id;
    }

    const product = await Product.findOneAndUpdate(
      filter,
      updateData,
      {
        new: true,
        runValidators: true,
      }
    ).populate("supplier", "name email role");

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found or you do not own this product",
      });
    }

    res.status(200).json({
      success: true,
      message: "Product updated successfully",
      product,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/products/:id
// Admin can delete any product.
// Supplier can delete only their own product.
export const deleteProduct = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    const filter = { _id: id };

    if (req.user.role !== "admin") {
      filter.supplier = req.user._id;
    }

    const product = await Product.findOneAndDelete(filter);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found or you do not own this product",
      });
    }

    res.status(200).json({
      success: true,
      message: "Product deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/products/admin/pending
// Admin: view supplier products waiting for approval
export const getPendingProducts = async (req, res, next) => {
  try {
    const products = await Product.find({ status: "pending" })
      .populate("supplier", "name email role")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: products.length,
      products,
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/products/admin/approve/:id
export const approveProduct = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    if (product.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: "This product is not waiting for approval",
      });
    }

    product.status = "active";
    await product.save();

    res.status(200).json({
      success: true,
      message: "Product approved successfully",
      product,
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/products/admin/reject/:id
export const rejectProduct = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    if (product.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: "This product is not waiting for approval",
      });
    }

    product.status = "inactive";
    await product.save();

    res.status(200).json({
      success: true,
      message: "Product rejected successfully",
      product,
    });
  } catch (error) {
    next(error);
  }
};