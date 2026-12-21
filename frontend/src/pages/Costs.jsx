import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import MetricChart from "../components/MetricChart";
import api from "../service/api";
import { inr } from "../utils/format";
import "./Costs.css";

const statusClass = {
  "Within Budget": "within",
  "Near Limit": "near",
  "Over Budget": "over",
};

function Costs() {
  const [services, setServices] = useState([]);
  const [chartData, setChartData] = useState([]);
  const [daily, setDaily] = useState([]);

  useEffect(() => {
    const loadCosts = async () => {
      try {
        const [serviceRes, chartRes, dailyRes] = await Promise.all([
          api.get("/costs/services"),
          api.get("/costs/chart"),
          api.get("/costs/daily"),
        ]);
        setServices(serviceRes.data);
        setChartData(chartRes.data);
        setDaily(dailyRes.data);
      } catch (err) {
        console.log(err);
      }
    };
    loadCosts();
  }, []);

  const sum = (key) => services.reduce((total, item) => total + Number(item[key] || 0), 0);
  const totalCost = sum("monthly_cost");
  const totalBudget = sum("budget");

  return (
    <div className="cost-page">
      <Sidebar />

      <div className="cost-content">
        <Navbar />

        <h2>Cloud Cost Analysis</h2>

        <div className="summary-boxes">
          <div className="box">
            <h3>Total Monthly Cost</h3>
            <h1>{inr(totalCost)}</h1>
          </div>

          <div className="box">
            <h3>Forecast (month end)</h3>
            <h1>{inr(sum("estimated_cost"))}</h1>
          </div>

          <div className="box">
            <h3>Budget</h3>
            <h1>{inr(totalBudget)}</h1>
          </div>

          <div className="box">
            <h3>Total Services</h3>
            <h1>{services.length}</h1>
          </div>
        </div>

        <div className="chart-grid">
          <MetricChart title="Monthly Cost by Service" data={chartData} dataKey="monthly_cost" type="bar" prefix="₹ " />
          <MetricChart title="Daily Spend (last 14 days)" data={daily} dataKey="cost" prefix="₹ " strokeColor="#16a34a" />
        </div>

        <h3>Cloud Services</h3>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Service</th>
                <th>Provider</th>
                <th>Monthly Cost</th>
                <th>Forecast</th>
                <th>Budget</th>
                <th>Usage</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {services.length === 0 && (
                <tr>
                  <td colSpan="7" className="empty-note">No cost data available</td>
                </tr>
              )}

              {services.map((service) => (
                <tr key={service.id}>
                  <td>{service.service_name}</td>
                  <td>{service.provider}</td>
                  <td>{inr(service.monthly_cost)}</td>
                  <td>{inr(service.estimated_cost)}</td>
                  <td>{inr(service.budget)}</td>
                  <td>{service.usage}</td>
                  <td>
                    <span className={`budget-badge ${statusClass[service.budget_status]}`}>
                      {service.budget_status}
                    </span>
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

export default Costs;
