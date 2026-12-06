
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
  Sun,
  Sunrise,
  Sunset,
  Zap,
  MapPin,
  RefreshCw,
  Clock,
  SunMedium
} from "lucide-react";
import "./SolarMonitoring.css";

const states = [
  "Andhra Pradesh",
  "Assam",
  "Bihar",
  "Delhi",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Tamil Nadu",
  "Telangana",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal"
];

function SolarMonitoring() {
  const [city, setCity] = useState("Bengaluru");
  const [state, setState] = useState("Karnataka");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchSolarData = async () => {
    try {
      setLoading(true);
      setError("");

      const query = new URLSearchParams({
        city: city.trim(),
        state
      });

      const response = await fetch(
        `http://127.0.0.1:5000/api/solar-monitoring?${query}`
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Unable to fetch solar data.");
      }

      setData(result);
    } catch (err) {
      setError(err.message || "Something went wrong.");
      setData(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSolarData();
  }, []);

  const handleLocationSubmit = (event) => {
    event.preventDefault();

    if (!city.trim()) {
      setError("Please enter a city name.");
      return;
    }

    fetchSolarData();
  };

  const hourlyData = (data?.hourly || []).map((item) => ({
    ...item,
    time: item.time?.slice(11, 16) || "--"
  }));

  const dailyData = data?.daily || [];

  const latestRadiation = data?.latest?.solar_radiation;
  const averageRadiation =
    hourlyData.length > 0
      ? hourlyData.reduce(
          (total, item) => total + (Number(item.solar_radiation) || 0),
          0
        ) / hourlyData.length
      : null;

  const formatValue = (value, digits = 1) => {
    if (value === null || value === undefined || !Number.isFinite(Number(value))) {
      return "—";
    }

    return Number(value).toFixed(digits);
  };

  const formatDuration = (seconds) => {
    if (seconds === null || seconds === undefined) return "—";

    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);

    return `${hours}h ${minutes}m`;
  };

  const today = dailyData[0];

  return (
    <div className="solar-page">
      <div className="solar-heading">
        <div>
          <div className="solar-eyebrow">
            <Sun size={15} />
            RENEWABLE ENERGY INSIGHTS
          </div>

          <h2>Solar Monitoring</h2>

          <p>
            Monitor sunlight availability, solar radiation and daily sunshine
            conditions.
          </p>
        </div>

        <button
          className="solar-refresh"
          onClick={fetchSolarData}
          disabled={loading}
          type="button"
        >
          <RefreshCw size={16} className={loading ? "solar-spinning" : ""} />
          Refresh Data
        </button>
      </div>

      <form className="solar-location-panel" onSubmit={handleLocationSubmit}>
        <div className="solar-location-title">
          <MapPin size={18} />
          <div>
            <h3>Select Location</h3>
            <p>View solar conditions for your selected location</p>
          </div>
        </div>

        <div className="solar-location-fields">
          <div className="solar-field">
            <label htmlFor="solar-state">State</label>
            <select
              id="solar-state"
              value={state}
              onChange={(event) => setState(event.target.value)}
            >
              {states.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div className="solar-field">
            <label htmlFor="solar-city">City</label>
            <input
              id="solar-city"
              type="text"
              value={city}
              onChange={(event) => setCity(event.target.value)}
              placeholder="Enter city name"
            />
          </div>

          <button className="solar-search-button" type="submit" disabled={loading}>
            Apply Location
          </button>
        </div>
      </form>

      {loading && (
        <div className="solar-status">
          <RefreshCw size={22} className="solar-spinning" />
          <p>Fetching solar monitoring data...</p>
        </div>
      )}

      {!loading && error && (
        <div className="solar-error">
          <strong>Unable to load solar data</strong>
          <p>{error}</p>
          <button type="button" onClick={fetchSolarData}>
            Try Again
          </button>
        </div>
      )}

      {!loading && data && (
        <>
          <div className="solar-location-badge">
            <MapPin size={15} />
            {data.location.city}, {data.location.state}
            <span>
              {Number(data.location.latitude).toFixed(2)}° N,{" "}
              {Number(data.location.longitude).toFixed(2)}° E
            </span>
          </div>

          <div className="solar-stats-grid">
            <div className="solar-stat-card solar-primary-card">
              <div className="solar-stat-top">
                <span>Latest Solar Radiation</span>
                <div className="solar-stat-icon">
                  <Sun size={21} />
                </div>
              </div>
              <h3>{formatValue(latestRadiation)} <small>W/m²</small></h3>
              <p>Most recent hourly estimate</p>
            </div>

            <div className="solar-stat-card">
              <div className="solar-stat-top">
                <span>Average Radiation</span>
                <div className="solar-stat-icon">
                  <SunMedium size={21} />
                </div>
              </div>
              <h3>{formatValue(averageRadiation)} <small>W/m²</small></h3>
              <p>Average across returned hourly records</p>
            </div>

            <div className="solar-stat-card">
              <div className="solar-stat-top">
                <span>Sunshine Duration</span>
                <div className="solar-stat-icon">
                  <Clock size={21} />
                </div>
              </div>
              <h3>{formatDuration(today?.sunshine_duration)}</h3>
              <p>Daily sunshine estimate</p>
            </div>

            <div className="solar-stat-card">
              <div className="solar-stat-top">
                <span>Daily Solar Energy</span>
                <div className="solar-stat-icon">
                  <Zap size={21} />
                </div>
              </div>
              <h3>
                {formatValue(today?.solar_radiation, 2)}
                <small> MJ/m²</small>
              </h3>
              <p>Daily shortwave radiation estimate</p>
            </div>
          </div>

          <div className="solar-chart-card">
            <div className="solar-section-heading">
              <div>
                <h3>Hourly Solar Radiation</h3>
                <p>Solar radiation throughout the returned hourly period</p>
              </div>
              <span className="solar-unit-label">W/m²</span>
            </div>

            <div className="solar-chart">
              {hourlyData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={hourlyData}
                    margin={{ top: 10, right: 12, left: 0, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient
                        id="solarGradient"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop offset="0%" stopColor="#f6b83f" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#f6b83f" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>

                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#303746"
                      vertical={false}
                    />

                    <XAxis
                      dataKey="time"
                      stroke="#9299a8"
                      tick={{ fill: "#9299a8", fontSize: 11 }}
                      minTickGap={30}
                    />

                    <YAxis
                      stroke="#9299a8"
                      tick={{ fill: "#9299a8", fontSize: 11 }}
                      width={55}
                    />

                    <Tooltip
                      contentStyle={{
                        background: "#171d29",
                        border: "1px solid #414958",
                        borderRadius: "10px",
                        color: "#fff"
                      }}
                      labelStyle={{ color: "#f6b83f" }}
                      formatter={(value) => [`${value} W/m²`, "Solar Radiation"]}
                    />

                    <Area
                      type="monotone"
                      dataKey="solar_radiation"
                      stroke="#f6b83f"
                      strokeWidth={2.5}
                      fill="url(#solarGradient)"
                      activeDot={{ r: 5, fill: "#f6b83f" }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <p className="solar-empty">No hourly records available.</p>
              )}
            </div>
          </div>

          <div className="solar-daily-section">
            <div className="solar-section-heading">
              <div>
                <h3>Daily Solar Forecast</h3>
                <p>Sunshine and solar radiation information</p>
              </div>
            </div>

            <div className="solar-daily-grid">
              {dailyData.map((day) => (
                <div className="solar-day-card" key={day.date}>
                  <h4>{day.date}</h4>

                  <div className="solar-day-value">
                    <Sun size={19} />
                    <strong>{formatValue(day.solar_radiation, 2)}</strong>
                    <span>MJ/m²</span>
                  </div>

                  <div className="solar-day-detail">
                    <Clock size={15} />
                    <span>{formatDuration(day.sunshine_duration)} sunshine</span>
                  </div>

                  <div className="solar-sun-times">
                    <div>
                      <Sunrise size={17} />
                      <span>Sunrise</span>
                      <strong>{day.sunrise?.slice(11, 16) || "—"}</strong>
                    </div>

                    <div>
                      <Sunset size={17} />
                      <span>Sunset</span>
                      <strong>{day.sunset?.slice(11, 16) || "—"}</strong>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="solar-info-panel">
            <div className="solar-info-icon">
              <Sun size={22} />
            </div>
            <div>
              <h3>Understanding Solar Monitoring</h3>
              <p>
                Solar radiation indicates the sunlight energy reaching a
                location. Higher radiation generally means more sunlight is
                available for solar energy systems. Actual electricity
                generation depends on panel capacity, orientation, shading
                and system efficiency.
              </p>
              <span>Source: {data.source}</span>
              <span>{data.data_type}</span>
              <span>{data.note}</span>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default SolarMonitoring;
