const pool = require("../config/db");
const { scopeSql, scopeParams } = require("../utils/scope");

class Cost {
  /** Monthly cost grouped by service (for the bar chart). */
  static async getChart(user) {
    const result = await pool.query(
      `SELECT c.service_name AS name, SUM(c.monthly_cost)::float8 AS monthly_cost
       FROM cloud_costs c WHERE ${scopeSql("c.user_id")}
       GROUP BY c.service_name ORDER BY monthly_cost DESC`,
      scopeParams(user)
    );
    return result.rows;
  }

  /** Full service list with budget comparison. */
  static async getServices(user) {
    const result = await pool.query(
      `SELECT c.id, c.provider, c.service_name,
              c.monthly_cost::float8   AS monthly_cost,
              c.estimated_cost::float8 AS estimated_cost,
              c.budget::float8         AS budget,
              c.usage
       FROM cloud_costs c WHERE ${scopeSql("c.user_id")}
       ORDER BY c.monthly_cost DESC`,
      scopeParams(user)
    );
    return result.rows.map((r) => ({
      ...r,
      budget_status:
        r.budget > 0 && r.estimated_cost > r.budget
          ? "Over Budget"
          : r.budget > 0 && r.estimated_cost >= r.budget * 0.9
          ? "Near Limit"
          : "Within Budget",
    }));
  }

  /** Total spend per day for the last 14 days (for the trend line). */
  static async getDaily(user) {
    const result = await pool.query(
      `SELECT to_char(d.cost_date, 'DD Mon') AS name, SUM(d.cost)::float8 AS cost
       FROM daily_costs d
       WHERE ${scopeSql("d.user_id")} AND d.cost_date > CURRENT_DATE - 14
       GROUP BY d.cost_date ORDER BY d.cost_date`,
      scopeParams(user)
    );
    return result.rows;
  }

  static async getTotals(user) {
    const result = await pool.query(
      `SELECT COALESCE(SUM(monthly_cost),0)::float8   AS cloud_cost,
              COALESCE(SUM(estimated_cost),0)::float8 AS estimated_cost,
              COALESCE(SUM(budget),0)::float8         AS budget
       FROM cloud_costs c WHERE ${scopeSql("c.user_id")}`,
      scopeParams(user)
    );
    return result.rows[0];
  }
}

module.exports = Cost;
