import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import SummaryCard from "../components/SummaryCard";
import MetricChart from "../components/MetricChart";
import api from "../service/api";
import { inr } from "../utils/format";

import { MdSavings, MdWarning, MdCloud, MdCheckCircle, MdTrendingUp, MdStorage } from "react-icons/md";

import "./Recommendations.css";

// recommendation category (from the rule engine) -> badge colour class
const badgeClass = {
  delete: "shutdown",
  shutdown: "shutdown",
  downsize: "downsize",
  upgrade: "upgrade",
  storage: "upgrade",
  healthy: "healthy",
};

function Recommendations() {
  const [items, setItems] = useState([]);
  const [summary, setSummary] = useState({});
  const [rules, setRules] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get("/recommendations");
        setItems(res.data.recommendations);
        setSummary(res.data.summary);
        setRules(res.data.rules);
      } catch (err) {
        console.log(err);
        setError("Could not load recommendations");
      }
    };
    load();
  }, []);

  const chartData = items.map((i) => ({
    name: i.server_name,
    cost: i.monthly_cost,
    saving: i.estimated_saving,
  }));

  return (
    <div className="recommendation-page">
      <Sidebar />

      <div className="recommendation-content">
        <Navbar />

        <div className="recommendation-header">
          <h1>Cloud Optimization Recommendations</h1>
          <p>
            Rule-based analysis of CPU, memory, disk, status and idle time for every server,
            with the estimated monthly saving for each fix.
          </p>
        </div>

        {error && <p className="error-banner">{error}</p>}

        <div className="recommendation-cards">
          <SummaryCard title="Potential Monthly Saving" value={inr(summary.total_monthly_saving)} icon={<MdSavings />} color="#16a34a" />
          <SummaryCard title="Underutilized / Idle" value={summary.idle_servers || 0} icon={<MdCloud />} color="#2563eb" />
          <SummaryCard title="Needs Attention" value={summary.upgrade_servers || 0} icon={<MdWarning />} color="#dc2626" />
          <SummaryCard title="Healthy Servers" value={summary.healthy_servers || 0} icon={<MdCheckCircle />} color="#9333ea" />
        </div>

        <div className="chart-section">
          <MetricChart
            title="Monthly Cost vs Potential Saving per Server"
            data={chartData}
            type="bar"
            prefix="₹ "
            series={[
              { key: "cost", label: "Monthly cost", color: "#2563eb" },
              { key: "saving", label: "Potential saving", color: "#16a34a" },
            ]}
          />
        </div>

        <div className="recommendation-summary">
          <div className="summary-box green">
            <MdTrendingUp size={35} />
            <div>
              <h3>Yearly Saving if all applied</h3>
              <h2>{inr(summary.total_annual_saving)}</h2>
            </div>
          </div>

          <div className="summary-box blue">
            <MdStorage size={35} />
            <div>
              <h3>Total Servers Analysed</h3>
              <h2>{summary.total_servers || 0}</h2>
            </div>
          </div>
        </div>

        <div className="recommendation-table">
          <table>
            <thead>
              <tr>
                <th>Server Name</th>
                <th>CPU</th>
                <th>Memory</th>
                <th>Disk</th>
                <th>Monthly Cost</th>
                <th>Recommendation</th>
                <th>Optimization Step</th>
                <th>Estimated Saving</th>
              </tr>
            </thead>

            <tbody>
              {items.length === 0 && (
                <tr>
                  <td colSpan="8" className="empty-note">No servers to analyse yet</td>
                </tr>
              )}

              {items.map((server) => (
                <tr key={server.id}>
                  <td>{server.server_name}</td>
                  <td>{server.cpu_usage}%</td>
                  <td>{server.memory_usage}%</td>
                  <td>{server.disk_usage}%</td>
                  <td>{inr(server.monthly_cost)}</td>
                  <td>
                    <span className={badgeClass[server.category]}>{server.recommendation}</span>
                    <div className="reason-text">{server.reason}</div>
                  </td>
                  <td className="action-text">{server.action}</td>
                  <td>{inr(server.estimated_saving)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {rules && (
          <div className="recommendation-notes">
            <h2>How recommendations are decided</h2>

            <ul>
              <li>
                <b>Delete idle server</b> - stopped for {rules.deleteStoppedAfterDays}+ days but still billing (saves 100%).
              </li>
              <li>
                <b>Shutdown</b> - CPU below {rules.idleCpu}% and memory below {rules.idleMemory}% and not used for{" "}
                {rules.shutdownAfterDays}+ days (saves 100%).
              </li>
              <li>
                <b>Downsize</b> - same low usage but used recently: move to a smaller instance (saves about{" "}
                {Math.round(rules.downsizeSavingRatio * 100)}%).
              </li>
              <li>
                <b>Upgrade</b> - CPU or memory above {rules.highCpu}%: use a bigger instance or auto-scaling to avoid
                slowdowns (no saving, protects performance).
              </li>
              <li>
                <b>Expand storage</b> - disk above {rules.highDisk}%: clean up or grow the volume.
              </li>
              <li>
                Savings are estimates based on each server&apos;s monthly cost; thresholds live in{" "}
                <code>backend/config/rules.js</code>.
              </li>
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

export default Recommendations;
