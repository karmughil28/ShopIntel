import dotenv from "dotenv";
import mongoose from "mongoose";
import MarketOpportunity from "../models/MarketOpportunity.js";
import connectDB from "../config/db.js";

dotenv.config();

const opportunities = [
  {
    productName: "Organic Coconut Oil",
    category: "Food & Grocery",
    location: "Coimbatore",
    demandLevel: "High",
    estimatedInvestment: 30000,
    estimatedProfitMargin: 35,
    opportunityScore: 82,
    description:
      "Small-scale organic coconut oil production and local retail business.",
    businessSteps: [
      "Find reliable coconut suppliers.",
      "Purchase small-scale oil extraction equipment.",
      "Prepare packaging and product labels.",
      "Sell through local shops and online channels.",
    ],
    dataType: "sample",
  },
  {
    productName: "Millet Snacks",
    category: "Food & Grocery",
    location: "Coimbatore",
    demandLevel: "High",
    estimatedInvestment: 25000,
    estimatedProfitMargin: 28,
    opportunityScore: 78,
    description:
      "Healthy millet snack production for local stores and online customers.",
    businessSteps: [
      "Choose 2 or 3 millet snack varieties.",
      "Find raw material suppliers.",
      "Prepare and test product samples.",
      "Create food-safe packaging.",
      "Approach local grocery stores and customers.",
    ],
    dataType: "sample",
  },
  {
    productName: "Reusable Cotton Bags",
    category: "Eco-friendly Products",
    location: "Chennai",
    demandLevel: "Medium",
    estimatedInvestment: 15000,
    estimatedProfitMargin: 25,
    opportunityScore: 71,
    description:
      "Reusable cotton bag production for shops, events, and small businesses.",
    businessSteps: [
      "Find cotton fabric suppliers.",
      "Partner with a local stitching unit.",
      "Create sample bag designs.",
      "Offer custom printing for shops.",
      "Sell through local retailers and online.",
    ],
    dataType: "sample",
  },
];

const seedMarketOpportunities = async () => {
  try {
    await connectDB();

    for (const opportunity of opportunities) {
      await MarketOpportunity.updateOne(
        {
          productName: opportunity.productName,
          location: opportunity.location,
        },
        {
          $set: opportunity,
        },
        {
          upsert: true,
        }
      );
    }

    console.log("Market opportunity sample data seeded successfully.");
  } catch (error) {
    console.error("Seed failed:", error.message);
  } finally {
    await mongoose.connection.close();
    process.exit(0);
  }
};

seedMarketOpportunities();