const Server = require("../models/Server");
const Alert = require("../models/Alert");

exports.getServers = async (req, res) => {
  try {
    res.json(await Server.getAll(req.user));
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to load servers" });
  }
};

// CPU / memory / disk per server (chart data)
exports.getUsage = async (req, res) => {
  try {
    res.json(await Server.getUsage(req.user));
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to load usage" });
  }
};

exports.getHistory = async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ message: "Invalid server id" });
    res.json(await Server.getHistory(req.user, id));
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to load history" });
  }
};

// Alerts are re-evaluated against the rules every time they are requested
exports.getAlerts = async (req, res) => {
  try {
    await Alert.sync(req.user);
    res.json(await Alert.getAll(req.user));
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to load alerts" });
  }
};

const pct = (v) => {
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 && n <= 100 ? n : null;
};

exports.createServer = async (req, res) => {
  try {
    const b = req.body;
    const data = {
      server_name: String(b.server_name || "").trim(),
      provider: String(b.provider || "").trim() || null,
      region: String(b.region || "").trim() || null,
      instance_type: String(b.instance_type || "").trim() || null,
      cpu_usage: pct(b.cpu_usage),
      memory_usage: pct(b.memory_usage),
      disk_usage: pct(b.disk_usage),
      status: b.status === "Stopped" ? "Stopped" : "Running",
      monthly_cost: Number(b.monthly_cost),
    };

    if (!data.server_name) return res.status(400).json({ message: "Server name is required" });
    if ([data.cpu_usage, data.memory_usage, data.disk_usage].includes(null)) {
      return res.status(400).json({ message: "CPU, memory and disk must be between 0 and 100" });
    }
    if (!Number.isFinite(data.monthly_cost) || data.monthly_cost < 0) {
      return res.status(400).json({ message: "Monthly cost must be a positive number" });
    }

    const id = await Server.create(req.user, data);
    await Alert.sync(req.user);
    res.status(201).json({ id, message: "Server added" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to add server" });
  }
};
