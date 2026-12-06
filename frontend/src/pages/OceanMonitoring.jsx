
import { useEffect, useState } from "react";
import {
  Waves,
  Compass,
  Clock,
  Wind,
  RefreshCw,
  MapPin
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

import "./OceanMonitoring.css";

const coastalLocations = {
  "Tamil Nadu": [
    "Chennai",
    "Thoothukudi",
    "Nagapattinam",
    "Rameswaram"
  ],
  Kerala: [
    "Kochi",
    "Kozhikode",
    "Alappuzha"
  ],
  Karnataka: [
    "Mangaluru",
    "Karwar",
    "Udupi"
  ],
  Goa: [
    "Panaji",
    "Vasco da Gama"
  ],
  Maharashtra: [
    "Mumbai",
    "Ratnagiri",
    "Alibaug"
  ],
  Gujarat: [
    "Surat",
    "Porbandar",
    "Dwarka"
  ],
  "Andhra Pradesh": [
    "Visakhapatnam",
    "Kakinada",
    "Nellore"
  ],
  Odisha: [
    "Puri",
    "Paradip",
    "Gopalpur"
  ],
  "West Bengal": [
    "Digha"
  ]
};

function OceanMonitoring() {
  const [state, setState] = useState("Tamil Nadu");
  const [city, setCity] = useState("Chennai");

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const cities = coastalLocations[state];

  const fetchOceanData = async () => {
    try {
      setLoading(true);
      setError("");
      setData(null);

      const response = await fetch(
        `http://127.0.0.1:5000/api/ocean-monitoring?city=${encodeURIComponent(city)}&state=${encodeURIComponent(state)}`
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || "Unable to retrieve ocean data."
        );
      }

      if (!result.hourly || result.hourly.length === 0) {
        throw new Error("Marine data is unavailable for this location.");
      }

      setData(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOceanData();
  }, []);

  const handleStateChange = (e) => {
    const selectedState = e.target.value;
    setState(selectedState);
    setCity(coastalLocations[selectedState][0]);
    setData(null);
  };

  const latest = data?.latest || {};

  const chartData = (data?.hourly || []).map((item) => ({
    time: item.time?.slice(11, 16),
    waveHeight: item.wave_height
  }));

  const formatValue = (value, decimals = 2) =>
    value === null || value === undefined
      ? "N/A"
      : Number(value).toFixed(decimals);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchOceanData();
  };

  return (
    <div className="ocean-page">

      <div className="ocean-heading">
        <div>
          <span className="ocean-tag">MARINE ENVIRONMENT</span>
          <h2>Ocean Monitoring</h2>
          <p>Explore ocean conditions across India's coastal regions.</p>
        </div>

        <button
          className="ocean-refresh"
          onClick={fetchOceanData}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <form className="ocean-location" onSubmit={handleSearch}>

        <div className="ocean-location-title">
          <MapPin size={18} />
          <span>Select Coastal Location</span>
        </div>

        <p className="ocean-location-description">
          Only coastal states and coastal cities are available
          for marine monitoring.
        </p>

        <div className="ocean-location-fields">

          <div>
            <label>Coastal State</label>

            <select
              value={state}
              onChange={handleStateChange}
            >
              {Object.keys(coastalLocations).map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label>Coastal City</label>

            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
            >
              {cities.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <button type="submit" disabled={loading}>
            View Ocean Data
          </button>

        </div>
      </form>

      {loading && (
        <div className="ocean-message">
          Loading marine conditions...
        </div>
      )}

      {error && (
        <div className="ocean-error">
          {error}
        </div>
      )}

      {data && !loading && (
        <>

          <div className="ocean-location-info">
            <MapPin size={16} />
            {data.location.city}, {data.location.state}
          </div>

          <div className="ocean-stats">

            <div className="ocean-card">
              <div className="ocean-card-top">
                <span>Wave Height</span>
                <Waves />
              </div>
              <h3>
                {formatValue(latest.wave_height)}
                <small> m</small>
              </h3>
              <p>Forecast wave height</p>
            </div>

            <div className="ocean-card">
              <div className="ocean-card-top">
                <span>Wave Direction</span>
                <Compass />
              </div>
              <h3>
                {formatValue(latest.wave_direction, 0)}
                <small> °</small>
              </h3>
              <p>Wave travel direction</p>
            </div>

            <div className="ocean-card">
              <div className="ocean-card-top">
                <span>Wave Period</span>
                <Clock />
              </div>
              <h3>
                {formatValue(latest.wave_period)}
                <small> sec</small>
              </h3>
              <p>Time between waves</p>
            </div>

            <div className="ocean-card">
              <div className="ocean-card-top">
                <span>Wind Wave Height</span>
                <Wind />
              </div>
              <h3>
                {formatValue(latest.wind_wave_height)}
                <small> m</small>
              </h3>
              <p>Wind-generated waves</p>
            </div>

          </div>

          <div className="ocean-chart-card">

            <div className="ocean-chart-heading">
              <div>
                <h3>Hourly Wave Activity</h3>
                <p>Forecast wave height over the next three days</p>
              </div>

              <span>METRES</span>
            </div>

            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={320}>
                <AreaChart data={chartData}>

                  <defs>
                    <linearGradient
                      id="oceanGradient"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="5%"
                        stopColor="#22c5d9"
                        stopOpacity={0.4}
                      />
                      <stop
                        offset="95%"
                        stopColor="#22c5d9"
                        stopOpacity={0.02}
                      />
                    </linearGradient>
                  </defs>

                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#263b4c"
                  />

                  <XAxis
                    dataKey="time"
                    stroke="#8ca5b8"
                    tick={{ fontSize: 11 }}
                    interval={5}
                  />

                  <YAxis
                    stroke="#8ca5b8"
                    tick={{ fontSize: 11 }}
                  />

                  <Tooltip
                    contentStyle={{
                      background: "#102536",
                      border: "1px solid #28516a",
                      borderRadius: "10px",
                      color: "#ffffff"
                    }}
                  />

                  <Area
                    type="monotone"
                    dataKey="waveHeight"
                    name="Wave Height"
                    stroke="#22c5d9"
                    strokeWidth={2.5}
                    fill="url(#oceanGradient)"
                    connectNulls
                  />

                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <p className="ocean-message">
                No hourly chart data available.
              </p>
            )}

          </div>

          <div className="ocean-secondary">

            <div className="ocean-secondary-card">
              <span>Swell Wave Height</span>
              <h3>{formatValue(latest.swell_wave_height)} m</h3>
              <p>
                Waves travelling away from their generating area.
              </p>
            </div>

            <div className="ocean-secondary-card">
              <span>Monitoring Location</span>
              <h3>{data.location.city}</h3>
              <p>
                Latitude: {formatValue(data.location.latitude, 4)}
                <br />
                Longitude: {formatValue(data.location.longitude, 4)}
              </p>
            </div>

          </div>

          <div className="ocean-source">
            <h3>Data Information</h3>
            <p><strong>Source:</strong> {data.source}</p>
            <p><strong>Data type:</strong> {data.data_type}</p>
            <p>{data.note}</p>
          </div>

        </>
      )}

    </div>
  );
}

export default OceanMonitoring;
