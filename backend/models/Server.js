const pool = require("../config/db");
const { scopeSql, scopeParams } = require("../utils/scope");

const COLUMNS = `
  s.id, s.user_id, s.server_name, s.provider, s.region, s.instance_type,
  s.cpu_usage::float8     AS cpu_usage,
  s.memory_usage::float8  AS memory_usage,
  s.disk_usage::float8    AS disk_usage,
  s.status,
  s.monthly_cost::float8  AS monthly_cost,
  s.last_used,
  FLOOR(EXTRACT(EPOCH FROM (NOW() - COALESCE(s.last_used, s.created_at))) / 86400)::int AS days_unused
`;

class Server {
  static async getAll(user) {
    const result = await pool.query(
      `SELECT ${COLUMNS} FROM servers s WHERE ${scopeSql("s.user_id")} ORDER BY s.id`,
      scopeParams(user)
    );
    return result.rows;
  }

  static async getUsage(user) {
    const result = await pool.query(
      `SELECT s.server_name AS name,
              s.cpu_usage::float8 AS cpu_usage,
              s.memory_usage::float8 AS memory_usage,
              s.disk_usage::float8 AS disk_usage
       FROM servers s WHERE ${scopeSql("s.user_id")} ORDER BY s.id`,
      scopeParams(user)
    );
    return result.rows;
  }

  static async getHistory(user, serverId) {
    const result = await pool.query(
      `SELECT to_char(h.recorded_at, 'DD Mon') AS name,
              h.cpu_usage::float8 AS cpu_usage,
              h.memory_usage::float8 AS memory_usage,
              h.disk_usage::float8 AS disk_usage
       FROM server_history h
       JOIN servers s ON s.id = h.server_id
       WHERE ${scopeSql("s.user_id")} AND h.server_id = $3
       ORDER BY h.recorded_at`,
      [...scopeParams(user), serverId]
    );
    return result.rows;
  }

  static async create(user, d) {
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      const inserted = await client.query(
        `INSERT INTO servers
           (user_id, server_name, provider, region, instance_type,
            cpu_usage, memory_usage, disk_usage, status, monthly_cost, last_used)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10, CASE WHEN $9::varchar = 'Running' THEN NOW() ELSE NULL END)
         RETURNING id`,
        [user.id, d.server_name, d.provider, d.region, d.instance_type,
         d.cpu_usage, d.memory_usage, d.disk_usage, d.status, d.monthly_cost]
      );
      await client.query(
        `INSERT INTO server_history (user_id, server_id, cpu_usage, memory_usage, disk_usage)
         VALUES ($1,$2,$3,$4,$5)`,
        [user.id, inserted.rows[0].id, d.cpu_usage, d.memory_usage, d.disk_usage]
      );
      await client.query("COMMIT");
      return inserted.rows[0].id;
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  }
}

module.exports = Server;
