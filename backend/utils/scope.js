/**
 * Data scoping: Admin users see every record, normal users only their own.
 * Usage:  pool.query(`... WHERE ${scopeSql("s.user_id")}`, scopeParams(req.user))
 * The scope always occupies $1 and $2, so put extra parameters after them.
 */
const scopeSql = (column) => `($1::boolean OR ${column} = $2)`;
const scopeParams = (user) => [user.role === "Admin", user.id];

module.exports = { scopeSql, scopeParams };
