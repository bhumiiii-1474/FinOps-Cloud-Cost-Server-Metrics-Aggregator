const express = require("express");
const router = express.Router();
const { getServers, getUsage, getAlerts, getHistory, createServer } = require("../controllers/serverController");

router.get("/", getServers);
router.post("/", createServer);
router.get("/cpu", getUsage);          // CPU / memory / disk chart data
router.get("/alerts", getAlerts);      // threshold alerts
router.get("/:id/history", getHistory); // usage trend for one server

module.exports = router;
