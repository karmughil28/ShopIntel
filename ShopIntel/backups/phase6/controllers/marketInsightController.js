import getMarketInsights from "../services/mining/marketInsightService.js";

export const getMarketInsightsController = async (req, res, next) => {
  try {
    const { location = "Coimbatore", budget = 50000 } = req.query;

    const parsedBudget = Number(budget);

    if (!Number.isFinite(parsedBudget) || parsedBudget < 0) {
      return res.status(400).json({
        success: false,
        message: "Budget must be a valid positive number",
      });
    }

    const opportunities = await getMarketInsights({
      location: location.trim(),
      budget: parsedBudget,
    });

    return res.status(200).json({
      success: true,
      message: "Market insights fetched successfully",
      count: opportunities.length,
      opportunities,
    });
  } catch (error) {
    next(error);
  }
};