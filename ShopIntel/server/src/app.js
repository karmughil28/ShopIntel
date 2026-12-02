import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";

// Import routes
import authRoutes from "./routes/authRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import marketInsightRoutes from "./routes/marketInsightRoutes.js";
import customerAnalyticsRoutes from "./routes/customerAnalyticsRoutes.js";
import productAssociationRoutes from "./routes/productAssociationRoutes.js";
import demandTrendRoutes from "./routes/demandTrendRoutes.js";
import salesAnalyticsRoutes from "./routes/salesAnalyticsRoutes.js";
import businessManagementRoutes from "./routes/businessManagementRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";

// Import middleware
import notFoundMiddleware from "./middleware/notFoundMiddleware.js";
import errorMiddleware from "./middleware/errorMiddleware.js";

const app = express();

// Security
app.use(helmet());

// CORS
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  })
);

// Logger
app.use(morgan("dev"));

// Body parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "ShopIntel API is running",
  });
});

// Authentication routes
app.use("/api/auth", authRoutes);

// Dashboard routes
app.use("/api/dashboard", dashboardRoutes);

// Product routes
app.use("/api/products", productRoutes);
app.use("/api/marketplace/orders", orderRoutes);

// Admin routes
app.use("/api/admin", adminRoutes);

// Market Insight routes
app.use("/api/market-insights", marketInsightRoutes);

// Customer Analytics routes
app.use("/api/customer-analytics", customerAnalyticsRoutes);

// Product Association routes
app.use(
  "/api/product-associations",
  productAssociationRoutes
);

// Demand Trends routes
app.use("/api/demand-trends", demandTrendRoutes);

// Marketplace sales analytics
app.use("/api/sales-analytics", salesAnalyticsRoutes);

// Orders, Customers, Suppliers management routes
app.use("/api", businessManagementRoutes);

// 404 handler - keep this after all API routes
app.use(notFoundMiddleware);

// Global error handler - keep this last
app.use(errorMiddleware);

export default app;
