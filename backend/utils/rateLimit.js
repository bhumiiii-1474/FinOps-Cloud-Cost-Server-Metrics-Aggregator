/** Tiny in-memory rate limiter (no extra dependency) used on login/register. */
const hits = new Map();

const rateLimit = ({ windowMs = 15 * 60 * 1000, max = 20 } = {}) => (req, res, next) => {
  const key = `${req.ip}:${req.path}`;
  const now = Date.now();
  const entry = hits.get(key);

  if (!entry || now - entry.start > windowMs) {
    hits.set(key, { start: now, count: 1 });
    return next();
  }

  entry.count += 1;
  if (entry.count > max) {
    return res.status(429).json({ message: "Too many attempts. Please try again later." });
  }
  next();
};

module.exports = rateLimit;
