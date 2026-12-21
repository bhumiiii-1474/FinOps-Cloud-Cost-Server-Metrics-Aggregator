import { useCallback, useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import api from "../service/api";
import "./Reports.css";

function Reports() {
  const [reports, setReports] = useState([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  const loadReports = useCallback(async () => {
    try {
      const res = await api.get("/reports");
      setReports(res.data);
    } catch (err) {
      console.log(err);
    }
  }, []);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  const generate = async () => {
    try {
      setBusy(true);
      setMessage("");
      await api.post("/reports/generate");
      setMessage("Report generated successfully");
      loadReports();
    } catch (err) {
      console.log(err);
      setMessage(err.response?.data?.message || "Failed to generate report");
    } finally {
      setBusy(false);
    }
  };

  // Downloads go through the authenticated API (files are not public)
  const download = async (report) => {
    try {
      const res = await api.get(`/reports/${report.id}/download`, { responseType: "blob" });
      const url = URL.createObjectURL(res.data);
      const link = document.createElement("a");
      link.href = url;
      link.download = report.file_name;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.log(err);
      setMessage("Could not download this report - try generating a new one");
    }
  };

  return (
    <div className="reports-page">
      <Sidebar />

      <div className="reports-content">
        <Navbar />

        <h2>Generated Reports</h2>

        <button className="download-btn" onClick={generate} disabled={busy}>
          {busy ? "Generating..." : "Generate Report"}
        </button>

        {message && <p className="report-message">{message}</p>}

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Report Name</th>
                <th>Generated Date</th>
                <th>Status</th>
                <th>Download</th>
              </tr>
            </thead>

            <tbody>
              {reports.length === 0 && (
                <tr>
                  <td colSpan="5" className="empty-note">No reports yet - click &quot;Generate Report&quot;</td>
                </tr>
              )}

              {reports.map((report) => (
                <tr key={report.id}>
                  <td>{report.id}</td>
                  <td>{report.name}</td>
                  <td>{report.date}</td>
                  <td>
                    <span className={report.status === "Available" ? "available" : "processing"}>{report.status}</span>
                  </td>
                  <td>
                    <button className="download-btn" onClick={() => download(report)}>
                      Download PDF
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default Reports;
