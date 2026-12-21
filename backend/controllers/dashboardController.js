const pool = require("../config/db");
const Server = require("../models/Server");
const Cost = require("../models/Cost");
const Alert = require("../models/Alert");
const { analyzeServer, summarize } = require("../services/recommendationEngine");
const { scopeSql, scopeParams } = require("../utils/scope");

const round1 = (n) => Math.round((Number(n) || 0) * 10) / 10;

exports.getSummary = async (req, res) => {
  try {
    const stats = await pool.query(
      `SELECT COUNT(*)::int AS total_servers,
              COUNT(*) FILTER (WHERE status = 'Running')::int AS running_servers,
              COALESCE(SUM(monthly_cost), 0)::float8 AS server_cost,
              COALESCE(AVG(cpu_usage)    FILTER (WHERE status = 'Running'), 0)::float8 AS avg_cpu,
              COALESCE(AVG(memory_usage) FILTER (WHERE status = 'Running'), 0)::float8 AS avg_memory
       FROM servers s WHERE ${scopeSql("s.user_id")}`,
      scopeParams(req.user)
    );
    const s = stats.rows[0];

    const [totals, openAlerts, servers] = await Promise.all([
      Cost.getTotals(req.user),
      Alert.countOpen(req.user),
      Server.getAll(req.user),
    ]);

    const savings = summarize(servers.map((srv) => analyzeServer(srv)));
    const budgetUsed = totals.budget > 0 ? (totals.cloud_cost / totals.budget) * 100 : 0;

    res.json({
      total_cost: totals.cloud_cost,          // cloud spend this month
      estimated_cost: totals.estimated_cost,  // projected month-end spend
      budget: totals.budget,
      budget_used_percent: round1(budgetUsed),
      server_cost: s.server_cost,
      total_servers: s.total_servers,
      running_servers: s.running_servers,
      avg_cpu: round1(s.avg_cpu),
      avg_memory: round1(s.avg_memory),
      open_alerts: openAlerts,
      potential_saving: savings.total_monthly_saving,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Dashboard summary failed" });
  }
};
