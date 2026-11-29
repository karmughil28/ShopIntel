import mongoose from "mongoose";

const marketOpportunitySchema = new mongoose.Schema(
  {
    productName: {
      type: String,
      required: true,
      trim: true,
    },

    category: {
      type: String,
      required: true,
      trim: true,
    },

    location: {
      type: String,
      required: true,
      trim: true,
    },

    demandLevel: {
      type: String,
      enum: ["Low", "Medium", "High"],
      default: "Medium",
    },

    estimatedInvestment: {
      type: Number,
      required: true,
      min: 0,
    },

    estimatedProfitMargin: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },

    opportunityScore: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },

    description: {
      type: String,
      default: "",
    },

    businessSteps: {
      type: [String],
      default: [],
    },

    dataType: {
      type: String,
      enum: ["sample", "verified"],
      default: "sample",
    },
  },
  {
    timestamps: true,
  }
);

// Same product can have different insights in different locations
marketOpportunitySchema.index({
  productName: 1,
  location: 1,
});

const MarketOpportunity = mongoose.model(
  "MarketOpportunity",
  marketOpportunitySchema
);

export default MarketOpportunity;