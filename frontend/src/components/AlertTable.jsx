import "./AlertTable.css";
import { formatDateTime } from "../utils/format";

const severityClass = (severity) => (severity || "low").toLowerCase();

function AlertTable({ alerts = [] }) {
  return (
    <div className="alert-container">
      <h3>Recent Alerts</h3>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Server</th>
              <th>Type</th>
              <th>Message</th>
              <th>Severity</th>
              <th>Status</th>
              <th>Raised</th>
            </tr>
          </thead>

          <tbody>
            {alerts.length === 0 && (
              <tr>
                <td colSpan="6" className="empty-note">No alerts - everything looks healthy</td>
              </tr>
            )}

            {alerts.map((alert) => (
              <tr key={alert.id} className={alert.status === "Resolved" ? "alert-resolved" : ""}>
                <td>{alert.server_name || "-"}</td>
                <td>{alert.alert_type}</td>
                <td>{alert.message}</td>
                <td>
                  <span className={`sev ${severityClass(alert.severity)}`}>{alert.severity}</span>
                </td>
                <td>{alert.status}</td>
                <td>{formatDateTime(alert.created_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default AlertTable;
