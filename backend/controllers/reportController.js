const path = require("path");
const fs = require("fs");
const Report = require("../models/Report");

exports.getReports = async (req, res) => {
  try {
    res.json(await Report.getAll(req.user));
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to load reports" });
  }
};

// Authenticated download (reports are NOT served as public static files)
exports.downloadReport = async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ message: "Invalid report id" });

    const report = await Report.getById(req.user, id);
    if (!report) return res.status(404).json({ message: "Report not found" });

    const file = path.join(__dirname, "../reports", path.basename(report.file_name));
    if (!fs.existsSync(file)) {
      return res.status(404).json({ message: "Report file is no longer available. Generate a new one." });
    }
    res.download(file, report.file_name);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to download report" });
  }
};
