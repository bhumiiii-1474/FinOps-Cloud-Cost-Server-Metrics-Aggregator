/**
 * Single place for every threshold used by the rule-based engines.
 * Change a number here and recommendations + alerts + the UI notes follow.
 */
module.exports = {
  recommendations: {
    idleCpu: 20,            // % CPU below which a running server is "underutilized"
    idleMemory: 30,         // % memory below which a running server is "underutilized"
    shutdownAfterDays: 7,   // idle AND not used for this many days -> shut down (else downsize)
    deleteStoppedAfterDays: 30, // stopped for this many days -> delete
    highCpu: 85,            // % CPU above which an upgrade is suggested
    highMemory: 85,         // % memory above which an upgrade is suggested
    highDisk: 80,           // % disk above which storage expansion is suggested
    downsizeSavingRatio: 0.5, // downsizing one instance size roughly halves the cost
  },
  alerts: {
    cpuHigh: 80,
    cpuCritical: 90,
    memoryHigh: 80,
    memoryCritical: 90,
    diskHigh: 80,
    diskCritical: 90,
    inactiveDays: 30,
  },
};
