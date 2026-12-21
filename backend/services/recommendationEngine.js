const { recommendations: R } = require("../config/rules");

/**
 * Rule-based recommendation engine (pure function, no DB access).
 * Input : a server row  { status, cpu_usage, memory_usage, disk_usage, monthly_cost, days_unused }
 * Output: { category, recommendation, action, reason, priority, estimated_saving }
 *
 * Saving assumptions (documented, adjustable in config/rules.js):
 *   delete / shutdown -> 100% of the monthly cost is saved
 *   downsize          -> downsizeSavingRatio (50%) of the monthly cost is saved
 *   upgrade / storage -> 0 (these protect performance, they do not cut spend)
 */
const analyzeServer = (server) => {
  const cpu = Number(server.cpu_usage) || 0;
  const mem = Number(server.memory_usage) || 0;
  const disk = Number(server.disk_usage) || 0;
  const cost = Number(server.monthly_cost) || 0;
  const unused = Number(server.days_unused) || 0;
  const running = server.status === "Running";

  // 1. Stopped for a long time but still billing
  if (!running && unused >= R.deleteStoppedAfterDays) {
    return {
      category: "delete",
      recommendation: "Delete Idle Server",
      reason: `Stopped and unused for ${unused} days but still costing money`,
      action: "Take a snapshot if needed, then terminate the instance and release its disks and IPs.",
      priority: "High",
      estimated_saving: cost,
    };
  }

  if (running) {
    // 2. Underutilized
    if (cpu < R.idleCpu && mem < R.idleMemory) {
      if (unused >= R.shutdownAfterDays) {
        return {
          category: "shutdown",
          recommendation: "Shutdown Server",
          reason: `CPU ${cpu}% and memory ${mem}% with no use for ${unused} days`,
          action: "Confirm with the owner, then stop or terminate the server.",
          priority: "High",
          estimated_saving: cost,
        };
      }
      return {
        category: "downsize",
        recommendation: "Downsize Instance",
        reason: `CPU ${cpu}% and memory ${mem}% are far below capacity`,
        action: "Move to the next smaller instance type (or a burstable type) and re-check usage.",
        priority: "Medium",
        estimated_saving: Math.round(cost * R.downsizeSavingRatio * 100) / 100,
      };
    }

    // 3. Overloaded
    if (cpu > R.highCpu || mem > R.highMemory) {
      return {
        category: "upgrade",
        recommendation: "High Usage - Upgrade",
        reason: `${cpu > R.highCpu ? `CPU ${cpu}%` : `Memory ${mem}%`} is above the safe limit`,
        action: "Move to a larger instance type or enable auto-scaling to avoid slowdowns.",
        priority: "High",
        estimated_saving: 0,
      };
    }
  }

  // 4. Storage nearly full
  if (disk > R.highDisk) {
    return {
      category: "storage",
      recommendation: "Expand Storage",
      reason: `Disk usage is ${disk}%`,
      action: "Clean up old logs/snapshots or expand the volume before it fills up.",
      priority: "Medium",
      estimated_saving: 0,
    };
  }

  return {
    category: "healthy",
    recommendation: "Running Normally",
    reason: "Utilization is within healthy limits",
    action: "No action needed.",
    priority: "Low",
    estimated_saving: 0,
  };
};

const summarize = (items) => {
  const total = items.reduce((sum, i) => sum + i.estimated_saving, 0);
  const count = (...cats) => items.filter((i) => cats.includes(i.category)).length;
  return {
    total_servers: items.length,
    total_monthly_saving: Math.round(total * 100) / 100,
    total_annual_saving: Math.round(total * 12 * 100) / 100,
    idle_servers: count("delete", "shutdown", "downsize"),
    upgrade_servers: count("upgrade", "storage"),
    healthy_servers: count("healthy"),
  };
};

module.exports = { analyzeServer, summarize };
