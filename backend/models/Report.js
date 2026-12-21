const pool = require("../config/db");
const { scopeSql, scopeParams } = require("../utils/scope");

class Report {
  static async getAll(user) {
    const result = await pool.query(
      `SELECT r.id, r.report_name AS name,
              to_char(r.generated_date, 'DD Mon YYYY') AS date,
              r.status, r.file_name
       FROM reports r WHERE ${scopeSql("r.user_id")}
       ORDER BY r.id DESC`,
      scopeParams(user)
    );
    return result.rows;
  }

  static async getById(user, id) {
    const result = await pool.query(
      `SELECT r.* FROM reports r WHERE ${scopeSql("r.user_id")} AND r.id = $3`,
      [...scopeParams(user), id]
    );
    return result.rows[0];
  }

  static async create(userId, name, fileName) {
    const result = await pool.query(
      `INSERT INTO reports (user_id, report_name, generated_date, status, file_name, file_path)
       VALUES ($1, $2, CURRENT_DATE, 'Available', $3, $4)
       RETURNING id`,
      [userId, name, fileName, `/reports/${fileName}`]
    );
    return result.rows[0].id;
  }
}

module.exports = Report;
