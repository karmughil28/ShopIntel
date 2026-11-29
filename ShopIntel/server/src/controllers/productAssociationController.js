import getAssociationAnalysis from "../services/mining/associationService.js";

export const getProductAssociations = async (req, res, next) => {
  try {
    const filters = {
      location: req.query.location || "All",
      minSupport: Number(req.query.minSupport) || 0.01,
      minConfidence: Number(req.query.minConfidence) || 0.1,
      limit: Number(req.query.limit) || 50,
    };

    const result = await getAssociationAnalysis(filters);

    res.status(200).json({
      success: true,
      message: "Product association analysis completed",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};