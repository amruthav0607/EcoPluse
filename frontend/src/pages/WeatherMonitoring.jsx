
import { useEffect, useState } from "react";
import {
  Cloud, CloudRain, Sun, CloudSun, CloudFog,
  CloudDrizzle, CloudSnow, Wind, Droplets, Thermometer,
  MapPin, RefreshCw, CloudLightning
} from "lucide-react";
import {
  ResponsiveContainer, ComposedChart, Area, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend
} from "recharts";
import "./WeatherMonitoring.css";

const stateCities = {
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

function getWeather(code) {
  if (code === 0) return { label: "Clear Sky", icon: Sun };
  if (code === 1) return { label: "Mainly Clear", icon: CloudSun };
  if (code === 2) return { label: "Partly Cloudy", icon: CloudSun };
  if (code === 3) return { label: "Overcast", icon: Cloud };
  if ([45, 48].includes(code)) return { label: "Fog", icon: CloudFog };
  if ([51, 53, 55, 56, 57].includes(code))
    return { label: "Drizzle", icon: CloudDrizzle };
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code))
    return { label: "Rain", icon: CloudRain };
  if ([71, 73, 75, 77, 85, 86].includes(code))
    return { label: "Snow", icon: CloudSnow };
  if ([95, 96, 99].includes(code))
    return { label: "Thunderstorm", icon: CloudLightning };
  return { label: "Weather Data", icon: Cloud };
}

function formatHour(value) {
  if (!value) return "--";
  return new Date(value).toLocaleTimeString("en-IN", {
    hour: "numeric",
    hour12: true
  });
}

function formatDay(value) {
  return new Date(`${value}T00:00:00`).toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short"
  });
}

