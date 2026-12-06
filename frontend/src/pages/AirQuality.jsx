
import { useState } from "react";

import {
  Wind,
  MapPin,
  Search,
  Activity,
  Gauge,
  Cloud,
  Droplets,
  Info,
  RefreshCw
} from "lucide-react";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from "recharts";

import "./AirQuality.css";

const API_URL = "http://127.0.0.1:5000/api/air-quality";

const locations = {
  "Andhra Pradesh": ["Amaravati", "Visakhapatnam", "Vijayawada", "Tirupati"],
  "Arunachal Pradesh": ["Itanagar", "Naharlagun"],
  Assam: ["Guwahati", "Dibrugarh", "Silchar"],
  Bihar: ["Patna", "Gaya", "Muzaffarpur"],
  Chhattisgarh: ["Raipur", "Bhilai", "Bilaspur"],
  Goa: ["Panaji", "Margao", "Vasco da Gama"],
  Gujarat: ["Ahmedabad", "Surat", "Vadodara", "Rajkot"],
  Haryana: ["Gurugram", "Faridabad", "Hisar", "Panipat"],
  "Himachal Pradesh": ["Shimla", "Manali", "Dharamshala"],
  Jharkhand: ["Ranchi", "Jamshedpur", "Dhanbad"],
  Karnataka: ["Bengaluru", "Mysuru", "Mangaluru", "Hubballi", "Kalaburagi"],
  Kerala: ["Thiruvananthapuram", "Kochi", "Kozhikode", "Thrissur"],
  "Madhya Pradesh": ["Bhopal", "Indore", "Gwalior", "Jabalpur"],
  Maharashtra: ["Mumbai", "Pune", "Nagpur", "Nashik", "Thane"],
  Manipur: ["Imphal"],
  Meghalaya: ["Shillong", "Tura"],
  Mizoram: ["Aizawl"],
  Nagaland: ["Kohima", "Dimapur"],
  Odisha: ["Bhubaneswar", "Cuttack", "Rourkela"],
  Punjab: ["Amritsar", "Ludhiana", "Jalandhar", "Patiala"],
  Rajasthan: ["Jaipur", "Jodhpur", "Udaipur", "Kota"],
  Sikkim: ["Gangtok"],
  "Tamil Nadu": ["Chennai", "Coimbatore", "Madurai", "Salem", "Trichy"],
  Telangana: ["Hyderabad", "Warangal", "Nizamabad"],
  Tripura: ["Agartala"],
  "Uttar Pradesh": ["Lucknow", "Kanpur", "Noida", "Agra", "Varanasi"],
  Uttarakhand: ["Dehradun", "Haridwar", "Rishikesh"],
  "West Bengal": ["Kolkata", "Howrah", "Durgapur", "Siliguri"],
  "Andaman and Nicobar Islands": ["Port Blair"],
  Chandigarh: ["Chandigarh"],
  "Dadra and Nagar Haveli and Daman and Diu": ["Daman", "Silvassa"],
  Delhi: ["New Delhi"],
  "Jammu and Kashmir": ["Srinagar", "Jammu"],
  Ladakh: ["Leh", "Kargil"],
  Lakshadweep: ["Kavaratti"],
  Puducherry: ["Puducherry"]
};

function getAqiStatus(value) {
  if (value === null || value === undefined) return "Unavailable";
  if (value <= 50) return "Good";
  if (value <= 100) return "Moderate";
  if (value <= 150) return "Unhealthy for Sensitive Groups";
  if (value <= 200) return "Unhealthy";
  if (value <= 300) return "Very Unhealthy";
  return "Hazardous";
}

