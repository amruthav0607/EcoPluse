
import { useState } from "react";

import {
  Droplets,
  CloudRain,
  Sprout,
  RefreshCw,
  Waves,
  Activity
} from "lucide-react";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from "recharts";

import "./WaterMonitoring.css";

const states = {
  Karnataka: ["Bengaluru", "Mysuru", "Mangaluru", "Hubballi", "Belagavi"],
  "Tamil Nadu": ["Chennai", "Coimbatore", "Madurai", "Salem"],
  Maharashtra: ["Mumbai", "Pune", "Nagpur", "Nashik"],
  Telangana: ["Hyderabad", "Warangal", "Nizamabad"],
  Kerala: ["Kochi", "Thiruvananthapuram", "Kozhikode"],
  "Andhra Pradesh": ["Visakhapatnam", "Vijayawada", "Guntur"],
  Delhi: ["New Delhi"],
  "West Bengal": ["Kolkata", "Howrah"],
  "Uttar Pradesh": ["Lucknow", "Kanpur", "Varanasi"],
  Gujarat: ["Ahmedabad", "Surat", "Vadodara"]
};

function WaterMonitoring() {
  const [state, setState] = useState("Karnataka");
  const [city, setCity] = useState("Bengaluru");

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // FETCH WATER DATA
  const fetchWaterData = async () => {
    setLoading(true);
    setError("");
    setData(null);

    try {
      const response = await fetch(
        `http://127.0.0.1:5000/api/water-monitoring?city=${encodeURIComponent(city)}&state=${encodeURIComponent(state)}`
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Unable to load water data.");
      }

      if (!Array.isArray(result.graph_data)) {
        throw new Error("Water graph data is unavailable.");
      }

      setData(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // FORMAT GRAPH TIME
  const formatTime = (value) => {
    if (!value) return "";
    return value.slice(5, 16).replace("T", " ");
  };

  // USE THE ACTUAL API FIELD: graph_data
  const graphData = data?.graph_data || [];

  // SEPARATE HISTORICAL AND FORECAST DATA
  const chartData = graphData.map((point) => {
    const pointTime = new Date(point.time.replace(" ", "T"));
    const isForecast = pointTime > new Date();

    return {
      ...point,

      past_rainfall: isForecast ? null : point.precipitation,
      forecast_rainfall: isForecast ? point.precipitation : null,

      past_soil: isForecast ? null : point.soil_moisture,
      forecast_soil: isForecast ? point.soil_moisture : null
    };
  });

  // ACTUAL API SUMMARY FIELDS
  const rainfall24 = data?.rainfall_last_24_hours;
  const latestRainfall = data?.latest_precipitation;
  const soilMoisture = data?.latest_soil_moisture;

  return (
    <div className="water-page">

      {/* HEADER */}
      <div className="water-heading">
        <div>
          <span className="water-eyebrow">
            ENVIRONMENTAL MODULE
          </span>

          <h1>Water Resource Monitoring</h1>

          <p>
            Monitor rainfall patterns and soil moisture conditions.
          </p>
        </div>

        <div className="water-heading-icon">
          <Waves size={34} />
        </div>
      </div>

      {/* LOCATION FILTER */}
      <div className="water-filter-panel">

        <div className="water-filter">
          <label>Select State</label>

          <select
            value={state}
            onChange={(e) => {
              const nextState = e.target.value;

              setState(nextState);
              setCity(states[nextState][0]);
              setData(null);
              setError("");
            }}
          >
            {Object.keys(states).map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div className="water-filter">
          <label>Select City</label>

          <select
            value={city}
            onChange={(e) => {
              setCity(e.target.value);
              setData(null);
              setError("");
            }}
          >
            {states[state].map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <button
          className="water-fetch-button"
          onClick={fetchWaterData}
          disabled={loading}
        >
          <RefreshCw
            size={17}
            className={loading ? "water-spin" : ""}
          />

          {loading ? "Loading..." : "Get Water Data"}
        </button>
      </div>

      {/* ERROR */}
      {error && (
        <div className="water-error">
          {error}
        </div>
      )}

      {/* EMPTY STATE */}
      {!data && !loading && !error && (
        <div className="water-empty">
          <Droplets size={42} />
          <h3>Water Monitoring Dashboard</h3>
          <p>
            Select a location and click Get Water Data.
          </p>
        </div>
      )}

      {/* LOADING */}
      {loading && (
        <div className="water-empty">
          <RefreshCw
            size={32}
            className="water-spin"
          />
          <p>Fetching environmental data...</p>
        </div>
      )}

      {/* WATER DATA */}
      {data && (
        <>
          {/* LOCATION */}
          <div className="water-location">
            <Droplets size={18} />

            {data.location.city}, {data.location.state}

            <span>Model-based data</span>
          </div>

          {/* METRIC CARDS */}
          <div className="water-metrics">

            <div className="water-card">
              <div className="water-card-top">
                <span>Rainfall (Last 24 Hours)</span>
                <CloudRain size={23} />
              </div>

              <h2>
                {rainfall24 != null
                  ? Number(rainfall24).toFixed(2)
                  : "N/A"}
                <small> mm</small>
              </h2>

              <p>Total estimated precipitation</p>
            </div>

            <div className="water-card">
              <div className="water-card-top">
                <span>Soil Moisture</span>
                <Sprout size={23} />
              </div>

              <h2>
                {soilMoisture != null
                  ? Number(soilMoisture).toFixed(3)
                  : "N/A"}
                <small> m³/m³</small>
              </h2>

              <p>Topsoil moisture estimate</p>
            </div>

            <div className="water-card">
              <div className="water-card-top">
                <span>Latest Hourly Rainfall</span>
                <Activity size={23} />
              </div>

              <h2>
                {latestRainfall != null
                  ? Number(latestRainfall).toFixed(2)
                  : "N/A"}
                <small> mm</small>
              </h2>

              <p>Current hourly precipitation</p>
            </div>

            <div className="water-card">
              <div className="water-card-top">
                <span>Data Points</span>
                <Waves size={23} />
              </div>

              <h2>{graphData.length}</h2>

              <p>Hourly records available</p>
            </div>

          </div>

          {/* RAINFALL AND SOIL MOISTURE GRAPH */}
          <div className="water-chart-panel">

            <div className="water-chart-heading">
              <div>
                <h2>Rainfall & Soil Moisture Analysis</h2>
                <p>
                  Historical readings and upcoming forecast
                </p>
              </div>

              <Droplets size={24} />
            </div>

            <ResponsiveContainer width="100%" height={380}>
              <AreaChart
                data={chartData}
                margin={{
                  top: 15,
                  right: 25,
                  left: 5,
                  bottom: 10
                }}
              >
                <defs>
                  <linearGradient
                    id="rainPastGradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#38bdf8" stopOpacity={0} />
                  </linearGradient>

                  <linearGradient
                    id="soilPastGradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="5%" stopColor="#34d399" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#34d399" stopOpacity={0} />
                  </linearGradient>
                </defs>

                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#263b4b"
                />

                <XAxis
                  dataKey="time"
                  tickFormatter={formatTime}
                  stroke="#91a8b9"
                  minTickGap={35}
                />

                <YAxis
                  yAxisId="rain"
                  orientation="left"
                  stroke="#38bdf8"
                  label={{
                    value: "Rainfall (mm)",
                    angle: -90,
                    position: "insideLeft",
                    fill: "#38bdf8"
                  }}
                />

                <YAxis
                  yAxisId="soil"
                  orientation="right"
                  stroke="#34d399"
                  domain={[0, "auto"]}
                  label={{
                    value: "Soil Moisture (m³/m³)",
                    angle: 90,
                    position: "insideRight",
                    fill: "#34d399"
                  }}
                />

                <Tooltip
                  labelFormatter={(value) => value?.replace("T", " ")}
                  contentStyle={{
                    background: "#102536",
                    border: "1px solid #28516a",
                    borderRadius: "10px",
                    color: "#fff"
                  }}
                />

                <Legend />

                <Area
                  yAxisId="rain"
                  type="monotone"
                  dataKey="past_rainfall"
                  name="Historical Rainfall (mm)"
                  stroke="#38bdf8"
                  strokeWidth={2}
                  fill="url(#rainPastGradient)"
                  connectNulls={false}
                  isAnimationActive={false}
                />

                <Area
                  yAxisId="rain"
                  type="monotone"
                  dataKey="forecast_rainfall"
                  name="Forecast Rainfall (mm)"
                  stroke="#38bdf8"
                  strokeWidth={2}
                  strokeDasharray="6 5"
                  fill="none"
                  connectNulls={false}
                  isAnimationActive={false}
                />

                <Area
                  yAxisId="soil"
                  type="monotone"
                  dataKey="past_soil"
                  name="Historical Soil Moisture"
                  stroke="#34d399"
                  strokeWidth={2}
                  fill="url(#soilPastGradient)"
                  connectNulls={false}
                  isAnimationActive={false}
                />

                <Area
                  yAxisId="soil"
                  type="monotone"
                  dataKey="forecast_soil"
                  name="Forecast Soil Moisture"
                  stroke="#34d399"
                  strokeWidth={2}
                  strokeDasharray="6 5"
                  fill="none"
                  connectNulls={false}
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>

          </div>

          {/* DATA SOURCE */}
          <div className="water-source">
            <strong>Data Source:</strong> {data.source}

            <p>{data.note}</p>

            <p>
              Rainfall values represent estimated precipitation.
              Forecast values are model predictions, not confirmed
              rainfall observations.
            </p>
          </div>
        </>
      )}
    </div>
  );
}

export default WaterMonitoring;
