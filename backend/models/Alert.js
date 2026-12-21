const pool = require("../config/db");
const Server = require("./Server");
const { evaluateServer } = require("../services/alertEngine");
const { scopeSql, scopeParams } = require("../utils/scope");

class Alert {
  /**
   * Re-evaluates every server against the alert rules and keeps the alerts table in sync:
   *  - new problem            -> insert an Open alert
   *  - problem changed        -> update severity/message
   *  - problem went away      -> mark the alert Resolved
   */
  static async sync(user) {
    const servers = await Server.getAll(user);
    if (servers.length === 0) return;

    const ids = servers.map((s) => s.id);
    const client = await pool.connect();

    try {
      await client.query("BEGIN");

      const openRes = await client.query(
        `SELECT id, server_id, alert_type, severity, message
         FROM alerts WHERE status = 'Open' AND server_id = ANY($1::int[])`,
        [ids]
      );
      const open = new Map(openRes.rows.map((a) => [`${a.server_id}:${a.alert_type}`, a]));

      for (const server of servers) {
        const desired = evaluateServer(server);

        for (const [type, d] of Object.entries(desired)) {
          const existing = open.get(`${server.id}:${type}`);
          if (!existing) {
            await client.query(
              `INSERT INTO alerts (user_id, server_id, alert_type, message, severity, status)
               VALUES ($1,$2,$3,$4,$5,'Open')
               ON CONFLICT (server_id, alert_type) WHERE status = 'Open' DO NOTHING`,
              [server.user_id, server.id, type, d.message, d.severity]
            );
          } else if (existing.severity !== d.severity || existing.message !== d.message) {
            await client.query(
              `UPDATE alerts SET severity = $1, message = $2 WHERE id = $3`,
              [d.severity, d.message, existing.id]
            );
          }
          open.delete(`${server.id}:${type}`);
        }
      }

      // Whatever is left in the map is no longer a problem
      for (const stale of open.values()) {
        await client.query(`UPDATE alerts SET status = 'Resolved' WHERE id = $1`, [stale.id]);
      }

      await client.query("COMMIT");
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  }

  static async getAll(user, limit = 50) {
    const result = await pool.query(
      `SELECT a.id, s.server_name, a.alert_type, a.message, a.severity, a.status, a.created_at
       FROM alerts a
       LEFT JOIN servers s ON s.id = a.server_id
       WHERE ${scopeSql("a.user_id")}
       ORDER BY (a.status = 'Open') DESC,
                CASE a.severity WHEN 'Critical' THEN 1 WHEN 'High' THEN 2 WHEN 'Medium' THEN 3 ELSE 4 END,
                a.created_at DESC
       LIMIT $3`,
      [...scopeParams(user), limit]
    );
    return result.rows;
  }

  static async countOpen(user) {
    const result = await pool.query(
      `SELECT COUNT(*)::int AS n FROM alerts a WHERE a.status = 'Open' AND ${scopeSql("a.user_id")}`,
      scopeParams(user)
    );
    return result.rows[0].n;
  }
}

module.exports = Alert;
