const express = require("express");
const cors = require("cors");

const authMiddleware = require("./middleware/authMiddleware");

const authRoutes = require("./routes/authRoutes");
const serverRoutes = require("./routes/serverRoutes");
const costRoutes = require("./routes/costRoutes");
const reportRoutes = require("./routes/reportRoutes");
const recommendationRoutes = require("./routes/recommendationRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");

const app = express();

// Comma-separated list of allowed frontend origins
const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173,http://127.0.0.1:5173")
  .split(",")
  .map((o) => o.trim());
app.use(cors({ origin: allowedOrigins }));
app.use(express.json());

// Public
app.get("/", (req, res) => res.json({ message: "FinOps Backend Running" }));
app.get("/api/health", (req, res) => res.json({ status: "ok" }));
app.use("/api/auth", authRoutes);

// Protected: every route below requires a valid JWT
app.use("/api/servers", authMiddleware, serverRoutes);
app.use("/api/costs", authMiddleware, costRoutes);
app.use("/api/reports", authMiddleware, reportRoutes);
app.use("/api/recommendations", authMiddleware, recommendationRoutes);
app.use("/api/dashboard", authMiddleware, dashboardRoutes);

// 404 + error handlers (JSON)
app.use((req, res) => res.status(404).json({ message: "Route not found" }));
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: "Server error" });
});

module.exports = app;
