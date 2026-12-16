
import { useEffect, useState } from "react";
import "./App.css";

const API_URL =
  "https://api.open-meteo.com/v1/forecast?latitude=51.5072&longitude=-0.1276&current=temperature_2m,apparent_temperature,relative_humidity_2m,precipitation,weather_code,pressure_msl,wind_speed_10m,wind_gusts_10m&hourly=temperature_2m,precipitation_probability,weather_code,uv_index,visibility&daily=weather_code,temperature_2m_max,temperature_2m_min,uv_index_max,sunrise,sunset&timezone=Europe%2FLondon";

async function loadWeather() {
  const response = await fetch(API_URL);

 
  return response.json();
}

function Icon({ name, size = 22 }) {
  const icons = {
    sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M19 5l-1.5 1.5M6.5 17.5 5 19" /></>,
    cloud: <path d="M20 16a4 4 0 0 0-2-7.5A6 6 0 0 0 6 10a4 4 0 0 0 1 8h12" />,
    rain: <><path d="M20 16a4 4 0 0 0-2-7.5A6 6 0 0 0 6 10a4 4 0 0 0 1 8h12" /><path d="m8 20-1 2m6-2-1 2m6-2-1 2" /></>,
    wind: <path d="M3 8h13a3 3 0 1 0-3-3M2 12h18a3 3 0 1 1-3 3M4 16h7" />,
    humidity: <><path d="M12 3s-7 7-7 12a7 7 0 0 0 14 0c0-5-7-12-7-12Z" /><path d="M9 16a3 3 0 0 0 3 3" /></>,
    eye: <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" /><circle cx="12" cy="12" r="3" /></>,
    gauge: <><path d="M3 17a10 10 0 1 1 18 0" /><path d="m12 13 4-4" /></>,
    sunrise: <><path d="M12 2v7m-4-3 4 3 4-3M3 17h18M5 21h14" /><path d="M5 17a7 7 0 0 1 14 0" /></>,
    sunset: <><path d="M12 10V3m-4 4 4 3 4-3M3 17h18M5 21h14" /><path d="M5 17a7 7 0 0 1 14 0" /></>,
    bolt: <path d="m13 2-3 9h7l-6 11 2-9H6l7-11Z" />,
    snow: <><path d="M12 2v20m-8-15 16 10M4 17 20 7" /><path d="m9 5 3 3 3-3m-3 11-3 3 3 3" /></>
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {icons[name] || icons.cloud}
    </svg>
  );
}

function getWeather(code) {
  if (code === 0) return { text: "Clear sky", icon: "sun" };
  if (code <= 2) return { text: "Partly cloudy", icon: "cloud" };
  if (code === 3 || code === 45 || code === 48) {
    return { text: "Cloudy", icon: "cloud" };
  }
  if ([71, 73, 75, 77, 85, 86].includes(code)) {
    return { text: "Snow", icon: "snow" };
  }
  if ([95, 96, 99].includes(code)) {
    return { text: "Thunderstorm", icon: "bolt" };
  }
  return { text: "Rainy", icon: "rain" };
}

function WeatherCard({ icon, label, value, detail }) {
  return (
    <div className="stat-card">
      <div className="stat-top">
        <span className="stat-icon"><Icon name={icon} /></span>
        {label}
      </div>
      <h3>{value}</h3>
      <p>{detail}</p>
    </div>
  );
}

