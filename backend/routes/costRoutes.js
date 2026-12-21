const express = require("express");
const router = express.Router();
const { getCostChart, getServices, getDaily } = require("../controllers/costController");

router.get("/chart", getCostChart);
router.get("/services", getServices);
router.get("/daily", getDaily);

module.exports = router;