function WeatherMonitoring() {
  const [state, setState] = useState("Karnataka");
  const [city, setCity] = useState("Bengaluru");
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchWeather = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `http://127.0.0.1:5000/api/weather-monitoring?city=${encodeURIComponent(city)}&state=${encodeURIComponent(state)}`
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Unable to retrieve weather data.");
      }

      setWeather(result);
    } catch (err) {
      setError(err.message || "Unable to connect to the weather service.");
      setWeather(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWeather();
  }, [city, state]);

  const current = weather?.current;
  const condition = current ? getWeather(current.weather_code) : getWeather(-1);
  const CurrentIcon = condition.icon;

  const hourlyData = (weather?.hourly || [])
    .filter((item) => item.time >= (current?.time || ""))
    .slice(0, 24)
    .map((item) => ({
      ...item,
      hour: formatHour(item.time)
    }));

  const today = current?.time?.slice(0, 10);
  const forecast = (weather?.daily || [])
    .filter((item) => item.date >= (today || ""))
    .slice(0, 5);

  return (
    <div className="weather-page">
      <div className="weather-heading">
        <div>
          <span className="weather-eyebrow">ENVIRONMENTAL CONDITIONS</span>
          <h2>Weather Monitoring</h2>
          <p>Monitor current atmospheric conditions and upcoming weather forecasts.</p>
        </div>
        <button className="weather-refresh" onClick={fetchWeather} disabled={loading}>
          <RefreshCw size={16} className={loading ? "weather-spin" : ""} />
          Refresh
        </button>
      </div>

      <div className="weather-filter-panel">
        <div className="weather-location-label">
          <MapPin size={18} />
          <span>Select Monitoring Location</span>
        </div>

        <div className="weather-selects">
          <select
            value={state}
            onChange={(e) => {
              const nextState = e.target.value;
              setState(nextState);
              setCity(stateCities[nextState][0]);
            }}
          >
            {Object.keys(stateCities).map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>

          <select value={city} onChange={(e) => setCity(e.target.value)}>
            {stateCities[state].map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <div className="weather-error">
          {error}
          <button onClick={fetchWeather}>Try Again</button>
        </div>
      )}

      {loading && !weather && (
        <div className="weather-loading">Loading weather information...</div>
      )}

      {weather && current && (
        <>
          <section className="weather-current-panel">
            <div className="weather-current-main">
              <div>
                <span className="weather-current-label">CURRENT WEATHER</span>
                <h3>{weather.location.city}, {weather.location.state}</h3>
                <div className="weather-temperature">
                  {Number(current.temperature_2m).toFixed(1)}°
                  <span>C</span>
                </div>
                <p className="weather-condition">{condition.label}</p>
                <p className="weather-updated">
                  Updated: {new Date(current.time).toLocaleString("en-IN")}
                </p>
              </div>
              <div className="weather-main-icon">
                <CurrentIcon size={82} strokeWidth={1.4} />
              </div>
            </div>

            <div className="weather-current-details">
              <div>
                <Thermometer size={19} />
                <span>Feels Like</span>
                <strong>{current.apparent_temperature}°C</strong>
              </div>
              <div>
                <Droplets size={19} />
                <span>Humidity</span>
                <strong>{current.relative_humidity_2m}%</strong>
              </div>
              <div>
                <Wind size={19} />
                <span>Wind Speed</span>
                <strong>{current.wind_speed_10m} km/h</strong>
              </div>
              <div>
                <CloudRain size={19} />
                <span>Precipitation</span>
                <strong>{current.precipitation} mm</strong>
              </div>
            </div>
          </section>

          <section className="weather-section">
            <div className="weather-section-heading">
              <div>
                <h3>Hourly Weather Trends</h3>
                <p>Temperature and precipitation probability over the next 24 hours</p>
              </div>
            </div>

            <div className="weather-chart-card">
              {hourlyData.length > 0 ? (
                <ResponsiveContainer width="100%" height={320}>
                  <ComposedChart data={hourlyData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#26394a" />
                    <XAxis dataKey="hour" stroke="#91a7b8" tick={{ fontSize: 11 }} />
                    <YAxis yAxisId="temperature" stroke="#f6b95b" />
                    <YAxis yAxisId="rain" orientation="right" stroke="#55c8ed" />
                    <Tooltip
                      contentStyle={{
                        background: "#101e2c",
                        border: "1px solid #29445a",
                        borderRadius: "10px",
                        color: "#fff"
                      }}
                    />
                    <Legend />
                    <Area
                      yAxisId="rain"
                      type="monotone"
                      dataKey="precipitation_probability"
                      name="Rain Probability (%)"
                      stroke="#55c8ed"
                      fill="#55c8ed"
                      fillOpacity={0.12}
                    />
                    <Line
                      yAxisId="temperature"
                      type="monotone"
                      dataKey="temperature"
                      name="Temperature (°C)"
                      stroke="#f6b95b"
                      strokeWidth={3}
                      dot={false}
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              ) : (
                <p className="weather-empty">Hourly data is not available.</p>
              )}
            </div>
          </section>

          <section className="weather-section">
            <div className="weather-section-heading">
              <div>
                <h3>5-Day Weather Forecast</h3>
                <p>Expected weather conditions for the coming days</p>
              </div>
            </div>

            <div className="weather-forecast-grid">
              {forecast.map((day) => {
                const dayCondition = getWeather(day.weather_code);
                const DayIcon = dayCondition.icon;

                return (
                  <div className="weather-forecast-card" key={day.date}>
                    <span className="weather-forecast-date">{formatDay(day.date)}</span>
                    <DayIcon size={34} />
                    <strong>{dayCondition.label}</strong>
                    <div className="weather-forecast-temperatures">
                      <span>{day.temperature_max}°</span>
                      <span>{day.temperature_min}°</span>
                    </div>
                    <div className="weather-forecast-info">
                      <span><Droplets size={14} /> {day.precipitation_probability}%</span>
                      <span><Wind size={14} /> {day.wind_speed_max} km/h</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <div className="weather-data-note">
            <Cloud size={18} />
            <p>
              <strong>Data source:</strong> {weather.source}. These are model-based
              weather estimates and forecasts, not direct readings from a local
              weather station.
            </p>
          </div>
        </>
      )}
    </div>
  );
}

export default WeatherMonitoring;
