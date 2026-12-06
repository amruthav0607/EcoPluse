
import os
import csv
import io
import requests

from flask import Flask, jsonify, request
from flask_cors import CORS

from database import initialize_database
from database_routes import database_routes


# ------------------------------------------------
# APPLICATION CONFIGURATION
# ------------------------------------------------

app = Flask(__name__)

app.secret_key = os.environ.get(
    "SECRET_KEY",
    "ecopulse-local-development-key-change-before-deployment"
)

app.config.update(
    SESSION_COOKIE_HTTPONLY=True,
    SESSION_COOKIE_SAMESITE="None",
    SESSION_COOKIE_SECURE=True
)

CORS(
    app,
    supports_credentials=True,
    origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://ecopluse-omega.vercel.app"
    ]
)

initialize_database()
app.register_blueprint(database_routes)

TIMEOUT = 30


# ------------------------------------------------
# COMMON LOCATION FUNCTION
# ------------------------------------------------

def get_location(city, state):
    url = "https://geocoding-api.open-meteo.com/v1/search"

    params = {
        "name": city,
        "count": 10,
        "language": "en",
        "format": "json"
    }

    response = requests.get(url, params=params, timeout=TIMEOUT)
    response.raise_for_status()

    results = response.json().get("results", [])

    if not results:
        raise ValueError("Location not found.")

    for place in results:
        if (
            place.get("name", "").lower() == city.lower()
            and place.get("admin1", "").lower() == state.lower()
        ):
            return place

    for place in results:
        if place.get("name", "").lower() == city.lower():
            return place

    return results[0]


def get_city_state():
    city = request.args.get("city", "Bengaluru")
    state = request.args.get("state", "Karnataka")
    return city, state


# ------------------------------------------------
# HOME AND HEALTH
# ------------------------------------------------

@app.route("/")
def home():
    return jsonify({
        "message": "EcoPulse Environmental Monitoring API",
        "status": "running"
    })


@app.route("/api/health")
def health():
    return jsonify({
        "status": "healthy",
        "application": "EcoPulse"
    })


# ------------------------------------------------
# AIR QUALITY MONITORING
# ------------------------------------------------

