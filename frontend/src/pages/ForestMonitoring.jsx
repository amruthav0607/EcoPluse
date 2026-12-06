
import { useEffect, useState } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from "recharts";
import {
  Trees,
  Leaf,
  Map,
  TrendingUp,
  TrendingDown,
  RefreshCw,
  Globe,
  Database
} from "lucide-react";
import "./ForestMonitoring.css";

function ForestMonitoring() {
  const [forestData, setForestData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchForestData = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        "http://127.0.0.1:5000/api/forest-monitoring"
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to retrieve forest data.");
      }

      if (!data.latest || !data.historical) {
        throw new Error("Forest data is incomplete.");
      }

      setForestData(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchForestData();
  }, []);

  if (loading) {
    return (
      <div className="forest-status">
        <RefreshCw className="forest-loader" size={30} />
        <h3>Loading Forest Data</h3>
        <p>Retrieving forest statistics from the World Bank...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="forest-status forest-error">
        <Trees size={35} />
        <h3>Forest Data Unavailable</h3>
        <p>{error}</p>
        <button onClick={fetchForestData}>
          <RefreshCw size={16} /> Retry
        </button>
      </div>
    );
  }

  const latest = forestData.latest;
  const previous = forestData.previous_year;
  const history = forestData.historical || [];

  // These names match the actual Flask API response.
  const coverChange = forestData.percentage_change;
  const areaChange = forestData.area_change;

  const formatNumber = (value) => {
    if (value === null || value === undefined) return "N/A";
    return Number(value).toLocaleString("en-IN", {
      maximumFractionDigits: 2
    });
  };

  const formatChange = (value, unit) => {
    if (value === null || value === undefined) {
      return "Not available";
    }

    return `${value > 0 ? "+" : ""}${formatNumber(value)} ${unit}`;
  };

  return (
    <div className="forest-page">

      <div className="forest-intro">
        <div>
          <span className="forest-eyebrow">
            <Trees size={15} /> ENVIRONMENTAL ANALYTICS
          </span>

          <h2>Forest Monitoring</h2>

          <p>
            Track India's forest cover, forest area and historical
            changes through annual environmental statistics.
          </p>
        </div>

        <button
          className="forest-refresh"
          onClick={fetchForestData}
        >
          <RefreshCw size={16} />
          Refresh Data
        </button>
      </div>

      <div className="forest-location">
        <Globe size={18} />
        <div>
          <strong>India</strong>
          <span>National Forest Statistics</span>
        </div>
        <span className="forest-year">
          Latest year: {latest.year}
        </span>
      </div>

      <div className="forest-stats">

        <div className="forest-card">
          <div className="forest-card-top">
            <span>Forest Cover</span>
            <div className="forest-icon">
              <Trees size={21} />
            </div>
          </div>

          <h3>{formatNumber(latest.forest_percent)}%</h3>
          <p>Percentage of total land area</p>

          <div className="forest-card-change">
            {coverChange >= 0 ? (
              <TrendingUp size={15} />
            ) : (
              <TrendingDown size={15} />
            )}
            {formatChange(coverChange, "percentage points")}
          </div>
        </div>

        <div className="forest-card">
          <div className="forest-card-top">
            <span>Total Forest Area</span>
            <div className="forest-icon">
              <Map size={21} />
            </div>
          </div>

          <h3>{formatNumber(latest.forest_area)}</h3>
          <p>Square kilometres</p>

          <div className="forest-card-change">
            {areaChange >= 0 ? (
              <TrendingUp size={15} />
            ) : (
              <TrendingDown size={15} />
            )}
            {formatChange(areaChange, "sq. km")}
          </div>
        </div>

        <div className="forest-card">
          <div className="forest-card-top">
            <span>Previous Forest Cover</span>
            <div className="forest-icon">
              <Leaf size={21} />
            </div>
          </div>

          <h3>
            {previous
              ? `${formatNumber(previous.forest_percent)}%`
              : "N/A"}
          </h3>

          <p>
            {previous
              ? `Reporting year ${previous.year}`
              : "No previous record"}
          </p>

          <div className="forest-card-change">
            Previous available annual record
          </div>
        </div>

        <div className="forest-card">
          <div className="forest-card-top">
            <span>Historical Records</span>
            <div className="forest-icon">
              <Database size={21} />
            </div>
          </div>

          <h3>{history.length}</h3>
          <p>Annual data points available</p>

          <div className="forest-card-change">
            World Bank historical data
          </div>
        </div>

      </div>

      <div className="forest-chart-panel">
        <div className="forest-section-heading">
          <div>
            <h3>Forest Cover History</h3>
            <p>
              Annual forest cover as a percentage of India's land area
            </p>
          </div>
          <span className="forest-chart-unit">Percentage (%)</span>
        </div>

        <div className="forest-chart">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={history}
              margin={{ top: 15, right: 15, left: 0, bottom: 5 }}
            >
              <defs>
                <linearGradient
                  id="forestGradient"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="0%"
                    stopColor="#4ade80"
                    stopOpacity={0.35}
                  />
                  <stop
                    offset="95%"
                    stopColor="#4ade80"
                    stopOpacity={0.02}
                  />
                </linearGradient>
              </defs>

              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#263b32"
              />

              <XAxis
                dataKey="year"
                stroke="#91a69a"
                tick={{ fontSize: 11 }}
              />

              <YAxis
                stroke="#91a69a"
                tick={{ fontSize: 11 }}
                domain={["auto", "auto"]}
              />

              <Tooltip
                contentStyle={{
                  background: "#14251d",
                  border: "1px solid #355744",
                  borderRadius: "10px",
                  color: "#ffffff"
                }}
                formatter={(value) => [
                  `${value}%`,
                  "Forest Cover"
                ]}
                labelFormatter={(label) => `Year: ${label}`}
              />

              <Area
                type="monotone"
                dataKey="forest_percent"
                name="Forest Cover"
                stroke="#4ade80"
                strokeWidth={3}
                fill="url(#forestGradient)"
                activeDot={{ r: 6 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="forest-table-panel">
        <div className="forest-section-heading">
          <div>
            <h3>Historical Forest Statistics</h3>
            <p>Annual records received from the World Bank</p>
          </div>
        </div>

        <div className="forest-table-wrap">
          <table className="forest-table">
            <thead>
              <tr>
                <th>Year</th>
                <th>Forest Cover (%)</th>
                <th>Forest Area (sq. km)</th>
              </tr>
            </thead>

            <tbody>
              {[...history].reverse().map((record) => (
                <tr key={record.year}>
                  <td>{record.year}</td>
                  <td>{record.forest_percent}%</td>
                  <td>{formatNumber(record.forest_area)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="forest-source">
        <Database size={19} />
        <div>
          <strong>Data Source: {forestData.source}</strong>
          <p>{forestData.data_type}</p>
          <p>{forestData.note}</p>
        </div>
      </div>

    </div>
  );
}

export default ForestMonitoring;
