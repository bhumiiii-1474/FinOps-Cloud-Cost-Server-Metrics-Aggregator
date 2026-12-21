const express = require("express");
const router = express.Router();
const { getReports, downloadReport } = require("../controllers/reportController");
const { generateReport } = require("../controllers/reportGeneratorController");

router.get("/", getReports);
router.post("/generate", generateReport);
router.get("/:id/download", downloadReport);

module.exports = router;
