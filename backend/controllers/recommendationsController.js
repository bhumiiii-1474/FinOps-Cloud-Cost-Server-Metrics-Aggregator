const Recommendation = require("../models/Recommendation");

exports.getRecommendations = async (req, res) => {
  try {
    const result = await Recommendation.analyze(req.user);
    await Recommendation.persist(result.items); // keep the recommendations table in sync
    res.json({
      summary: result.summary,
      rules: result.rules,
      recommendations: result.items,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to generate recommendations" });
  }
};
