import express from "express";
import { getDemandTrends } from "../controllers/demandTrendController.js";

const router = express.Router();

router.get("/", getDemandTrends);

export default router;