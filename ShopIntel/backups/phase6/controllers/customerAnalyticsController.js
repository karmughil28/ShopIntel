import getRFMAnalysis from "../services/mining/rfmService.js";

export const getRFMAnalytics = async (req, res, next) => {
  try {
    const filters = {
      location: req.query.location || "All",
      startDate: req.query.startDate || null,
      endDate: req.query.endDate || null,
    };

    const result = await getRFMAnalysis(filters);

    res.status(200).json({
      success: true,
      message: "RFM analysis completed successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};