@app.route("/api/air-quality")
def air_quality():
    try:
        city, state = get_city_state()
        location = get_location(city, state)

        url = "https://air-quality-api.open-meteo.com/v1/air-quality"

        params = {
            "latitude": location["latitude"],
            "longitude": location["longitude"],
            "hourly": "us_aqi,pm2_5,pm10",
            "current": "us_aqi,pm2_5,pm10",
            "timezone": "auto",
            "past_days": 1,
            "forecast_days": 1
        }

        response = requests.get(url, params=params, timeout=TIMEOUT)
        response.raise_for_status()
        data = response.json()

        current = data.get("current", {})
        hourly = data.get("hourly", {})

        graph_data = []
        times = hourly.get("time", [])

        for i, time in enumerate(times):
            graph_data.append({
                "time": time,
                "aqi": hourly.get("us_aqi", [])[i],
                "pm25": hourly.get("pm2_5", [])[i],
                "pm10": hourly.get("pm10", [])[i]
            })

        aqi = current.get("us_aqi")

        if aqi is None:
            condition = "Unavailable"
        elif aqi <= 50:
            condition = "Good"
        elif aqi <= 100:
            condition = "Moderate"
        elif aqi <= 150:
            condition = "Unhealthy for Sensitive Groups"
        elif aqi <= 200:
            condition = "Unhealthy"
        elif aqi <= 300:
            condition = "Very Unhealthy"
        else:
            condition = "Hazardous"

        return jsonify({
            "location": {
                "city": city,
                "state": state
            },
            "aqi": aqi,
            "pm25": current.get("pm2_5"),
            "pm10": current.get("pm10"),
            "condition": condition,
            "hourly": graph_data,
            "source": "Open-Meteo Air Quality API",
            "data_type": "Model-based atmospheric estimates",
            "note": "These are model-based estimates, not official CPCB station measurements."
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ------------------------------------------------
# WATER MONITORING
# ------------------------------------------------

@app.route("/api/water-monitoring")
def water_monitoring():
    try:
        city, state = get_city_state()
        location = get_location(city, state)

        url = "https://api.open-meteo.com/v1/forecast"

        params = {
            "latitude": location["latitude"],
            "longitude": location["longitude"],
            "hourly": "precipitation,soil_moisture_0_to_7cm",
            "current": "precipitation",
            "past_days": 1,
            "forecast_days": 1,
            "timezone": "auto"
        }

        response = requests.get(url, params=params, timeout=TIMEOUT)
        response.raise_for_status()
        data = response.json()

        hourly = data.get("hourly", {})
        times = hourly.get("time", [])
        rainfall = hourly.get("precipitation", [])
        moisture = hourly.get("soil_moisture_0_to_7cm", [])

        graph_data = []

        for i, time in enumerate(times):
            graph_data.append({
                "time": time,
                "precipitation": rainfall[i],
                "soil_moisture": moisture[i]
            })

        recent_rainfall = [
            value for value in rainfall[-24:]
            if value is not None
        ]

        rainfall_24 = round(sum(recent_rainfall), 2)
        latest_rainfall = rainfall[-1] if rainfall else None
        latest_moisture = moisture[-1] if moisture else None

        return jsonify({
            "location": {
                "city": city,
                "state": state
            },
            "latest_precipitation": latest_rainfall,
            "rainfall_last_24_hours": rainfall_24,
            "latest_soil_moisture": latest_moisture,
            "graph_data": graph_data,
            "source": "Open-Meteo Forecast API",
            "data_type": "Model-based precipitation and soil moisture estimates",
            "note": "Rainfall and soil moisture estimates are not direct river or drinking water quality measurements."
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ------------------------------------------------
# WEATHER MONITORING
# ------------------------------------------------

@app.route("/api/weather-monitoring")
def weather_monitoring():
    try:
        city, state = get_city_state()
        location = get_location(city, state)

        url = "https://api.open-meteo.com/v1/forecast"

        params = {
            "latitude": location["latitude"],
            "longitude": location["longitude"],
            "current": (
                "temperature_2m,relative_humidity_2m,"
                "apparent_temperature,precipitation,rain,"
                "weather_code,wind_speed_10m,wind_direction_10m"
            ),
            "hourly": (
                "temperature_2m,relative_humidity_2m,"
                "precipitation_probability,precipitation,"
                "wind_speed_10m,weather_code"
            ),
            "daily": (
                "weather_code,temperature_2m_max,"
                "temperature_2m_min,precipitation_sum,"
                "precipitation_probability_max,wind_speed_10m_max"
            ),
            "past_days": 1,
            "forecast_days": 5,
            "timezone": "auto"
        }

        response = requests.get(url, params=params, timeout=TIMEOUT)
        response.raise_for_status()
        data = response.json()

        hourly = data.get("hourly", {})
        daily = data.get("daily", {})

        hourly_data = []

        for i, time in enumerate(hourly.get("time", [])):
            hourly_data.append({
                "time": time,
                "temperature": hourly["temperature_2m"][i],
                "humidity": hourly["relative_humidity_2m"][i],
                "precipitation_probability": hourly["precipitation_probability"][i],
                "precipitation": hourly["precipitation"][i],
                "wind_speed": hourly["wind_speed_10m"][i],
                "weather_code": hourly["weather_code"][i]
            })

        daily_data = []

        for i, date in enumerate(daily.get("time", [])):
            daily_data.append({
                "date": date,
                "weather_code": daily["weather_code"][i],
                "temperature_max": daily["temperature_2m_max"][i],
                "temperature_min": daily["temperature_2m_min"][i],
                "precipitation": daily["precipitation_sum"][i],
                "precipitation_probability": daily["precipitation_probability_max"][i],
                "wind_speed": daily["wind_speed_10m_max"][i]
            })

        return jsonify({
            "location": {
                "city": city,
                "state": state
            },
            "current": data.get("current", {}),
            "hourly": hourly_data,
            "daily": daily_data,
            "units": data.get("current_units", {}),
            "timezone": data.get("timezone"),
            "source": "Open-Meteo Forecast API",
            "data_type": "Model-based weather observations and forecasts"
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ------------------------------------------------
# CARBON MONITORING
# ------------------------------------------------

@app.route("/api/carbon-monitoring")
def carbon_monitoring():
    try:
        url = "https://gml.noaa.gov/webdata/ccgg/trends/co2/co2_mm_gl.csv"

        response = requests.get(url, timeout=TIMEOUT)
        response.raise_for_status()

        content = "\n".join(
            line for line in response.text.splitlines()
            if not line.strip().startswith("#")
        )

        reader = csv.DictReader(io.StringIO(content))
        records = []

        for row in reader:
            row = {
                key.strip(): value.strip()
                for key, value in row.items()
                if key
            }

            try:
                year = int(row["year"])
                month = int(row["month"])
                average = float(row["average"])

                if average <= -90:
                    continue

                records.append({
                    "year": year,
                    "month": month,
                    "date": f"{year}-{month:02d}",
                    "co2": round(average, 2)
                })

            except (ValueError, KeyError, TypeError):
                continue

        if len(records) < 2:
            raise ValueError("CO2 records are unavailable.")

        latest = records[-1]
        previous = records[-2]

        return jsonify({
            "latest": latest,
            "previous_month": previous,
            "monthly_change": round(
                latest["co2"] - previous["co2"], 2
            ),
            "historical": records[-36:],
            "units": "ppm",
            "source": "NOAA Global Monitoring Laboratory",
            "data_type": "Globally averaged monthly atmospheric CO2 measurements",
            "note": "This is a global atmospheric CO2 average, not a city-specific carbon emission measurement."
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ------------------------------------------------
# FOREST MONITORING
# ------------------------------------------------

@app.route("/api/forest-monitoring")
def forest_monitoring():
    try:
        country = "IND"

        percent_url = (
            f"https://api.worldbank.org/v2/country/{country}/"
            "indicator/AG.LND.FRST.ZS"
        )

        area_url = (
            f"https://api.worldbank.org/v2/country/{country}/"
            "indicator/AG.LND.FRST.K2"
        )

        params = {
            "format": "json",
            "per_page": 100
        }

        percent_response = requests.get(
            percent_url, params=params, timeout=TIMEOUT
        )
        area_response = requests.get(
            area_url, params=params, timeout=TIMEOUT
        )

        percent_response.raise_for_status()
        area_response.raise_for_status()

        percent_data = percent_response.json()
        area_data = area_response.json()

        percent_records = {
            int(item["date"]): item["value"]
            for item in percent_data[1]
            if item.get("value") is not None
        }

        area_records = {
            int(item["date"]): item["value"]
            for item in area_data[1]
            if item.get("value") is not None
        }

        years = sorted(set(percent_records) & set(area_records))

        historical = []

        for year in years:
            historical.append({
                "year": year,
                "forest_percent": round(percent_records[year], 2),
                "forest_area": round(area_records[year], 2)
            })

        if len(historical) < 2:
            raise ValueError("Forest data is unavailable.")

        historical = historical[-30:]

        latest = historical[-1]
        previous = historical[-2]

        return jsonify({
            "latest": latest,
            "previous_year": previous,
            "percentage_change": round(
                latest["forest_percent"] - previous["forest_percent"], 2
            ),
            "area_change": round(
                latest["forest_area"] - previous["forest_area"], 2
            ),
            "historical": historical,
            "source": "World Bank Open Data",
            "data_type": "Annual country-level forest statistics",
            "note": "These are annual national statistics, not live satellite or city-level readings."
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ------------------------------------------------
# WASTE MANAGEMENT - RESPONSE PARSER
# ------------------------------------------------

def find_waste_records(data):
    found = []

    year_keys = [
        "timePeriod", "time_period", "timeperiod",
        "timePeriodStart", "time_period_start",
        "year", "time", "period"
    ]

    value_keys = [
        "value", "obsValue", "observationValue",
        "numericValue", "observation_value"
    ]

    series_keys = [
        "seriesDescription", "series_description",
        "series", "seriesName", "series_name"
    ]

    unit_keys = [
        "unitOfMeasurement", "unit_of_measurement",
        "unit", "units"
    ]

    def search(item):
        if isinstance(item, dict):
            year_value = None
            observation = None

            for key in year_keys:
                if item.get(key) is not None:
                    year_value = item[key]
                    break

            for key in value_keys:
                if item.get(key) is not None:
                    observation = item[key]
                    break

            if year_value is not None and observation is not None:
                try:
                    year = int(str(year_value)[:4])
                    value = float(str(observation).replace(",", ""))

                    if 1900 <= year <= 2100:
                        series = "Reported series"
                        unit = "%"

                        for key in series_keys:
                            if item.get(key):
                                series = str(item[key])
                                break

                        for key in unit_keys:
                            if item.get(key):
                                unit = str(item[key])
                                break

                        found.append({
                            "year": year,
                            "value": value,
                            "unit": unit,
                            "series": series,
                            "source": "UN SDG Global Database"
                        })

                except (ValueError, TypeError):
                    pass

            for value in item.values():
                if isinstance(value, (dict, list)):
                    search(value)

        elif isinstance(item, list):
            for value in item:
                search(value)

    search(data)
    return found


# ------------------------------------------------
# WASTE MANAGEMENT
# ------------------------------------------------

@app.route("/api/waste-management")
def waste_management():
    try:
        url = "https://unstats.un.org/SDGAPI/v1/sdg/Indicator/Data"

        params = {
            "indicator": "11.6.1",
            "areaCode": "356"
        }

        response = requests.get(
            url,
            params=params,
            headers={"Accept": "application/json"},
            timeout=TIMEOUT
        )

        response.raise_for_status()
        payload = response.json()
        records = find_waste_records(payload)

        if not records:
            if isinstance(payload, dict):
                response_keys = list(payload.keys())
            else:
                response_keys = [type(payload).__name__]

            return jsonify({
                "error": "The UN API response did not contain recognisable yearly observations.",
                "response_structure": response_keys,
                "source": "UN SDG Global Database"
            }), 502

        grouped = {}

        for record in records:
            grouped.setdefault(record["series"], []).append(record)

        selected_series = max(
            grouped,
            key=lambda name: len(grouped[name])
        )

        records = grouped[selected_series]

        unique_records = {}

        for record in records:
            unique_records[record["year"]] = record

        records = sorted(
            unique_records.values(),
            key=lambda item: item["year"]
        )

        if not records:
            return jsonify({
                "error": "No usable yearly waste records were found."
            }), 404

        latest = records[-1]
        previous = records[-2] if len(records) > 1 else None

        yearly_change = None

        if previous is not None:
            yearly_change = round(
                latest["value"] - previous["value"], 2
            )

        return jsonify({
            "country": "India",
            "indicator": "SDG 11.6.1",
            "indicator_name": (
                "Proportion of municipal solid waste collected "
                "and managed in controlled facilities"
            ),
            "latest": latest,
            "previous_year": previous,
            "yearly_change": yearly_change,
            "historical": records[-20:],
            "series": selected_series,
            "source": "UN SDG Global Database",
            "data_type": "Annual official reported national data",
            "note": (
                "This indicator measures the proportion of municipal "
                "solid waste collected and managed in controlled facilities. "
                "It is not a live city waste collection reading."
            )
        })

    except requests.exceptions.RequestException as e:
        return jsonify({
            "error": "Unable to retrieve waste management data from the UN SDG database.",
            "details": str(e)
        }), 502

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ------------------------------------------------
# SOLAR MONITORING
# ------------------------------------------------

@app.route("/api/solar-monitoring")
def solar_monitoring():
    try:
        city, state = get_city_state()
        location = get_location(city, state)

        url = "https://api.open-meteo.com/v1/forecast"

        params = {
            "latitude": location["latitude"],
            "longitude": location["longitude"],
            "hourly": (
                "shortwave_radiation,direct_radiation,"
                "diffuse_radiation,direct_normal_irradiance,"
                "global_tilted_irradiance"
            ),
            "daily": (
                "shortwave_radiation_sum,sunshine_duration,"
                "sunrise,sunset"
            ),
            "past_days": 1,
            "forecast_days": 3,
            "timezone": "auto"
        }

        response = requests.get(
            url,
            params=params,
            timeout=TIMEOUT
        )
        response.raise_for_status()

        data = response.json()

        hourly = data.get("hourly", {})
        daily = data.get("daily", {})

        hourly_data = []

        for i, time in enumerate(hourly.get("time", [])):
            hourly_data.append({
                "time": time,
                "solar_radiation": hourly["shortwave_radiation"][i],
                "direct_radiation": hourly["direct_radiation"][i],
                "diffuse_radiation": hourly["diffuse_radiation"][i],
                "direct_normal_irradiance": hourly["direct_normal_irradiance"][i],
                "global_tilted_irradiance": hourly["global_tilted_irradiance"][i]
            })

        daily_data = []

        for i, date in enumerate(daily.get("time", [])):
            daily_data.append({
                "date": date,
                "solar_radiation": daily["shortwave_radiation_sum"][i],
                "sunshine_duration": daily["sunshine_duration"][i],
                "sunrise": daily["sunrise"][i],
                "sunset": daily["sunset"][i]
            })

        latest = hourly_data[-1] if hourly_data else {}

        return jsonify({
            "location": {
                "city": city,
                "state": state,
                "latitude": location["latitude"],
                "longitude": location["longitude"]
            },
            "latest": latest,
            "hourly": hourly_data,
            "daily": daily_data,
            "units": {
                "solar_radiation": "W/m²",
                "daily_solar_radiation": "MJ/m²",
                "sunshine_duration": "seconds"
            },
            "timezone": data.get("timezone"),
            "source": "Open-Meteo Forecast API",
            "data_type": "Model-based solar radiation estimates",
            "note": (
                "Solar radiation estimates indicate available sunlight. "
                "They are not direct measurements of electricity generated "
                "by solar panels."
            )
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ------------------------------------------------
# OCEAN MONITORING
# ------------------------------------------------

@app.route("/api/ocean-monitoring")
def ocean_monitoring():
    try:
        city = request.args.get("city", "Chennai")
        state = request.args.get("state", "Tamil Nadu")

        location = get_location(city, state)

        url = "https://marine-api.open-meteo.com/v1/marine"

        params = {
            "latitude": location["latitude"],
            "longitude": location["longitude"],
            "hourly": (
                "wave_height,wave_direction,wave_period,"
                "wind_wave_height,swell_wave_height"
            ),
            "forecast_days": 3,
            "timezone": "auto"
        }

        response = requests.get(
            url,
            params=params,
            timeout=TIMEOUT
        )
        response.raise_for_status()

        data = response.json()
        hourly = data.get("hourly", {})

        times = hourly.get("time", [])
        heights = hourly.get("wave_height", [])
        directions = hourly.get("wave_direction", [])
        periods = hourly.get("wave_period", [])
        wind_waves = hourly.get("wind_wave_height", [])
        swell_waves = hourly.get("swell_wave_height", [])

        hourly_data = []

        for i, time in enumerate(times):
            hourly_data.append({
                "time": time,
                "wave_height": heights[i],
                "wave_direction": directions[i],
                "wave_period": periods[i],
                "wind_wave_height": wind_waves[i],
                "swell_wave_height": swell_waves[i]
            })

        latest = hourly_data[0] if hourly_data else {}

        return jsonify({
            "location": {
                "city": city,
                "state": state,
                "latitude": location["latitude"],
                "longitude": location["longitude"]
            },
            "latest": latest,
            "hourly": hourly_data,
            "units": {
                "wave_height": "metres",
                "wave_direction": "degrees",
                "wave_period": "seconds"
            },
            "timezone": data.get("timezone"),
            "source": "Open-Meteo Marine API",
            "data_type": "Model-based marine wave forecasts",
            "note": (
                "Marine forecasts are model-based estimates. "
                "They are not direct measurements from ocean monitoring buoys. "
                "Choose a coastal location for meaningful marine data."
            )
        })

    except requests.exceptions.RequestException as e:
        return jsonify({
            "error": "Unable to retrieve marine data for this location.",
            "details": str(e)
        }), 502

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ------------------------------------------------
# RUN FLASK SERVER
# ------------------------------------------------

if __name__ == "__main__":
    app.run(debug=True)
