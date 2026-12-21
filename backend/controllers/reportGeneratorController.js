const PDFDocument = require("pdfkit");
const fs = require("fs");
const path = require("path");

const Server = require("../models/Server");
const Cost = require("../models/Cost");
const Alert = require("../models/Alert");
const Report = require("../models/Report");
const { analyzeServer, summarize } = require("../services/recommendationEngine");

// PDFKit's built-in fonts do not contain the rupee glyph, so the PDF uses "Rs."
const money = (n) => `Rs. ${Number(n || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;

const LEFT = 40;
const BOTTOM = 770;

function heading(doc, text) {
  if (doc.y > BOTTOM - 60) doc.addPage();
  doc.moveDown(0.8).fontSize(14).fillColor("#1e293b").font("Helvetica-Bold").text(text, LEFT);
  doc.moveDown(0.4);
}

function table(doc, columns, rows) {
  const totalWidth = columns.reduce((s, c) => s + c.width, 0);
  const rowHeight = 18;

  const drawRow = (cells, header) => {
    if (doc.y > BOTTOM - rowHeight) doc.addPage();
    const y = doc.y;
    if (header) doc.rect(LEFT, y, totalWidth, rowHeight).fill("#2563eb");
    let x = LEFT;
    cells.forEach((cell, i) => {
      doc
        .font(header ? "Helvetica-Bold" : "Helvetica")
        .fontSize(8.5)
        .fillColor(header ? "#ffffff" : "#111827")
        .text(String(cell), x + 4, y + 5, { width: columns[i].width - 8, height: rowHeight - 6, ellipsis: true, lineBreak: false });
      x += columns[i].width;
    });
    if (!header) {
      doc.moveTo(LEFT, y + rowHeight).lineTo(LEFT + totalWidth, y + rowHeight).strokeColor("#e5e7eb").stroke();
    }
    doc.x = LEFT;
    doc.y = y + rowHeight;
  };

  drawRow(columns.map((c) => c.label), true);
  if (rows.length === 0) {
    doc.font("Helvetica-Oblique").fontSize(9).fillColor("#6b7280").text("No data", LEFT + 4, doc.y + 4);
    return;
  }
  rows.forEach((r) => drawRow(r, false));
}

exports.generateReport = async (req, res) => {
  try {
    const [servers, services, alerts] = await Promise.all([
      Server.getAll(req.user),
      Cost.getServices(req.user),
      Alert.getAll(req.user, 100),
    ]);
    await Alert.sync(req.user);

    const recs = servers
      .map((s) => ({ ...s, ...analyzeServer(s) }))
      .sort((a, b) => b.estimated_saving - a.estimated_saving);
    const summary = summarize(recs);
    const cloudTotal = services.reduce((s, c) => s + c.monthly_cost, 0);
    const running = servers.filter((s) => s.status === "Running");
    const avg = (key) =>
      running.length ? running.reduce((s, x) => s + x[key], 0) / running.length : 0;

    const folder = path.join(__dirname, "../reports");
    fs.mkdirSync(folder, { recursive: true });

    const fileName = `FinOps_Report_${req.user.id}_${Date.now()}.pdf`;
    const filePath = path.join(folder, fileName);

    const doc = new PDFDocument({ size: "A4", margin: 40 });
    const stream = fs.createWriteStream(filePath);
    doc.pipe(stream);

    // ---- Title
    doc.font("Helvetica-Bold").fontSize(22).fillColor("#2563eb").text("FinOps Cloud Cost Report", LEFT);
    doc
      .font("Helvetica")
      .fontSize(10)
      .fillColor("#6b7280")
      .text(`Generated for ${req.user.name || req.user.email} on ${new Date().toLocaleString("en-IN")}`);

    // ---- Executive summary
    heading(doc, "Summary");
    doc.font("Helvetica").fontSize(10).fillColor("#111827");
    [
      `Cloud spend this month: ${money(cloudTotal)}`,
      `Servers: ${servers.length} total, ${running.length} running`,
      `Average CPU: ${avg("cpu_usage").toFixed(1)}%    Average memory: ${avg("memory_usage").toFixed(1)}%`,
      `Open alerts: ${alerts.filter((a) => a.status === "Open").length}`,
      `Potential monthly saving: ${money(summary.total_monthly_saving)}  (about ${money(summary.total_annual_saving)} per year)`,
    ].forEach((line) => doc.text(line, LEFT));

    // ---- Recommendations
    heading(doc, "Optimization Recommendations");
    table(
      doc,
      [
        { label: "Server", width: 95 },
        { label: "Recommendation", width: 110 },
        { label: "Why", width: 200 },
        { label: "Saving / mo", width: 110 },
      ],
      recs
        .filter((r) => r.category !== "healthy")
        .map((r) => [r.server_name, r.recommendation, r.reason, money(r.estimated_saving)])
    );

    // ---- Server metrics
    heading(doc, "Server Metrics");
    table(
      doc,
      [
        { label: "Server", width: 110 },
        { label: "Provider", width: 80 },
        { label: "CPU", width: 50 },
        { label: "Memory", width: 55 },
        { label: "Disk", width: 50 },
        { label: "Status", width: 60 },
        { label: "Cost / mo", width: 110 },
      ],
      servers.map((s) => [
        s.server_name, s.provider || "-", `${s.cpu_usage}%`, `${s.memory_usage}%`,
        `${s.disk_usage}%`, s.status, money(s.monthly_cost),
      ])
    );

    // ---- Cloud costs
    heading(doc, "Cloud Cost by Service");
    table(
      doc,
      [
        { label: "Service", width: 120 },
        { label: "Provider", width: 80 },
        { label: "Cost", width: 80 },
        { label: "Forecast", width: 80 },
        { label: "Budget", width: 80 },
        { label: "Status", width: 75 },
      ],
      services.map((c) => [
        c.service_name, c.provider || "-", money(c.monthly_cost),
        money(c.estimated_cost), money(c.budget), c.budget_status,
      ])
    );

    // ---- Alerts
    heading(doc, "Open Alerts");
    table(
      doc,
      [
        { label: "Server", width: 110 },
        { label: "Type", width: 65 },
        { label: "Message", width: 250 },
        { label: "Severity", width: 90 },
      ],
      alerts
        .filter((a) => a.status === "Open")
        .map((a) => [a.server_name || "-", a.alert_type, a.message, a.severity])
    );

    doc.end();

    await new Promise((resolve, reject) => {
      stream.on("finish", resolve);
      stream.on("error", reject);
    });

    const name = `FinOps Report - ${new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}`;
    const id = await Report.create(req.user.id, name, fileName);

    res.status(201).json({ message: "Report Generated Successfully", id });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to generate report" });
  }
};