function AirQuality() {
  const [state, setState] = useState("");
  const [city, setCity] = useState("");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSearch = async (e) => {
    e.preventDefault();

    if (!state || !city) {
      setError("Please select both state and city.");
      return;
    }

    setLoading(true);
    setError("");
    setData(null);

    try {
      const url = `${API_URL}?city=${encodeURIComponent(city)}&state=${encodeURIComponent(state)}`;

      const response = await fetch(url);
      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || result.message || "Unable to retrieve air quality data."
        );
      }

      if (result.error) {
        throw new Error(result.error);
      }

      setData(result);
    } catch (err) {
      setError(err.message || "Could not connect to the EcoPulse backend.");
    } finally {
      setLoading(false);
    }
  };

  // Support both backend response formats
  const current = data?.current || data || {};

  const aqi = current.us_aqi ?? current.aqi ?? null;
  const pm25 = current.pm2_5 ?? current.pm25 ?? null;
  const pm10 = current.pm10 ?? null;

  const condition =
    current.condition || getAqiStatus(aqi);

  const hourlyData = (data?.hourly || []).map((item) => ({
    ...item,
    aqi: item.aqi ?? item.us_aqi ?? null,
    pm25: item.pm25 ?? item.pm2_5 ?? null,
    pm10: item.pm10 ?? null
  }));

  const formatValue = (value) => {
    if (value === null || value === undefined) return "--";
    return Number(value).toLocaleString("en-IN", {
      maximumFractionDigits: 2
    });
  };

  return (
    <div className="air-page">

      {/* HEADER */}

      <section className="air-hero">
        <div>
          <span className="air-eyebrow">
            <Wind size={16} />
            ENVIRONMENTAL INTELLIGENCE
          </span>

          <h2>Air Quality Monitoring</h2>

          <p>
            Explore air pollution information and monitor
            atmospheric conditions across India.
          </p>
        </div>

        <div className="air-hero-symbol">
          <Wind size={66} strokeWidth={1.3} />
        </div>
      </section>

      {/* LOCATION SELECTION */}

      <section className="air-location-panel">

        <div className="air-panel-title">
          <div className="air-icon-box">
            <MapPin size={21} />
          </div>

          <div>
            <h3>Select Your Location</h3>
            <p>Choose a state and monitoring city</p>
          </div>
        </div>

        <form className="air-location-form" onSubmit={handleSearch}>

          <div className="air-field">
            <label>STATE / UNION TERRITORY</label>

            <select
              value={state}
              onChange={(e) => {
                setState(e.target.value);
                setCity("");
                setData(null);
                setError("");
              }}
              required
            >
              <option value="">Select State / UT</option>

              {Object.keys(locations).sort().map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div className="air-field">
            <label>CITY / MONITORING LOCATION</label>

            <select
              value={city}
              onChange={(e) => {
                setCity(e.target.value);
                setData(null);
                setError("");
              }}
              disabled={!state}
              required
            >
              <option value="">
                {state ? "Select City" : "Select state first"}
              </option>

              {state &&
                locations[state].map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
            </select>
          </div>

          <button
            className="air-search-btn"
            type="submit"
            disabled={loading}
          >
            {loading ? (
              <>
                <RefreshCw size={18} className="air-spin" />
                Loading...
              </>
            ) : (
              <>
                <Search size={18} />
                Search Location
              </>
            )}
          </button>

        </form>

        {data && (
          <div className="air-selected-location">
            <MapPin size={17} />
            Selected location:
            <strong>
              {data.location?.city || city},{" "}
              {data.location?.state || state}
            </strong>
          </div>
        )}

      </section>

      {/* ERROR */}

      {error && (
        <div className="air-error">
          {error}
        </div>
      )}

      {/* METRIC CARDS */}

      <section className="air-metrics">

        <div className="air-metric-card">
          <div className="air-metric-icon">
            <Gauge />
          </div>

          <span>Air Quality Index</span>
          <strong>{formatValue(aqi)}</strong>
          <small>{data ? "US AQI" : "Search for readings"}</small>
        </div>

        <div className="air-metric-card">
          <div className="air-metric-icon">
            <Wind />
          </div>

          <span>PM2.5</span>
          <strong>{formatValue(pm25)}</strong>
          <small>µg/m³</small>
        </div>

        <div className="air-metric-card">
          <div className="air-metric-icon">
            <Cloud />
          </div>

          <span>PM10</span>
          <strong>{formatValue(pm10)}</strong>
          <small>µg/m³</small>
        </div>

        <div className="air-metric-card">
          <div className="air-metric-icon">
            <Droplets />
          </div>

          <span>Air Condition</span>
          <strong className="air-status-value">
            {data ? condition : "--"}
          </strong>
          <small>{data ? "Based on US AQI" : "Awaiting data"}</small>
        </div>

      </section>

      {/* AIR QUALITY GRAPH */}

      <section className="air-data-panel">

        <div className="air-data-heading">
          <div>
            <h3>
              <Activity size={20} />
              Air Quality Analysis
            </h3>

            <p>
              {data
                ? `${data.location?.city || city} · Hourly pollution analysis`
                : "Location-specific pollution analysis"}
            </p>
          </div>

          <span className="air-live-label">
            {data ? "DATA CONNECTED" : "AWAITING SEARCH"}
          </span>
        </div>

        {loading ? (
          <div className="air-chart-placeholder">
            <RefreshCw size={42} className="air-spin" />
            <h3>Fetching Air Quality Data</h3>
            <p>Connecting to the environmental data service...</p>
          </div>
        ) : hourlyData.length > 0 ? (
          <div className="air-chart">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={hourlyData}
                margin={{
                  top: 15,
                  right: 20,
                  left: 5,
                  bottom: 5
                }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#29445a"
                />

                <XAxis
                  dataKey="time"
                  stroke="#9bb0c3"
                  tick={{ fontSize: 11 }}
                />

                <YAxis
                  stroke="#9bb0c3"
                  tick={{ fontSize: 11 }}
                />

                <Tooltip
                  contentStyle={{
                    background: "#102b40",
                    border: "1px solid #31536b",
                    borderRadius: "10px",
                    color: "#ffffff"
                  }}
                />

                <Legend />

                <Line
                  type="monotone"
                  dataKey="aqi"
                  name="AQI"
                  stroke="#38bdf8"
                  strokeWidth={3}
                  dot={false}
                  connectNulls
                />

                <Line
                  type="monotone"
                  dataKey="pm25"
                  name="PM2.5"
                  stroke="#a78bfa"
                  strokeWidth={2}
                  dot={false}
                  connectNulls
                />

                <Line
                  type="monotone"
                  dataKey="pm10"
                  name="PM10"
                  stroke="#f59e0b"
                  strokeWidth={2}
                  dot={false}
                  connectNulls
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="air-chart-placeholder">
            <Activity size={42} />

            <h3>
              {error
                ? "Data Could Not Be Loaded"
                : "No Location Selected"}
            </h3>

            <p>
              {error
                ? "Check the backend connection and try again."
                : "Select a state and city above to view air quality readings and hourly analysis."}
            </p>
          </div>
        )}

      </section>

      {/* SOURCE INFORMATION */}

      {data && (
        <div className="air-note">
          <Info size={17} />

          <span>
            Source: {data.source || "Environmental data service"}.
            {data.note ||
              " Air quality readings are model-based estimates, not official CPCB station measurements."}
          </span>
        </div>
      )}

    </div>
  );
}

export default AirQuality;
