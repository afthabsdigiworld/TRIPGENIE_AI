
import React, { useState, useEffect } from "react";
import "./Weather.css";

const GEO_API = "https://geocoding-api.open-meteo.com/v1/search";
const WEATHER_API = "https://api.open-meteo.com/v1/forecast";

const weatherInfo = (code) => {
  if (code === 0) return { label: "Clear Sky", icon: "☀️" };
  if ([1, 2].includes(code)) return { label: "Partly Cloudy", icon: "🌤️" };
  if (code === 3) return { label: "Overcast", icon: "☁️" };
  if ([45, 48].includes(code)) return { label: "Foggy", icon: "🌫️" };
  if ([51, 53, 55, 56, 57].includes(code)) return { label: "Drizzle", icon: "🌦️" };
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return { label: "Rainy", icon: "🌧️" };
  if ([71, 73, 75, 77, 85, 86].includes(code)) return { label: "Snowy", icon: "❄️" };
  if ([95, 96, 99].includes(code)) return { label: "Thunderstorm", icon: "⛈️" };
  return { label: "Weather", icon: "🌍" };
};

const getDay = (date) =>
  new Date(date + "T12:00:00").toLocaleDateString("en-US", {
    weekday: "short",
  });

export default function Weather() {
  const [city, setCity] = useState("Kochi");
  const [location, setLocation] = useState(null);
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [unit, setUnit] = useState("C");

  const searchWeather = async (searchCity = city) => {
    if (!searchCity.trim()) {
      setError("Please enter a destination.");
      return;
    }

    setLoading(true);
    setError("");
    setWeather(null);

    try {
      const geoResponse = await fetch(
        `${GEO_API}?name=${encodeURIComponent(searchCity)}&count=1&language=en&format=json`
      );

      if (!geoResponse.ok) throw new Error("Location search failed.");

      const geoData = await geoResponse.json();
      const place = geoData.results?.[0];

      if (!place) {
        throw new Error("Location not found. Try another city.");
      }

      const params = new URLSearchParams({
        latitude: place.latitude,
        longitude: place.longitude,
        current: [
          "temperature_2m",
          "relative_humidity_2m",
          "apparent_temperature",
          "is_day",
          "precipitation",
          "weather_code",
          "wind_speed_10m",
        ].join(","),
        hourly: [
          "temperature_2m",
          "precipitation_probability",
          "weather_code",
        ].join(","),
        daily: [
          "weather_code",
          "temperature_2m_max",
          "temperature_2m_min",
          "sunrise",
          "sunset",
          "uv_index_max",
        ].join(","),
        timezone: "auto",
        forecast_days: "7",
      });

      const response = await fetch(`${WEATHER_API}?${params}`);

      if (!response.ok) throw new Error("Weather service unavailable.");

      const data = await response.json();

      setLocation(place);
      setWeather(data);
      setCity(place.name);
    } catch (err) {
      setError(err.message || "Unable to load weather. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    searchWeather("Kochi");
  }, []);

  const current = weather?.current;
  const daily = weather?.daily;
  const hourly = weather?.hourly;

  const convertTemp = (value) => {
    if (value === undefined || value === null) return "--";
    return Math.round(unit === "F" ? (value * 9) / 5 + 32 : value);
  };

  const currentInfo = current ? weatherInfo(current.weather_code) : null;

  const hourlyIndexes = hourly
    ? hourly.time
        .map((time, index) => ({ time, index }))
        .filter(({ time }) => new Date(time).getTime() >= Date.now())
        .slice(0, 12)
    : [];

  return (
    <div className="weather-page">
      <div className="weather-glow glow-one"></div>
      <div className="weather-glow glow-two"></div>

      <section className="weather-hero">
        <div className="weather-heading">
          <span className="weather-eyebrow">TRIPGENIE AI • WEATHER INTELLIGENCE</span>
          <h1>
            Travel with the <span>Perfect Forecast.</span>
          </h1>
          <p>
            Discover weather conditions and plan your next adventure
            with confidence, anywhere in the world.
          </p>
        </div>

        <form
          className="weather-search"
          onSubmit={(e) => {
            e.preventDefault();
            searchWeather();
          }}
        >
          <span className="search-location-icon">⌖</span>
          <input
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="Search any city in the world..."
            aria-label="Search city"
          />
          <button type="submit" disabled={loading}>
            {loading ? "Searching..." : "Search Weather"}
          </button>
        </form>

        <div className="weather-search-hint">
          Try: London · Dubai · Tokyo · Paris · New York
        </div>
      </section>

      {error && (
        <div className="weather-error">
          <span>⚠️</span> {error}
          <button onClick={() => searchWeather()}>Retry</button>
        </div>
      )}

      {loading && (
        <div className="weather-loading">
          <div className="weather-spinner"></div>
          <p>Discovering weather conditions...</p>
        </div>
      )}

      {weather && current && location && (
        <main className="weather-content">
          <section className="current-weather-card">
            <div className="current-weather-left">
              <span className="live-label">
                <span className="live-dot"></span> CURRENT WEATHER
              </span>

              <h2>
                {location.name}
                {location.country ? `, ${location.country}` : ""}
              </h2>

              <p className="weather-date">
                {new Date(current.time).toLocaleString("en-US", {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>

              <div className="current-temperature">
                <strong>{convertTemp(current.temperature_2m)}°</strong>
                <span>
                  <span className="current-weather-icon">{currentInfo.icon}</span>
                  <b>{currentInfo.label}</b>
                  <small>
                    Feels like {convertTemp(current.apparent_temperature)}°
                    {unit}
                  </small>
                </span>
              </div>

              <div className="temperature-unit">
                <button
                  className={unit === "C" ? "active" : ""}
                  onClick={() => setUnit("C")}
                >
                  °C
                </button>
                <button
                  className={unit === "F" ? "active" : ""}
                  onClick={() => setUnit("F")}
                >
                  °F
                </button>
              </div>
            </div>

            <div className="current-weather-art">
              <div className="sun-orbit"></div>
              <div className="weather-big-icon">{currentInfo.icon}</div>
              <span className="weather-art-caption">
                {current.is_day ? "DAYTIME CONDITIONS" : "NIGHTTIME CONDITIONS"}
              </span>
            </div>
          </section>

          <section className="weather-stats">
            <div className="weather-stat-card">
              <span className="stat-icon">💧</span>
              <span>Humidity</span>
              <strong>{current.relative_humidity_2m}%</strong>
              <small>Relative humidity</small>
            </div>

            <div className="weather-stat-card">
              <span className="stat-icon">💨</span>
              <span>Wind Speed</span>
              <strong>{Math.round(current.wind_speed_10m)} <small>km/h</small></strong>
              <small>Current wind</small>
            </div>

            <div className="weather-stat-card">
              <span className="stat-icon">🌧️</span>
              <span>Precipitation</span>
              <strong>{current.precipitation} <small>mm</small></strong>
              <small>Current rainfall</small>
            </div>

            <div className="weather-stat-card">
              <span className="stat-icon">☀️</span>
              <span>UV Index</span>
              <strong>{daily?.uv_index_max?.[0] ?? "--"}</strong>
              <small>Today's maximum</small>
            </div>
          </section>

          <section className="forecast-section">
            <div className="weather-section-heading">
              <div>
                <span className="weather-eyebrow">NEXT HOURS</span>
                <h2>Hourly Forecast</h2>
              </div>
              <span className="forecast-note">Upcoming 12 hours</span>
            </div>

            <div className="hourly-forecast">
              {hourlyIndexes.map(({ time, index }) => {
                const info = weatherInfo(hourly.weather_code[index]);
                return (
                  <div className="hour-card" key={time}>
                    <span>
                      {new Date(time).toLocaleTimeString("en-US", {
                        hour: "numeric",
                      })}
                    </span>
                    <strong>{info.icon}</strong>
                    <b>{convertTemp(hourly.temperature_2m[index])}°</b>
                    <small>
                      💧 {hourly.precipitation_probability[index] ?? 0}%
                    </small>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="forecast-section seven-day-section">
            <div className="weather-section-heading">
              <div>
                <span className="weather-eyebrow">PLAN AHEAD</span>
                <h2>7-Day Forecast</h2>
              </div>
              <span className="forecast-note">Next 7 days</span>
            </div>

            <div className="daily-forecast">
              {daily.time.map((date, index) => {
                const info = weatherInfo(daily.weather_code[index]);
                return (
                  <div className="daily-row" key={date}>
                    <b>{index === 0 ? "Today" : getDay(date)}</b>
                    <span className="daily-condition">
                      <strong>{info.icon}</strong>
                      {info.label}
                    </span>
                    <div className="daily-temperatures">
                      <span>{convertTemp(daily.temperature_2m_min[index])}°</span>
                      <div className="temperature-line">
                        <div></div>
                      </div>
                      <b>{convertTemp(daily.temperature_2m_max[index])}°</b>
                    </div>
                    <span className="daily-uv">
                      UV {daily.uv_index_max[index] ?? "--"}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="sunrise-card">
            <div>
              <span>🌅</span>
              <div>
                <small>SUNRISE</small>
                <strong>
                  {new Date(daily.sunrise[0]).toLocaleTimeString("en-US", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </strong>
              </div>
            </div>
            <div>
              <span>🌇</span>
              <div>
                <small>SUNSET</small>
                <strong>
                  {new Date(daily.sunset[0]).toLocaleTimeString("en-US", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </strong>
              </div>
            </div>
          </section>

          <p className="weather-disclaimer">
            Weather data provided by Open-Meteo. Forecasts are estimates and
            may change. Check local conditions before travelling.
          </p>
        </main>
      )}

      <footer className="weather-footer">
        <span>✦ TRIPGENIE AI</span>
        <p>Your Dream Trip, Designed by Afthab.</p>
      </footer>
    </div>
  );
}
