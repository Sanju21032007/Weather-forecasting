from flask import Flask, render_template, request, jsonify
import requests
from datetime import datetime

app = Flask(__name__)
BASE = "https://api.open-meteo.com/v1/forecast"
GEO = "https://geocoding-api.open-meteo.com/v1/search"

def get_location(city):
    r = requests.get(GEO, params={"name": city, "count": 1, "language": "en", "format": "json"}, timeout=12)
    r.raise_for_status()
    results = r.json().get("results", [])
    if not results:
        raise ValueError("City not found. Check the spelling and try again.")
    p = results[0]
    return {"name": p["name"], "country": p.get("country", ""), "latitude": p["latitude"],
            "longitude": p["longitude"], "timezone": p.get("timezone", "auto")}

def weather_data(city, days=7):
    place = get_location(city)
    params = {
        "latitude": place["latitude"], "longitude": place["longitude"],
        "current": "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m",
        "hourly": "temperature_2m,precipitation_probability,precipitation,relative_humidity_2m,wind_speed_10m,weather_code",
        "daily": "weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_sum,precipitation_probability_max,uv_index_max",
        "forecast_days": min(max(int(days), 1), 16), "timezone": "auto"
    }
    r = requests.get(BASE, params=params, timeout=15)
    r.raise_for_status()
    data = r.json()
    data["place"] = place
    return data

def code_label(code):
    labels = {
        0:"Clear sky",1:"Mainly clear",2:"Partly cloudy",3:"Overcast",
        45:"Fog",48:"Depositing rime fog",51:"Light drizzle",53:"Drizzle",
        55:"Dense drizzle",61:"Slight rain",63:"Moderate rain",65:"Heavy rain",
        71:"Slight snow",73:"Moderate snow",75:"Heavy snow",80:"Rain showers",
        81:"Moderate rain showers",82:"Violent rain showers",95:"Thunderstorm",
        96:"Thunderstorm with hail",99:"Thunderstorm with heavy hail"
    }
    return labels.get(code, "Variable conditions")

@app.route("/")
def dashboard():
    city = request.args.get("city", "Chennai")
    try:
        data = weather_data(city, 7)
        return render_template("dashboard.html", page="Dashboard", data=data, label=code_label)
    except Exception as e:
        return render_template("error.html", page="Dashboard", error=str(e)), 400

@app.route("/live")
def live():
    return render_template("live.html", page="Live Weather")

@app.route("/hourly")
def hourly():
    return render_template("hourly.html", page="Hourly Forecast")

@app.route("/daily")
def daily():
    return render_template("daily.html", page="Daily Forecast")

@app.route("/long-range")
def long_range():
    return render_template("long_range.html", page="Long-Range Forecast")

@app.route("/rainfall")
def rainfall():
    return render_template("rainfall.html", page="Rainfall Prediction")

@app.route("/analytics")
def analytics():
    return render_template("analytics.html", page="Weather Analytics")

@app.route("/alerts")
def alerts():
    return render_template("alerts.html", page="Weather Alerts")

@app.route("/about")
def about():
    return render_template("about.html", page="About & Help")

@app.route("/api/weather")
def api_weather():
    city = request.args.get("city", "Chennai").strip()
    days = request.args.get("days", "7")
    try:
        data = weather_data(city, days)
        current = data.get("current", {})
        current["description"] = code_label(current.get("weather_code", -1))
        data["current"] = current
        data["daily"]["descriptions"] = [code_label(c) for c in data["daily"]["weather_code"]]
        data["hourly"]["descriptions"] = [code_label(c) for c in data["hourly"]["weather_code"]]
        return jsonify(data)
    except ValueError as e:
        return jsonify({"error": str(e)}), 404
    except requests.RequestException:
        return jsonify({"error": "Weather service is temporarily unavailable. Please try again."}), 502
    except Exception as e:
        return jsonify({"error": str(e)}), 500

import os

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port, debug=False)