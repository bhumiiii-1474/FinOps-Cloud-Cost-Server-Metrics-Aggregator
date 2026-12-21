import "./MetricChart.css";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from "recharts";

/**
 * Props
 *  data        array of rows
 *  dataKey     single series key (or pass `series=[{key,label,color}]` for several)
 *  type        "line" | "bar"
 *  prefix/suffix  added to tooltip + axis values (e.g. "₹ " or "%")
 */
function MetricChart({
  title,
  data = [],
  dataKey,
  series,
  type = "line",
  strokeColor = "#2563eb",
  xKey = "name",
  prefix = "",
  suffix = "",
  height = 300,
}) {
  const lines = series || [{ key: dataKey, label: dataKey, color: strokeColor }];
  const Chart = type === "bar" ? BarChart : LineChart;

  const fmt = (v) => `${prefix}${Number(v).toLocaleString("en-IN")}${suffix}`;

  return (
    <div className="chart-container">
      <h3>{title}</h3>

      {data.length === 0 ? (
        <p className="empty-note">No data yet</p>
      ) : (
        <ResponsiveContainer width="100%" height={height}>
          <Chart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey={xKey} tick={{ fontSize: 12 }} />
            <YAxis tickFormatter={fmt} tick={{ fontSize: 12 }} width={70} />
            <Tooltip formatter={(value) => fmt(value)} />
            {lines.length > 1 && <Legend />}

            {lines.map((s) =>
              type === "bar" ? (
                <Bar key={s.key} dataKey={s.key} name={s.label} fill={s.color} radius={[4, 4, 0, 0]} />
              ) : (
                <Line
                  key={s.key}
                  type="monotone"
                  dataKey={s.key}
                  name={s.label}
                  stroke={s.color}
                  strokeWidth={3}
                  dot={false}
                />
              )
            )}
          </Chart>
        </ResponsiveContainer>
      )}
    </div>
  );
}

export default MetricChart;
