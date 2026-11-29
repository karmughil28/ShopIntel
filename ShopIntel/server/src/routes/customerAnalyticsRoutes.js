import express from "express";
import { getRFMAnalytics } from "../controllers/customerAnalyticsController.js";

const router = express.Router();

router.get("/rfm", getRFMAnalytics);

export default router;