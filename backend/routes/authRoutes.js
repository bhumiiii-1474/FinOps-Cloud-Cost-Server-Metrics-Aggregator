const express = require("express");
const router = express.Router();
const { login, register } = require("../controllers/authController");
const rateLimit = require("../utils/rateLimit");

router.post("/register", rateLimit({ max: 20 }), register);
router.post("/login", rateLimit({ max: 20 }), login);

module.exports = router;
