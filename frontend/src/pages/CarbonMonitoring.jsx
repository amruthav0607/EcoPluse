
import { useEffect, useState } from "react";
import {
  Leaf,
  Wind,
  TrendingUp,
  TrendingDown,
  Activity,
  RefreshCw,
  Globe,
  Database
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip
} from "recharts";
import "./CarbonMonitoring.css";

function CarbonMonitoring() {
  const [carbon, setCarbon] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchCarbonData = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        "http://127.0.0.1:5000/api/carbon-monitoring"
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Unable to retrieve CO2 data.");
      }

      if (!result.latest || !result.historical?.length) {
        throw new Error("Carbon monitoring data is incomplete.");
      }

      setCarbon(result);
    } catch (err) {
      setError(err.message || "Unable to connect to the carbon API.");
      setCarbon(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCarbonData();
  }, []);

  const formatMonth = (date) => {
    if (!date) return "--";

    const [year, month] = date.split("-");

    return new Date(
      Number(year),
      Number(month) - 1,
      1
    ).toLocaleDateString("en-IN", {
      month: "short",
      year: "numeric"
    });
  };

  const latest = carbon?.latest;
  const previous = carbon?.previous_month;
  const change = carbon?.monthly_change;

  const isIncreasing = change > 0;

  return (
    <div className="carbon-page">

      {/* HEADER */}

      <div className="carbon-heading">
        <div>
          <span className="carbon-eyebrow">
            GLOBAL ATMOSPHERIC ANALYSIS
          </span>

          <h2>Carbon Monitoring</h2>

          <p>
            Track atmospheric carbon dioxide concentration
            and long-term monthly changes.
          </p>
        </div>

        <button
          className="carbon-refresh"
          onClick={fetchCarbonData}
          disabled={loading}
        >
          <RefreshCw
            size={16}
            className={loading ? "carbon-spin" : ""}
          />
          Refresh Data
        </button>
      </div>

      {/* LOADING */}

      {loading && (
        <div className="carbon-message">
          Loading atmospheric CO2 measurements...
        </div>
      )}

      {/* ERROR */}

      {error && (
        <div className="carbon-error">
          <p>{error}</p>
          <button onClick={fetchCarbonData}>
            Try Again
          </button>
        </div>
      )}

      {/* CARBON CONTENT */}

      {carbon && latest && (
        <>

          {/* MAIN CO2 PANEL */}

          <section className="carbon-main-panel">

            <div className="carbon-main-info">
              <div className="carbon-main-label">
                <Globe size={17} />
                GLOBAL ATMOSPHERIC CO2
              </div>

              <h3>Carbon Dioxide Concentration</h3>

              <div className="carbon-main-value">
                {latest.co2.toFixed(2)}
                <span>ppm</span>
              </div>

              <p className="carbon-main-description">
                Latest available monthly global average
              </p>

              <div className="carbon-main-date">
                <Activity size={15} />
                {formatMonth(latest.date)}
              </div>
            </div>

            <div className="carbon-main-icon">
              <Leaf size={95} strokeWidth={1.2} />
              <span>CO₂</span>
            </div>

          </section>

          {/* STATISTICS */}

          <section className="carbon-stats-grid">

            <div className="carbon-stat-card">
              <div className="carbon-stat-top">
                <span>Latest CO2 Level</span>
                <div className="carbon-stat-icon">
                  <Wind size={20} />
                </div>
              </div>

              <h3>
                {latest.co2.toFixed(2)}
                <small> ppm</small>
              </h3>

              <p>Latest monthly global average</p>
            </div>

            <div className="carbon-stat-card">
              <div className="carbon-stat-top">
                <span>Previous Month</span>
                <div className="carbon-stat-icon">
                  <Database size={20} />
                </div>
              </div>

              <h3>
                {previous.co2.toFixed(2)}
                <small> ppm</small>
              </h3>

              <p>{formatMonth(previous.date)}</p>
            </div>

            <div className="carbon-stat-card">
              <div className="carbon-stat-top">
                <span>Monthly Change</span>
                <div className="carbon-stat-icon">
                  {isIncreasing
                    ? <TrendingUp size={20} />
                    : <TrendingDown size={20} />
                  }
                </div>
              </div>

              <h3 className={isIncreasing ? "carbon-increase" : "carbon-decrease"}>
                {change > 0 ? "+" : ""}
                {change.toFixed(2)}
                <small> ppm</small>
              </h3>

              <p>Compared with previous month</p>
            </div>

          </section>

          {/* HISTORICAL GRAPH */}

          <section className="carbon-section">

            <div className="carbon-section-heading">
              <div>
                <h3>Historical CO2 Trend</h3>
                <p>
                  Monthly atmospheric CO2 concentration over the
                  latest 36 available records
                </p>
              </div>

              <span className="carbon-unit-badge">
                UNIT: PPM
              </span>
            </div>

            <div className="carbon-chart-card">

              <ResponsiveContainer width="100%" height={340}>
                <AreaChart data={carbon.historical}>

                  <defs>
                    <linearGradient
                      id="carbonGradient"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="0%"
                        stopColor="#91c85b"
                        stopOpacity={0.35}
                      />

                      <stop
                        offset="95%"
                        stopColor="#91c85b"
                        stopOpacity={0.02}
                      />
                    </linearGradient>
                  </defs>

                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#344637"
                  />

                  <XAxis
                    dataKey="date"
                    tickFormatter={formatMonth}
                    stroke="#a5b99c"
                    tick={{ fontSize: 11 }}
                    minTickGap={25}
                  />

                  <YAxis
                    domain={["dataMin - 2", "dataMax + 2"]}
                    stroke="#a5b99c"
                    tick={{ fontSize: 11 }}
                    width={65}
                  />

                  <Tooltip
                    labelFormatter={formatMonth}
                    formatter={(value) => [
                      `${Number(value).toFixed(2)} ppm`,
                      "CO2 Concentration"
                    ]}
                    contentStyle={{
                      background: "#15251b",
                      border: "1px solid #557849",
                      borderRadius: "10px",
                      color: "#ffffff"
                    }}
                  />

                  <Area
                    type="monotone"
                    dataKey="co2"
                    name="CO2 Concentration"
                    stroke="#a5d66b"
                    strokeWidth={3}
                    fill="url(#carbonGradient)"
                    dot={false}
                    activeDot={{
                      r: 6,
                      fill: "#c4ee8b",
                      stroke: "#263c22"
                    }}
                  />

                </AreaChart>
              </ResponsiveContainer>

            </div>
          </section>

          {/* MONTHLY DATA TABLE */}

          <section className="carbon-section">

            <div className="carbon-section-heading">
              <div>
                <h3>Monthly CO2 Records</h3>
                <p>Latest available atmospheric measurements</p>
              </div>
            </div>

            <div className="carbon-table-container">

              <table className="carbon-table">

                <thead>
                  <tr>
                    <th>Year</th>
                    <th>Month</th>
                    <th>CO2 Concentration</th>
                    <th>Unit</th>
                  </tr>
                </thead>

                <tbody>
                  {[...carbon.historical]
                    .reverse()
                    .map((record) => (
                      <tr key={record.date}>
                        <td>{record.year}</td>

                        <td>{formatMonth(record.date)}</td>

                        <td className="carbon-table-value">
                          {record.co2.toFixed(2)}
                        </td>

                        <td>ppm</td>
                      </tr>
                    ))}
                </tbody>

              </table>

            </div>
          </section>

          {/* DATA SOURCE */}

          <div className="carbon-data-note">
            <Globe size={19} />

            <p>
              <strong>Data Source:</strong> {carbon.source}.
              These are globally averaged monthly atmospheric
              CO2 measurements. They represent atmospheric
              concentration, not city-specific carbon emissions.
            </p>
          </div>

        </>
      )}

    </div>
  );
}

export default CarbonMonitoring;
