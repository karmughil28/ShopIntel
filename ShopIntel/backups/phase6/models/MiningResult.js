import mongoose from "mongoose";

const miningResultSchema = new mongoose.Schema(
  {
    analysisType: {
      type: String,
      required: true,
      enum: [
        "RFM",
        "Segmentation",
        "Association",
        "ProductDemand",
      ],
    },

    title: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      default: "",
    },

    results: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },

    filters: {
      location: {
        type: String,
        default: "All",
      },

      startDate: {
        type: Date,
        default: null,
      },

      endDate: {
        type: Date,
        default: null,
      },
    },

    generatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    generatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

const MiningResult = mongoose.model(
  "MiningResult",
  miningResultSchema
);

export default MiningResult;