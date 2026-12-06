
import { useState } from "react";
import {
  Leaf, Wind, Droplets, Cloud, Trees, Recycle,
  Sun, Waves, MapPin, RefreshCw, Globe, Lightbulb,
  Search
} from "lucide-react";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip
} from "recharts";

import "./Sustainability.css";

const API = "http://127.0.0.1:5000";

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

const coastalCities = {
  "Tamil Nadu": ["Chennai", "Thoothukudi", "Nagapattinam", "Rameswaram"],
  Kerala: ["Kochi", "Kozhikode", "Alappuzha"],
  Karnataka: ["Mangaluru", "Karwar", "Udupi"],
  Goa: ["Panaji", "Vasco da Gama"],
  Maharashtra: ["Mumbai", "Ratnagiri", "Alibaug"],
  Gujarat: ["Surat", "Porbandar", "Dwarka"],
  "Andhra Pradesh": ["Visakhapatnam", "Kakinada", "Nellore"],
  Odisha: ["Puri", "Paradip", "Gopalpur"],
  "West Bengal": ["Digha"]
};

const metricConfig = [
  { key: "air", title: "Air Quality", icon: Wind, color: "green" },
  { key: "water", title: "Water Resources", icon: Droplets, color: "blue" },
  { key: "weather", title: "Weather Conditions", icon: Cloud, color: "purple" },
  { key: "carbon", title: "Atmospheric CO₂", icon: Globe, color: "orange" },
  { key: "forest", title: "Forest Coverage", icon: Trees, color: "green" },
  { key: "waste", title: "Waste Management", icon: Recycle, color: "purple" },
  { key: "solar", title: "Solar Potential", icon: Sun, color: "orange" },
  { key: "ocean", title: "Ocean Conditions", icon: Waves, color: "blue" }
];

