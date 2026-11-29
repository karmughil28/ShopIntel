import express from "express";
import {
  getMarketInsightsController,
} from "../controllers/marketInsightController.js";

const router = express.Router();

router.get("/", getMarketInsightsController);

export default router;