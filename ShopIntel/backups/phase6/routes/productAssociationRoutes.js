import express from "express";
import {
  getProductAssociations,
} from "../controllers/productAssociationController.js";

const router = express.Router();

router.get("/", getProductAssociations);

export default router;