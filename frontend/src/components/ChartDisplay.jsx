import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from "recharts";

import "../App.css";

const COLORS = [
  "#818cf8",
  "#22d3ee",
  "#34d399",
  "#fbbf24",
  "#f472b6",
  "#a78bfa",
];

const isNumericValue = (value) =>
  value !== null &&
  value !== undefined &&
  value !== "" &&
  Number.isFinite(Number(value));

const formatValue = (value) => {
  const number = Number(value);

  return Number.isFinite(number)
    ? number.toLocaleString("en-IN", { maximumFractionDigits: 2 })
    : String(value);
};

const formatLabel = (value) =>
  String(value).replaceAll("_", " ").replace(/\b\w/g, (char) => char.toUpperCase());

const tooltipStyle = {
  backgroundColor: "#111827",
  border: "1px solid #334155",
  borderRadius: "10px",
  color: "#e2e8f0",
};

export default function ChartDisplay({ columns = [], rows = [] }) {
  if (!columns.length || !rows.length) return null;

  const numericColumns = columns.filter((column) =>
    rows.some((row) => isNumericValue(row[column]))
  );

  const categoryColumns = columns.filter(
    (column) => !numericColumns.includes(column)
  );

  // A single row with numeric values is displayed as KPI cards.
  if (rows.length === 1 && numericColumns.length > 0) {
    return (
      <section className="chart-display">
        <div className="chart-header">
          <div>
            <h3>Key Performance Indicators</h3>
            <p>Summary metrics calculated from your query results.</p>
          </div>
          <span className="chart-type-badge">KPI</span>
        </div>

        <div className="kpi-grid">
          {numericColumns.map((column, index) => (
            <article className="kpi-card" key={column}>
              <span className="kpi-label">{formatLabel(column)}</span>
              <strong className="kpi-value">
                {formatValue(rows[0][column])}
              </strong>
              <span className="kpi-caption">Calculated from query results</span>
              <span
                className="kpi-accent"
                style={{ backgroundColor: COLORS[index % COLORS.length] }}
              />
            </article>
          ))}
        </div>
      </section>
    );
  }

  if (numericColumns.length === 0 || categoryColumns.length === 0) {
    return (
      <section className="chart-display">
        <div className="chart-header">
          <div>
            <h3>Data Visualization</h3>
            <p>Chart preview</p>
          </div>
        </div>
        <p className="chart-empty">
          This result is best displayed in the results table.
        </p>
      </section>
    );
  }

  const categoryColumn = categoryColumns[0];
  const chartData = rows.map((row) => {
    const formattedRow = { ...row };
    numericColumns.forEach((column) => {
      formattedRow[column] = Number(row[column]);
    });
    return formattedRow;
  });

  const firstValue = rows[0][categoryColumn];
  const isDateColumn =
    typeof firstValue === "string" && !Number.isNaN(Date.parse(firstValue));
  const chartType = isDateColumn ? "line" : "bar";

  return (
    <section className="chart-display">
      <div className="chart-header">
        <div>
          <h3>Data Visualization</h3>
          <p>Visual representation of your query results.</p>
        </div>
        <span className="chart-type-badge">
          {chartType.toUpperCase()} CHART
        </span>
      </div>

      <div className="chart-container">
        <ResponsiveContainer width="100%" height={340}>
          {chartType === "line" ? (
            <LineChart data={chartData} margin={{ top: 12, right: 18, left: 4, bottom: 8 }}>
              <CartesianGrid stroke="#293548" strokeDasharray="4 4" />
              <XAxis
                dataKey={categoryColumn}
                tick={{ fill: "#94a3b8", fontSize: 12 }}
                axisLine={{ stroke: "#475569" }}
                tickLine={{ stroke: "#475569" }}
              />
              <YAxis
                tick={{ fill: "#94a3b8", fontSize: 12 }}
                axisLine={{ stroke: "#475569" }}
                tickLine={{ stroke: "#475569" }}
              />
              <Tooltip
                contentStyle={tooltipStyle}
                labelStyle={{ color: "#f8fafc" }}
                formatter={(value) => formatValue(value)}
              />
              <Legend wrapperStyle={{ color: "#cbd5e1", fontSize: "13px" }} />
              {numericColumns.map((column, index) => (
                <Line
                  key={column}
                  type="monotone"
                  dataKey={column}
                  name={formatLabel(column)}
                  stroke={COLORS[index % COLORS.length]}
                  strokeWidth={3}
                  dot={{ r: 4, strokeWidth: 2 }}
                  activeDot={{ r: 6 }}
                />
              ))}
            </LineChart>
          ) : (
            <BarChart data={chartData} margin={{ top: 12, right: 18, left: 4, bottom: 8 }}>
              <CartesianGrid stroke="#293548" strokeDasharray="4 4" />
              <XAxis
                dataKey={categoryColumn}
                tick={{ fill: "#94a3b8", fontSize: 12 }}
                axisLine={{ stroke: "#475569" }}
                tickLine={{ stroke: "#475569" }}
              />
              <YAxis
                tick={{ fill: "#94a3b8", fontSize: 12 }}
                axisLine={{ stroke: "#475569" }}
                tickLine={{ stroke: "#475569" }}
              />
              <Tooltip
                contentStyle={tooltipStyle}
                labelStyle={{ color: "#f8fafc" }}
                formatter={(value) => formatValue(value)}
              />
              <Legend wrapperStyle={{ color: "#cbd5e1", fontSize: "13px" }} />
              {numericColumns.map((column, index) => (
                <Bar
                  key={column}
                  dataKey={column}
                  name={formatLabel(column)}
                  fill={COLORS[index % COLORS.length]}
                  radius={[6, 6, 0, 0]}
                  maxBarSize={64}
                />
              ))}
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>
    </section>
  );
}