export default function App() {
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    setLoading(true);
    setError("");

    loadWeather()
      .then(setWeather)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [refresh]);

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loading-icon"><Icon name="cloud" size={42} /></div>
        <p>Loading weather...</p>
      </div>
    );
  }

  if (error || !weather) {
    return (
      <div className="error-screen">
        <h2>Something went wrong</h2>
        <p>{error || "No weather data available."}</p>
        <button onClick={() => setRefresh(refresh + 1)}>Try again</button>
      </div>
    );
  }

  const { current, hourly, daily } = weather;
  const condition = getWeather(current.weather_code);

  const hourIndex = Math.max(
    hourly.time.findIndex((time) => time >= current.time),
    0
  );

  const stats = [
    ["humidity", "Humidity", `${current.relative_humidity_2m}%`, "Relative humidity"],
    ["rain", "Rainfall", `${current.precipitation} mm`, "Current precipitation"],
    ["wind", "Wind", `${current.wind_speed_10m} km/h`, `Gusts ${current.wind_gusts_10m} km/h`],
    ["bolt", "UV index", daily.uv_index_max[0], "Today's maximum"],
    ["eye", "Visibility", `${(hourly.visibility[hourIndex] / 1000).toFixed(1)} km`, "Current estimate"],
    ["gauge", "Pressure", `${Math.round(current.pressure_msl)} hPa`, "Sea-level pressure"]
  ];

  return (
    <main className="app">
      <header className="topbar">
        <a href="#" className="logo">
          <Icon name="sun" size={25} />
          ATMOS
        </a>

        <div className="topbar-right">
          <span className="location">London, United Kingdom</span>
          <button
            className="refresh-button"
            onClick={() => setRefresh(refresh + 1)}
            aria-label="Refresh weather"
          >
            <Icon name="wind" size={17} />
            Refresh
          </button>
        </div>
      </header>

      <section className="hero">
        <div className="hero-content">
          <p className="eyebrow">YOUR WEATHER TODAY</p>
          <h1>Hello, London.</h1>
          <p className="hero-date">
            {new Date().toLocaleDateString("en-GB", {
              weekday: "long",
              day: "numeric",
              month: "long"
            })}
          </p>

          <div className="temperature">
            <h2>{Math.round(current.temperature_2m)}°</h2>
            <div>
              <p>{condition.text}</p>
              <span>Feels like {Math.round(current.apparent_temperature)}°</span>
            </div>
          </div>
        </div>

        <div className={`hero-weather-icon ${condition.icon === "sun" ? "sunny" : ""}`}>
          <Icon name={condition.icon} size={110} />
        </div>

        <div className="hero-footer">
          <span>Today's forecast</span>
          <span>
            H: {Math.round(daily.temperature_2m_max[0])}° &nbsp;
            L: {Math.round(daily.temperature_2m_min[0])}°
          </span>
        </div>
      </section>

      <section className="section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">AT A GLANCE</p>
            <h2>Weather details</h2>
          </div>
        </div>

        <div className="stats-grid">
          {stats.map(([icon, label, value, detail]) => (
            <WeatherCard key={label} {...{ icon, label, value, detail }} />
          ))}
        </div>
      </section>

      <section className="section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">THE NEXT HOURS</p>
            <h2>Hourly forecast</h2>
          </div>
        </div>

        <div className="hourly-grid">
          {hourly.time.slice(hourIndex, hourIndex + 6).map((time, index) => {
            const i = hourIndex + index;
            const forecast = getWeather(hourly.weather_code[i]);

            return (
              <div className="hour-card" key={time}>
                <p>{index === 0 ? "Now" : time.slice(11, 16)}</p>
                <Icon name={forecast.icon} size={27} />
                <h3>{Math.round(hourly.temperature_2m[i])}°</h3>
                <span>{hourly.precipitation_probability[i]}% rain</span>
              </div>
            );
          })}
        </div>
      </section>

      <section className="section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">THE WEEK AHEAD</p>
            <h2>7-day forecast</h2>
          </div>
        </div>

        <div className="forecast-list">
          {daily.time.map((date, index) => {
            const forecast = getWeather(daily.weather_code[index]);

            return (
              <div className="forecast-row" key={date}>
                <span className="forecast-day">
                  {index === 0
                    ? "Today"
                    : new Date(`${date}T12:00:00`).toLocaleDateString("en-GB", {
                        weekday: "long"
                      })}
                </span>
                <Icon name={forecast.icon} size={23} />
                <span className="forecast-condition">{forecast.text}</span>
                <div className="forecast-temperatures">
                  <span>{Math.round(daily.temperature_2m_max[index])}°</span>
                  <span>{Math.round(daily.temperature_2m_min[index])}°</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="sun-grid">
        <div className="sun-card">
          <Icon name="sunrise" size={27} />
          <div>
            <p>Sunrise</p>
            <h3>{daily.sunrise[0].slice(11, 16)}</h3>
          </div>
        </div>

        <div className="sun-card">
          <Icon name="sunset" size={27} />
          <div>
            <p>Sunset</p>
            <h3>{daily.sunset[0].slice(11, 16)}</h3>
          </div>
        </div>
      </section>

      <footer>
        <p>Weather data provided by Open-Meteo</p>
        <span>ATMOS · Weather made simple</span>
      </footer>
    </main>
  );
}
