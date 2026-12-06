
import { useEffect, useState } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip
} from "recharts";
import {
  Trash2,
  TrendingUp,
  TrendingDown,
  CalendarDays,
  Recycle,
  RefreshCw
} from "lucide-react";
import "./WasteManagement.css";

function WasteManagement() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        "http://127.0.0.1:5000/api/waste-management"
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Unable to load waste data.");
      }

      setData(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const formatValue = (value) => {
    if (value === null || value === undefined) return "N/A";

    return Number(value).toLocaleString("en-IN", {
      maximumFractionDigits: 2
    });
  };

  if (loading) {
    return (
      <div className="waste-page">
        <div className="waste-loading">
          <RefreshCw className="waste-spin" size={30} />
          <p>Loading waste management data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="waste-page">
        <div className="waste-error">
          <Trash2 size={35} />
          <h2>Waste data unavailable</h2>
          <p>{error}</p>
          <button onClick={fetchData}>Try Again</button>
        </div>
      </div>
    );
  }

  if (!data || !data.latest) {
    return (
      <div className="waste-page">
        <div className="waste-error">
          <h2>No waste records available</h2>
          <button onClick={fetchData}>Refresh</button>
        </div>
      </div>
    );
  }

  const latest = data.latest;
  const previous = data.previous_year;
  const unit = latest.unit || "%";
  const change = data.yearly_change;

  return (
    <div className="waste-page">

      {/* HEADER */}

      <div className="waste-header">
        <div>
          <div className="waste-eyebrow">
            <Recycle size={16} />
            ENVIRONMENTAL ANALYTICS
          </div>

          <h1>Waste Management</h1>

          <p>
            Monitor India's municipal solid waste collection
            and controlled management performance.
          </p>
        </div>

        <button className="waste-refresh" onClick={fetchData}>
          <RefreshCw size={16} />
          Refresh Data
        </button>
      </div>

      {/* INDICATOR INFORMATION */}

      <div className="waste-indicator">
        <div className="waste-indicator-icon">
          <Trash2 size={25} />
        </div>

        <div>
          <span>UNITED NATIONS SUSTAINABLE DEVELOPMENT GOAL</span>
          <h3>SDG Indicator 11.6.1</h3>
          <p>{data.indicator_name}</p>
        </div>
      </div>

      {/* STATISTICS */}

      <div className="waste-stats">

        <div className="waste-stat-card">
          <div className="waste-stat-top">
            <span>Latest Reported Value</span>
            <Trash2 size={19} />
          </div>

          <h2>
            {formatValue(latest.value)}
            <small> {unit}</small>
          </h2>

          <p>Reporting year: {latest.year}</p>
        </div>

        <div className="waste-stat-card">
          <div className="waste-stat-top">
            <span>Previous Reported Value</span>
            <CalendarDays size={19} />
          </div>

          <h2>
            {previous
              ? `${formatValue(previous.value)}`
              : "N/A"}
            {previous && <small> {previous.unit || unit}</small>}
          </h2>

          <p>
            {previous
              ? `Reporting year: ${previous.year}`
              : "No previous record available"}
          </p>
        </div>

        <div className="waste-stat-card">
          <div className="waste-stat-top">
            <span>Yearly Change</span>

            {change !== null && change !== undefined ? (
              change >= 0
                ? <TrendingUp size={19} />
                : <TrendingDown size={19} />
            ) : (
              <TrendingUp size={19} />
            )}
          </div>

          <h2>
            {change === null || change === undefined
              ? "N/A"
              : `${change > 0 ? "+" : ""}${formatValue(change)}`}
            {change !== null && change !== undefined && (
              <small> {unit}</small>
            )}
          </h2>

          <p>Change compared with previous report</p>
        </div>

        <div className="waste-stat-card">
          <div className="waste-stat-top">
            <span>Historical Records</span>
            <CalendarDays size={19} />
          </div>

          <h2>{data.historical?.length || 0}</h2>

          <p>Available yearly observations</p>
        </div>

      </div>

      {/* HISTORY GRAPH */}

      <div className="waste-chart-panel">
        <div className="waste-chart-heading">
          <div>
            <h2>Waste Management Trend</h2>
            <p>
              Historical reported values for India
            </p>
          </div>

          <span className="waste-chart-unit">
            {unit}
          </span>
        </div>

        {data.historical?.length > 0 ? (
          <div className="waste-chart">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={data.historical}
                margin={{
                  top: 15,
                  right: 15,
                  left: 5,
                  bottom: 5
                }}
              >
                <defs>
                  <linearGradient
                    id="wasteGradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="5%"
                      stopColor="#e6a23c"
                      stopOpacity={0.35}
                    />
                    <stop
                      offset="95%"
                      stopColor="#e6a23c"
                      stopOpacity={0.02}
                    />
                  </linearGradient>
                </defs>

                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#343b43"
                />

                <XAxis
                  dataKey="year"
                  stroke="#9ba5af"
                  tick={{ fill: "#9ba5af", fontSize: 12 }}
                />

                <YAxis
                  stroke="#9ba5af"
                  tick={{ fill: "#9ba5af", fontSize: 12 }}
                />

                <Tooltip
                  contentStyle={{
                    background: "#171d24",
                    border: "1px solid #46505a",
                    borderRadius: "10px",
                    color: "#ffffff"
                  }}
                  formatter={(value) => [
                    `${formatValue(value)} ${unit}`,
                    "Reported value"
                  ]}
                />

                <Area
                  type="monotone"
                  dataKey="value"
                  stroke="#e6a23c"
                  strokeWidth={3}
                  fill="url(#wasteGradient)"
                  activeDot={{
                    r: 6,
                    fill: "#e6a23c"
                  }}
                  connectNulls
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <p className="waste-empty">
            No historical graph data available.
          </p>
        )}
      </div>

      {/* HISTORICAL TABLE */}

      <div className="waste-table-panel">
        <div className="waste-table-heading">
          <div>
            <h2>Annual Waste Management Records</h2>
            <p>Reported historical observations</p>
          </div>
        </div>

        <div className="waste-table-wrapper">
          <table className="waste-table">
            <thead>
              <tr>
                <th>Year</th>
                <th>Reported Value</th>
                <th>Unit</th>
                <th>Indicator</th>
              </tr>
            </thead>

            <tbody>
              {[...(data.historical || [])]
                .reverse()
                .map((record, index) => (
                  <tr key={`${record.year}-${index}`}>
                    <td>{record.year}</td>

                    <td>
                      {formatValue(record.value)}
                    </td>

                    <td>{record.unit || unit}</td>

                    <td>SDG 11.6.1</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* SOURCE INFORMATION */}

      <div className="waste-source">
        <div className="waste-source-icon">
          <Recycle size={22} />
        </div>

        <div>
          <h3>Data Source & Information</h3>

          <p>
            <strong>Source:</strong> {data.source}
          </p>

          <p>
            <strong>Data type:</strong> {data.data_type}
          </p>

          <p>{data.note}</p>

          <p>
            <strong>Selected series:</strong>{" "}
            {data.series || latest.series || "Reported series"}
          </p>
        </div>
      </div>

    </div>
  );
}

export default WasteManagement;
