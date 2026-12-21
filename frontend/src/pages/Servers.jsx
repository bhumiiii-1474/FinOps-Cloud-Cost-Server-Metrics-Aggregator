import { useCallback, useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import MetricChart from "../components/MetricChart";
import api from "../service/api";
import { inr, levelClass } from "../utils/format";
import "./Servers.css";

const EMPTY_FORM = {
  server_name: "",
  provider: "AWS",
  region: "",
  instance_type: "",
  cpu_usage: "",
  memory_usage: "",
  disk_usage: "",
  status: "Running",
  monthly_cost: "",
};

function Servers() {
  const [servers, setServers] = useState([]);
  const [selected, setSelected] = useState("");
  const [history, setHistory] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [message, setMessage] = useState("");

  const loadServers = useCallback(async () => {
    try {
      const res = await api.get("/servers");
      setServers(res.data);
      setSelected((current) => current || (res.data[0] ? String(res.data[0].id) : ""));
    } catch (err) {
      console.log(err);
    }
  }, []);

  useEffect(() => {
    loadServers();
  }, [loadServers]);

  useEffect(() => {
    if (!selected) return;
    api
      .get(`/servers/${selected}/history`)
      .then((res) => setHistory(res.data))
      .catch((err) => console.log(err));
  }, [selected]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      await api.post("/servers", form);
      setForm(EMPTY_FORM);
      setShowForm(false);
      setMessage("Server added");
      loadServers();
    } catch (err) {
      setMessage(err.response?.data?.message || "Could not add server");
    }
  };

  return (
    <div className="servers-page">
      <Sidebar />

      <div className="servers-content">
        <Navbar />

        <div className="toolbar">
          <h2>Server Metrics</h2>
          <button className="btn-primary" onClick={() => setShowForm(!showForm)}>
            {showForm ? "Cancel" : "+ Add Server"}
          </button>
        </div>

        {message && <p className="info-note">{message}</p>}

        {showForm && (
          <form className="add-form" onSubmit={handleAdd}>
            <input name="server_name" placeholder="Server name *" value={form.server_name} onChange={handleChange} required />
            <select name="provider" value={form.provider} onChange={handleChange}>
              <option>AWS</option>
              <option>Azure</option>
              <option>Google Cloud</option>
              <option>Other</option>
            </select>
            <input name="region" placeholder="Region" value={form.region} onChange={handleChange} />
            <input name="instance_type" placeholder="Instance type" value={form.instance_type} onChange={handleChange} />
            <input name="cpu_usage" type="number" min="0" max="100" step="0.01" placeholder="CPU % *" value={form.cpu_usage} onChange={handleChange} required />
            <input name="memory_usage" type="number" min="0" max="100" step="0.01" placeholder="Memory % *" value={form.memory_usage} onChange={handleChange} required />
            <input name="disk_usage" type="number" min="0" max="100" step="0.01" placeholder="Disk % *" value={form.disk_usage} onChange={handleChange} required />
            <select name="status" value={form.status} onChange={handleChange}>
              <option>Running</option>
              <option>Stopped</option>
            </select>
            <input name="monthly_cost" type="number" min="0" step="0.01" placeholder="Monthly cost (₹) *" value={form.monthly_cost} onChange={handleChange} required />
            <button type="submit" className="btn-primary">Save Server</button>
          </form>
        )}

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Server</th>
                <th>Provider</th>
                <th>Region</th>
                <th>CPU</th>
                <th>Memory</th>
                <th>Disk</th>
                <th>Status</th>
                <th>Monthly Cost</th>
              </tr>
            </thead>

            <tbody>
              {servers.length === 0 && (
                <tr>
                  <td colSpan="8" className="empty-note">No servers yet - add one to start monitoring</td>
                </tr>
              )}

              {servers.map((server) => (
                <tr key={server.id}>
                  <td>{server.server_name}</td>
                  <td>{server.provider || "-"}</td>
                  <td>{server.region || "-"}</td>
                  <td className={levelClass(server.cpu_usage)}>{server.cpu_usage}%</td>
                  <td className={levelClass(server.memory_usage)}>{server.memory_usage}%</td>
                  <td className={levelClass(server.disk_usage)}>{server.disk_usage}%</td>
                  <td>
                    <span className={server.status === "Running" ? "running" : "offline"}>{server.status}</span>
                  </td>
                  <td>{inr(server.monthly_cost)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {servers.length > 0 && (
          <>
            <div className="history-bar">
              <h3>Usage Trend</h3>
              <select value={selected} onChange={(e) => setSelected(e.target.value)}>
                {servers.map((s) => (
                  <option key={s.id} value={s.id}>{s.server_name}</option>
                ))}
              </select>
            </div>

            <MetricChart
              title="CPU, Memory & Disk (last 7 days)"
              data={history}
              suffix="%"
              series={[
                { key: "cpu_usage", label: "CPU", color: "#2563eb" },
                { key: "memory_usage", label: "Memory", color: "#f59e0b" },
                { key: "disk_usage", label: "Disk", color: "#16a34a" },
              ]}
            />
          </>
        )}
      </div>
    </div>
  );
}

export default Servers;
