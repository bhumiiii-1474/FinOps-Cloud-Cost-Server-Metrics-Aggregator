const jwt = require("jsonwebtoken");

/**
 * Verifies the JWT from "Authorization: Bearer <token>" and puts
 * { id, name, email, role } on req.user. Applied to every /api route except /api/auth.
 */
const authMiddleware = (req, res, next) => {
  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" ");

  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ message: "Access denied. No token provided" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = {
      id: decoded.id,
      name: decoded.name,
      email: decoded.email,
      role: decoded.role,
    };
    next();
  } catch (error) {
    const message = error.name === "TokenExpiredError" ? "Session expired" : "Invalid Token";
    return res.status(401).json({ message });
  }
};

module.exports = authMiddleware;
