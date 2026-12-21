const Cost = require("../models/Cost");

const wrap = (fn, message) => async (req, res) => {
  try {
    res.json(await fn(req.user));
  } catch (error) {
    console.error(error);
    res.status(500).json({ message });
  }
};

exports.getCostChart = wrap((u) => Cost.getChart(u), "Failed to load cost chart");
exports.getServices = wrap((u) => Cost.getServices(u), "Failed to load services");
exports.getDaily = wrap((u) => Cost.getDaily(u), "Failed to load daily costs");
