const test = require("node:test");
const assert = require("node:assert");
const { analyzeServer } = require("../services/recommendationEngine");
const { evaluateServer } = require("../services/alertEngine");

const base = { status: "Running", cpu_usage: 50, memory_usage: 50, disk_usage: 40, monthly_cost: 1000, days_unused: 0 };

test("long-stopped server -> delete, saves 100%", () => {
  const r = analyzeServer({ ...base, status: "Stopped", days_unused: 35 });
  assert.equal(r.category, "delete");
  assert.equal(r.estimated_saving, 1000);
});

test("idle and unused for a week -> shutdown, saves 100%", () => {
  const r = analyzeServer({ ...base, cpu_usage: 8, memory_usage: 18, days_unused: 12 });
  assert.equal(r.category, "shutdown");
  assert.equal(r.estimated_saving, 1000);
});

test("idle but recently used -> downsize, saves 50%", () => {
  const r = analyzeServer({ ...base, cpu_usage: 14, memory_usage: 25, days_unused: 1 });
  assert.equal(r.category, "downsize");
  assert.equal(r.estimated_saving, 500);
});

test("overloaded -> upgrade, no saving", () => {
  const r = analyzeServer({ ...base, cpu_usage: 90 });
  assert.equal(r.category, "upgrade");
  assert.equal(r.estimated_saving, 0);
});

test("healthy server -> no action", () => {
  assert.equal(analyzeServer(base).category, "healthy");
});

test("alert rules: severity levels and inactivity", () => {
  assert.equal(evaluateServer({ ...base, cpu_usage: 91 }).CPU.severity, "Critical");
  assert.equal(evaluateServer({ ...base, cpu_usage: 81 }).CPU.severity, "High");
  assert.equal(evaluateServer({ ...base, disk_usage: 85 }).Disk.severity, "High");
  assert.ok(evaluateServer({ ...base, status: "Stopped", days_unused: 40 }).Inactive);
  assert.deepEqual(evaluateServer(base), {});
});
