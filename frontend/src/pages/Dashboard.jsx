import { useCallback, useEffect, useState } from "react";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import SummaryCard from "../components/SummaryCard";
import MetricChart from "../components/MetricChart";
import AlertTable from "../components/AlertTable";

import {
  MdCloud,
  MdStorage,
  MdPlayCircle,
  MdNotificationsActive,
  MdSpeed,
  MdMemory,
  MdSavings,
  MdAccountBalanceWallet,
} from "react-icons/md";

import api from "../service/api";
import { inr } from "../utils/format";

import "./Dashboards.css";

const REFRESH_MS = 30000; // live-ish monitoring: reload every 30 seconds

function Dashboard() {
  const [summary, setSummary] = useState({});
  const [costChart, setCostChart] = useState([]);
  const [dailyCost, setDailyCost] = useState([]);
  const [usage, setUsage] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async () => {
    try {
      const [summaryRes, costRes, dailyRes, usageRes, alertRes] = await Promise.all([
        api.get("/dashboard/summary"),
        api.get("/costs/chart"),
        api.get("/costs/daily"),
        api.get("/servers/cpu"),
        api.get("/servers/alerts"),
      ]);

      setSummary(summaryRes.data);
      setCostChart(costRes.data);
      setDailyCost(dailyRes.data);
      setUsage(usageRes.data);
      setAlerts(alertRes.data);
      setError("");
    } catch (err) {
      console.log(err);
      setError("Could not load dashboard data. Is the backend running?");
    }
  }, []);

  useEffect(() => {
    loadDashboard();
    const timer = setInterval(loadDashboard, REFRESH_MS);
    return () => clearInterval(timer);
  }, [loadDashboard]);

  return (
    <div className="dashboard">
      <Sidebar />

      <div className="dashboard-main">
        <Navbar />

        {error && <p className="error-banner">{error}</p>}

        <div className="cards">
          <SummaryCard title="Cloud Spend (Month)" value={inr(summary.total_cost)} icon={<MdCloud />} color="#2563eb" />
          <SummaryCard title="Server Cost" value={inr(summary.server_cost)} icon={<MdStorage />} color="#0891b2" />
          <SummaryCard
            title="Running Servers"
            value={`${summary.running_servers || 0} / ${summary.total_servers || 0}`}
            icon={<MdPlayCircle />}
            color="#16a34a"
          />
          <SummaryCard title="Open Alerts" value={summary.open_alerts || 0} icon={<MdNotificationsActive />} color="#dc2626" />
          <SummaryCard title="Average CPU" value={`${summary.avg_cpu || 0}%`} icon={<MdSpeed />} color="#9333ea" />
          <SummaryCard title="Average Memory" value={`${summary.avg_memory || 0}%`} icon={<MdMemory />} color="#d97706" />
          <SummaryCard title="Potential Savings / mo" value={inr(summary.potential_saving)} icon={<MdSavings />} color="#16a34a" />
          <SummaryCard
            title="Budget Used"
            value={`${summary.budget_used_percent || 0}%`}
            icon={<MdAccountBalanceWallet />}
            color="#0f766e"
          />
        </div>

        <div className="chart-grid">
          <MetricChart title="Monthly Cost by Service" data={costChart} dataKey="monthly_cost" type="bar" prefix="₹ " />
          <MetricChart title="Daily Spend (last 14 days)" data={dailyCost} dataKey="cost" prefix="₹ " strokeColor="#16a34a" />
        </div>

        <MetricChart
          title="CPU & Memory by Server"
          data={usage}
          type="bar"
          suffix="%"
          series={[
            { key: "cpu_usage", label: "CPU", color: "#2563eb" },
            { key: "memory_usage", label: "Memory", color: "#f59e0b" },
          ]}
        />

        <AlertTable alerts={alerts} />
      </div>
    </div>
  );
}

export default Dashboard;
