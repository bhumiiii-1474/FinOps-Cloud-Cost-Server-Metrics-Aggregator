const { alerts: A } = require("../config/rules");

/**
 * Threshold-based alert rules (pure function).
 * Returns a map  alert_type -> { severity, message }  for one server.
 */
const evaluateServer = (server) => {
  const out = {};
  const cpu = Number(server.cpu_usage) || 0;
  const mem = Number(server.memory_usage) || 0;
  const disk = Number(server.disk_usage) || 0;
  const unused = Number(server.days_unused) || 0;

  if (server.status === "Running") {
    if (cpu >= A.cpuHigh) {
      const level = cpu >= A.cpuCritical ? A.cpuCritical : A.cpuHigh;
      out.CPU = {
        severity: cpu >= A.cpuCritical ? "Critical" : "High",
        message: `CPU usage above ${level}% (currently ${cpu}%)`,
      };
    }
    if (mem >= A.memoryHigh) {
      const level = mem >= A.memoryCritical ? A.memoryCritical : A.memoryHigh;
      out.Memory = {
        severity: mem >= A.memoryCritical ? "Critical" : "High",
        message: `Memory usage above ${level}% (currently ${mem}%)`,
      };
    }
  }

  if (disk >= A.diskHigh) {
    const level = disk >= A.diskCritical ? A.diskCritical : A.diskHigh;
    out.Disk = {
      severity: disk >= A.diskCritical ? "Critical" : "High",
      message: `Disk usage above ${level}% (currently ${disk}%)`,
    };
  }

  if (unused >= A.inactiveDays) {
    out.Inactive = { severity: "Medium", message: `Server unused for ${unused} days` };
  }

  return out;
};

module.exports = { evaluateServer };