function Sustainability() {
  const [state, setState] = useState("");
  const [city, setCity] = useState("");
  const [data, setData] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState("");

  const isCoastal = coastalCities[state]?.includes(city);

  const fetchEndpoint = async (url) => {
    try {
      const response = await fetch(url);
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || result.message || "Data unavailable");
      }

      return { data: result, error: null };
    } catch (err) {
      return { data: null, error: err.message };
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();

    if (!state || !city) return;

    setLoading(true);
    setError("");
    setData({});
    setLastUpdated("");

    const query =
      `city=${encodeURIComponent(city)}&state=${encodeURIComponent(state)}`;

    const requests = {
      air: fetchEndpoint(`${API}/api/air-quality?${query}`),
      water: fetchEndpoint(`${API}/api/water-monitoring?${query}`),
      weather: fetchEndpoint(`${API}/api/weather-monitoring?${query}`),
      carbon: fetchEndpoint(`${API}/api/carbon-monitoring`),
      forest: fetchEndpoint(`${API}/api/forest-monitoring`),
      waste: fetchEndpoint(`${API}/api/waste-management`),
      solar: fetchEndpoint(`${API}/api/solar-monitoring?${query}`),
      ocean: isCoastal
        ? fetchEndpoint(`${API}/api/ocean-monitoring?${query}`)
        : Promise.resolve({
            data: null,
            error: "This location is not in the coastal city list."
          })
    };

    try {
      const results = await Promise.all(
        Object.entries(requests).map(async ([key, promise]) => [
          key,
          await promise
        ])
      );

      const resultData = Object.fromEntries(results);
      setData(resultData);

      const failed = results.filter(
        ([key, result]) => key !== "ocean" && result.error
      );

      if (failed.length === results.length - 1) {
        setError("Unable to retrieve environmental data. Please check your backend connection.");
      }

      setLastUpdated(new Date().toLocaleTimeString());
    } catch {
      setError("Unable to retrieve environmental information.");
    } finally {
      setLoading(false);
    }
  };

  const getMetrics = () => {
    const air = data.air?.data;
    const water = data.water?.data;
    const weather = data.weather?.data;
    const carbon = data.carbon?.data;
    const forest = data.forest?.data;
    const waste = data.waste?.data;
    const solar = data.solar?.data;
    const ocean = data.ocean?.data;

    const aqi = air?.current?.us_aqi ?? air?.aqi;

    return {
      air: {
        value: aqi ?? "Unavailable",
        detail: air?.condition || "Air Quality Index",
        scope: "Selected city"
      },
      water: {
        value: water?.rainfall_last_24_hours != null
          ? `${water.rainfall_last_24_hours} mm`
          : "Unavailable",
        detail: "Rainfall in last 24 hours",
        scope: "Selected city"
      },
      weather: {
        value: weather?.current?.temperature_2m != null
          ? `${weather.current.temperature_2m} °C`
          : "Unavailable",
        detail: "Current temperature",
        scope: "Selected city"
      },
      carbon: {
        value: carbon?.latest?.co2 != null
          ? `${carbon.latest.co2} ppm`
          : "Unavailable",
        detail: "Global atmospheric CO₂ average",
        scope: "Global"
      },
      forest: {
        value: forest?.latest?.forest_percent != null
          ? `${forest.latest.forest_percent}%`
          : "Unavailable",
        detail: "Forest area as a share of land area",
        scope: "India"
      },
      waste: {
        value: waste?.latest?.value != null
          ? `${waste.latest.value} ${waste.latest.unit || ""}`
          : "Unavailable",
        detail: "Municipal waste indicator",
        scope: "India"
      },
      solar: {
        value: solar?.latest?.solar_radiation != null
          ? `${solar.latest.solar_radiation} W/m²`
          : "Unavailable",
        detail: "Latest solar radiation estimate",
        scope: "Selected city"
      },
      ocean: {
        value: ocean?.latest?.wave_height != null
          ? `${ocean.latest.wave_height} m`
          : "Unavailable",
        detail: "Latest forecast wave height",
        scope: "Coastal location"
      }
    };
  };

  const getRecommendations = () => {
    const recommendations = [];
    const air = data.air?.data;
    const water = data.water?.data;
    const solar = data.solar?.data;
    const carbon = data.carbon?.data;
    const forest = data.forest?.data;

    const aqi = air?.current?.us_aqi ?? air?.aqi;

    if (aqi != null) {
      if (aqi > 100) {
        recommendations.push(
          "Air quality needs attention. Support cleaner transport and reduce local pollution sources."
        );
      } else {
        recommendations.push(
          "Current air quality is within the good-to-moderate range. Continue supporting clean transport."
        );
      }
    }

    if (water?.rainfall_last_24_hours != null) {
      if (water.rainfall_last_24_hours < 1) {
        recommendations.push(
          "Recent rainfall is low. Use water carefully and consider rainwater harvesting."
        );
      } else {
        recommendations.push(
          "Review recent rainfall information when planning local water conservation."
        );
      }
    }

    if (solar?.latest?.solar_radiation != null) {
      recommendations.push(
        "Use the available solar radiation information to explore renewable energy opportunities."
      );
    }

    if (carbon?.latest?.co2 != null) {
      recommendations.push(
        "Global atmospheric CO₂ remains an important climate indicator. Support energy efficiency and lower-emission choices."
      );
    }

    if (forest?.latest?.forest_percent != null) {
      recommendations.push(
        "Protect existing green spaces and support forest conservation."
      );
    }

    if (recommendations.length === 0) {
      recommendations.push(
        "Environmental data is unavailable. Check the backend connection and search again."
      );
    }

    return recommendations;
  };

  const metrics = getMetrics();
  const carbonHistory = data.carbon?.data?.historical || [];

  return (
    <div className="sustainability-page">

      <div className="sustainability-header">
        <div>
          <span className="sustainability-tag">
            ECOPULSE • ENVIRONMENTAL PERFORMANCE
          </span>
          <h2>Sustainability Dashboard</h2>
          <p>
            A combined view of environmental conditions and sustainability indicators.
          </p>
        </div>

        <button
          className="sustainability-refresh"
          onClick={handleSearch}
          disabled={loading || !state || !city}
        >
          <RefreshCw size={16} />
          {loading ? "Updating..." : "Refresh Data"}
        </button>
      </div>

      <section className="sustainability-location">
        <div className="sustainability-location-heading">
          <MapPin size={19} />
          <div>
            <h3>Select Your Location</h3>
            <p>Choose a state and monitoring city</p>
          </div>
        </div>

        <form
          className="sustainability-location-fields"
          onSubmit={handleSearch}
        >
          <div>
            <label>STATE / UNION TERRITORY</label>
            <select
              value={state}
              onChange={(e) => {
                setState(e.target.value);
                setCity("");
                setData({});
                setError("");
                setLastUpdated("");
              }}
              required
            >
              <option value="">Select State / UT</option>
              {Object.keys(locations).sort().map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
          </div>

          <div>
            <label>CITY / MONITORING LOCATION</label>
            <select
              value={city}
              onChange={(e) => {
                setCity(e.target.value);
                setData({});
                setError("");
                setLastUpdated("");
              }}
              disabled={!state}
              required
            >
              <option value="">
                {state ? "Select City" : "Select state first"}
              </option>
              {state && locations[state].map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            disabled={loading || !state || !city}
          >
            {loading ? (
              <><RefreshCw size={17} className="sustainability-spin" /> Loading...</>
            ) : (
              <><Search size={17} /> Search Location</>
            )}
          </button>
        </form>

        {data.air?.data?.location && (
          <div className="sustainability-selected-location">
            <MapPin size={16} />
            Selected location:
            <strong>
              {data.air.data.location.city}, {data.air.data.location.state}
            </strong>
          </div>
        )}
      </section>

      {error && (
        <div className="sustainability-error-banner">{error}</div>
      )}

      {!Object.keys(data).length && !loading && (
        <div className="sustainability-empty">
          <Leaf size={42} />
          <h3>No Location Selected</h3>
          <p>
            Select a state and city above to view the environmental indicators.
          </p>
        </div>
      )}

      {loading && (
        <div className="sustainability-empty">
          <RefreshCw size={35} className="sustainability-spin" />
          <h3>Fetching Environmental Data</h3>
          <p>Connecting to the EcoPulse monitoring services...</p>
        </div>
      )}

      {Object.keys(data).length > 0 && !loading && (
        <>
          <div className="sustainability-overview">
            <div>
              <Leaf size={22} />
              <div>
                <h3>Environmental Performance</h3>
                <p>
                  Live information for {city}, {state}, with national and global indicators.
                </p>
              </div>
            </div>
            <span>{lastUpdated ? `Updated ${lastUpdated}` : "Data retrieved"}</span>
          </div>

          <section className="sustainability-section">
            <div className="sustainability-section-title">
              <div>
                <h3>Environmental Indicators</h3>
                <p>Latest available information from connected monitoring modules.</p>
              </div>
              <span>08 INDICATORS</span>
            </div>

            <div className="sustainability-metrics">
              {metricConfig.map((metric) => {
                const Icon = metric.icon;
                const result = data[metric.key];
                const item = metrics[metric.key];

                return (
                  <div
                    className={`sustainability-metric-card ${metric.color}`}
                    key={metric.key}
                  >
                    <div className="sustainability-metric-top">
                      <span>{metric.title}</span>
                      <Icon size={22} />
                    </div>

                    <h3>{item.value}</h3>
                    <p>{item.detail}</p>

                    <div className="sustainability-metric-footer">
                      <span>{item.scope}</span>
                      <span className={result?.error ? "metric-unavailable" : ""}>
                        {result?.error
                          ? "Unavailable"
                          : result?.data
                            ? "Data received"
                            : "Unavailable"}
                      </span>
                    </div>

                    {result?.error && (
                      <p className="sustainability-error">{result.error}</p>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          <section className="sustainability-section">
            <div className="sustainability-section-title">
              <div>
                <h3>Carbon Trend</h3>
                <p>Historical global atmospheric CO₂ measurements.</p>
              </div>
              <span>GLOBAL DATA</span>
            </div>

            <div className="sustainability-chart-card">
              {carbonHistory.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={carbonHistory}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#294456" />
                    <XAxis
                      dataKey="date"
                      stroke="#91aabd"
                      tick={{ fontSize: 11 }}
                      interval="preserveStartEnd"
                    />
                    <YAxis stroke="#91aabd" tick={{ fontSize: 11 }} />
                    <Tooltip
                      contentStyle={{
                        background: "#10283b",
                        border: "1px solid #34536a",
                        borderRadius: "9px",
                        color: "#ffffff"
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="co2"
                      name="CO₂"
                      stroke="#f0a75b"
                      strokeWidth={2.5}
                      dot={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="sustainability-empty">
                  Carbon history is currently unavailable.
                </div>
              )}

              <p className="sustainability-chart-note">
                Source: NOAA Global Monitoring Laboratory. This is a global average,
                not a city-level emissions measurement.
              </p>
            </div>
          </section>

          <section className="sustainability-section">
            <div className="sustainability-section-title">
              <div>
                <h3>Smart Sustainability Recommendations</h3>
                <p>Suggestions based on the available environmental indicators.</p>
              </div>
              <Lightbulb size={23} />
            </div>

            <div className="sustainability-recommendations">
              {getRecommendations().map((recommendation, index) => (
                <div className="sustainability-recommendation" key={index}>
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <p>{recommendation}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="sustainability-section">
            <div className="sustainability-section-title">
              <div>
                <h3>Sustainable Development Goals</h3>
                <p>Global goals connected to the environmental indicators.</p>
              </div>
            </div>

            <div className="sustainability-sdg-grid">
              <div><strong>06</strong><span>Clean Water</span></div>
              <div><strong>07</strong><span>Clean Energy</span></div>
              <div><strong>11</strong><span>Sustainable Cities</span></div>
              <div><strong>12</strong><span>Responsible Consumption</span></div>
              <div><strong>13</strong><span>Climate Action</span></div>
              <div><strong>14</strong><span>Life Below Water</span></div>
              <div><strong>15</strong><span>Life on Land</span></div>
            </div>
          </section>

          <div className="sustainability-footer">
            <Leaf size={20} />
            <p>
              EcoPulse combines environmental information from multiple sources.
              Each indicator retains its original geographical scope and data limitations.
            </p>
          </div>
        </>
      )}

    </div>
  );
}

export default Sustainability;
