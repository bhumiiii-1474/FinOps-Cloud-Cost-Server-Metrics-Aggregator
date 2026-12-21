const pool = require("../config/db");
const Server = require("./Server");
const { analyzeServer, summarize } = require("../services/recommendationEngine");
const rules = require("../config/rules");

class Recommendation {
  /** Runs the rule engine on every server in scope and returns the items + summary. */
  static async analyze(user) {
    const servers = await Server.getAll(user);

    const items = servers
      .map((s) => ({
        id: s.id,
        user_id: s.user_id,
        server_name: s.server_name,
        provider: s.provider,
        status: s.status,
        cpu_usage: s.cpu_usage,
        memory_usage: s.memory_usage,
        disk_usage: s.disk_usage,
        monthly_cost: s.monthly_cost,
        days_unused: s.days_unused,
        ...analyzeServer(s),
      }))
      .sort((a, b) => b.estimated_saving - a.estimated_saving);

    return { items, summary: summarize(items), rules: rules.recommendations };
  }

  /** Saves actionable recommendations into the recommendations table (keeps approved ones). */
  static async persist(items) {
    const actionable = items.filter((i) => i.category !== "healthy");
    const ids = items.map((i) => i.id);
    if (ids.length === 0) return;

    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      await client.query(
        `DELETE FROM recommendations WHERE status = 'Pending' AND server_id = ANY($1::int[])`,
        [ids]
      );
      for (const i of actionable) {
        await client.query(
          `INSERT INTO recommendations (user_id, server_id, recommendation, estimated_saving, status)
           SELECT $1, $2, $3, $4, 'Pending'
           WHERE NOT EXISTS (
             SELECT 1 FROM recommendations
             WHERE server_id = $2 AND recommendation = $3 AND status <> 'Pending'
           )`,
          [i.user_id, i.id, i.recommendation, i.estimated_saving]
        );
      }
      await client.query("COMMIT");
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  }
}

module.exports = Recommendation;
