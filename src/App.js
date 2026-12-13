
import { useEffect, useState } from "react";
import "./App.css";

const API_URL =
  "https://api.open-meteo.com/v1/forecast?latitude=51.5072&longitude=-0.1276&timezone=Europe%2FLondon&forecast_days=7&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,rain,showers,snowfall,weather_code,cloud_cover,pressure_msl,wind_speed_10m,wind_direction_10m,wind_gusts_10m&hourly=temperature_2m,apparent_temperature,precipitation_probability,precipitation,weather_code,wind_speed_10m,uv_index,relative_humidity_2m,visibility,cloud_cover&daily=weather_code,temperature_2m_max,temperature_2m_min,uv_index_max,sunrise,sunset,rain_sum,precipitation_probability_max,wind_speed_10m_max,sunshine_duration";

function Icon({ name, size = 24, color = "currentColor" }) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: color,
    strokeWidth: 1.7,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    xmlns: "http://www.w3.org/2000/svg",
  };

  const icons = {
    sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" /></>,
    cloud: <path d="M20 16.2A4.5 4.5 0 0 0 18 7.5h-1.2A6 6 0 1 0 5 17h13a4 4 0 0 0 2-0.8Z" />,
    partly: <><circle cx="8" cy="8" r="3" /><path d="M8 1v2m-5 5H1m2-5 1.5 1.5m7 0L13 3" /><path d="M20 18a4 4 0 0 0-2-7.5h-1A5 5 0 1 0 7 18h13Z" /></>,
    rain: <><path d="M20 14.5A4.5 4.5 0 0 0 18 6h-1.2A6 6 0 1 0 5 16h13" /><path d="m8 19-1 2m6-2-1 2m6-2-1 2" /></>,
    snow: <><path d="M20 14.5A4.5 4.5 0 0 0 18 6h-1.2A6 6 0 1 0 5 16h13" /><path d="M8 19v3m-1.5-1.5h3M14 19v3m-1.5-1.5h3" /></>,
    fog: <><path d="M4 10h16M2 14h20M5 18h14" /><path d="M7 6a5 5 0 0 1 10 0" /></>,
    storm: <><path d="M20 14.5A4.5 4.5 0 0 0 18 6h-1.2A6 6 0 1 0 5 16h13" /><path d="m13 16-3 4h3l-1 3 4-5h-3l1-2" /></>,
    humidity: <><path d="M12 3s-6 7-6 12a6 6 0 0 0 12 0c0-5-6-12-6-12Z" /><path d="M9 16a3 3 0 0 0 3 2" /></>,
    wind: <><path d="M3 8h13a3 3 0 1 0-3-3M2 12h17a3 3 0 1 1-3 3M4 16h7" /></>,
    pressure: <><circle cx="12" cy="12" r="9" /><path d="M12 12 16 8m-4 4-3 1" /></>,
    eye: <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></>,
    sunrise: <><path d="M3 18h18M5 14a7 7 0 0 1 14 0M12 2v3m-7 2 2 2m12-2-2 2" /><path d="M12 11v4" /></>,
    sunset: <><path d="M3 18h18M5 14a7 7 0 0 1 14 0M12 11v4M12 2v3m-7 2 2 2m12-2-2 2" /></>,
    cloudRain: <><path d="M20 14.5A4.5 4.5 0 0 0 18 6h-1.2A6 6 0 1 0 5 16h13" /><path d="m9 18-1 3m7-3-1 3" /></>,
    uv: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4m0-14.2-1.4 1.4M6.3 17.7l-1.4 1.4" /></>,
    location: <><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
    refresh: <><path d="M20 7v5h-5M4 17v-5h5" /><path d="M5.5 9A7 7 0 0 1 18 6l2 6M4 12l2 6a7 7 0 0 0 12.5-3" /></>,
  };

  return <svg {...common}>{icons[name] || icons.cloud}</svg>;
}

function getWeather(code) {
  if (code === 0) return { icon: "sun", text: "Clear sky" };
  if (code <= 2) return { icon: "partly", text: "Partly cloudy" };
  if (code === 3) return { icon: "cloud", text: "Overcast" };
  if (code <= 48) return { icon: "fog", text: "Foggy" };
  if (code <= 57) return { icon: "rain", text: "Drizzle" };
  if (code <= 67) return { icon: "rain", text: "Rainy" };
  if (code <= 77) return { icon: "snow", text: "Snowy" };
  if (code <= 82) return { icon: "rain", text: "Rain showers" };
  if (code <= 86) return { icon: "snow", text: "Snow showers" };
  if (code >= 95) return { icon: "storm", text: "Thunderstorm" };
  return { icon: "cloud", text: "Cloudy" };
}

function formatTime(time) {
  return new Date(time).toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Europe/London",
  });
}

function formatDay(date, index) {
  if (index === 0) return "Today";

  return new Date(`${date}T12:00:00`).toLocaleDateString("en-GB", {
    weekday: "long",
    timeZone: "Europe/London",
  });
}

function WeatherCard({ icon, label, value, description, color }) {
  return (
    <div className={`detail-card ${color}`}>
      <div className="detail-top">
        <div className="detail-icon">
          <Icon name={icon} size={22} />
        </div>
        <span>{label}</span>
      </div>
      <h3>{value}</h3>
      <p>{description}</p>
    </div>
  );
}

function App() {
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function fetchWeather() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(API_URL);
      if (!response.ok) throw new Error("Unable to fetch weather data.");

      setWeather(await response.json());
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchWeather();
  }, []);

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loader" />
        <h2>Loading weather...</h2>
      </div>
    );
  }

  if (error || !weather) {
    return (
      <div className="loading-screen">
        <h2>Something went wrong</h2>
        <p>{error}</p>
        <button className="refresh-btn" onClick={fetchWeather}>Try again</button>
      </div>
    );
  }

  const { current, hourly, daily } = weather;

  const condition = getWeather(current.weather_code);

  const currentTime = new Date(current.time).getTime();

  const foundIndex = hourly.time.findIndex(
    (time) => new Date(time).getTime() >= currentTime
  );

  const hourlyStart = foundIndex === -1 ? 0 : foundIndex;

  const today = new Date(current.time).toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Europe/London",
  });

  const visibility = hourly.visibility[hourlyStart] / 1000;
  const uv = hourly.uv_index[hourlyStart];

  return (
    <main className="weather-app">
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark">
            <Icon name="cloud" size={25} />
          </div>
          <span>skycast<span className="brand-dot">.</span></span>
        </div>

        <div className="topbar-right">
          <span className="live-dot" />
          <span>Live weather</span>
          <button className="refresh-btn" onClick={fetchWeather}>
            <Icon name="refresh" size={15} />
            Refresh
          </button>
        </div>
      </header>

      <section className="hero">
        <div className="hero-decoration decoration-one" />
        <div className="hero-decoration decoration-two" />

        <div className="hero-heading">
          <div>
            <p className="eyebrow">YOUR WEATHER TODAY</p>
            <h1>London, UK</h1>
            <p className="date">{today}</p>
          </div>

          <div className="location-tag">
            <Icon name="location" size={16} />
            United Kingdom
          </div>
        </div>

        <div className="current-weather">
          <div className="main-weather">
            <div className="weather-visual">
              <Icon name={condition.icon} size={100} />
            </div>

            <div>
              <h2>{Math.round(current.temperature_2m)}°</h2>
              <p>{condition.text}</p>
              <span>
                Feels like {Math.round(current.apparent_temperature)}°
              </span>
            </div>
          </div>

          <div className="weather-summary">
            <div>
              <span className="summary-icon high"><Icon name="sun" size={19} /></span>
              <p>High</p>
              <strong>{Math.round(daily.temperature_2m_max[0])}°</strong>
            </div>
            <div>
              <span className="summary-icon low"><Icon name="cloud" size={19} /></span>
              <p>Low</p>
              <strong>{Math.round(daily.temperature_2m_min[0])}°</strong>
            </div>
            <div>
              <span className="summary-icon rain"><Icon name="cloudRain" size={19} /></span>
              <p>Rain</p>
              <strong>{current.precipitation} mm</strong>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">AT A GLANCE</p>
            <h2>Weather conditions</h2>
          </div>
          <span className="section-caption">Current measurements</span>
        </div>

        <div className="details-grid">
          <WeatherCard icon="humidity" label="Humidity" value={`${current.relative_humidity_2m}%`} description="Relative humidity" color="blue" />
          <WeatherCard icon="rain" label="Rainfall" value={`${current.rain} mm`} description={`Precipitation: ${current.precipitation} mm`} color="purple" />
          <WeatherCard icon="uv" label="UV index" value={uv?.toFixed(1) ?? "N/A"} description={`Daily maximum: ${daily.uv_index_max[0]}`} color="orange" />
          <WeatherCard icon="wind" label="Wind speed" value={`${current.wind_speed_10m} km/h`} description={`Gusts: ${current.wind_gusts_10m} km/h`} color="green" />
          <WeatherCard icon="pressure" label="Pressure" value={`${current.pressure_msl} hPa`} description="Sea level pressure" color="pink" />
          <WeatherCard icon="eye" label="Visibility" value={`${visibility.toFixed(1)} km`} description="Hourly estimate" color="cyan" />
          <WeatherCard icon="cloud" label="Cloud cover" value={`${current.cloud_cover}%`} description="Total cloud coverage" color="indigo" />
          <WeatherCard icon="wind" label="Wind direction" value={`${current.wind_direction_10m}°`} description="Direction in degrees" color="teal" />
        </div>
      </section>

      <section className="section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">PLAN YOUR DAY</p>
            <h2>Hourly forecast</h2>
          </div>
          <span className="section-caption">Next 8 hours</span>
        </div>

        <div className="hourly-grid">
          {hourly.time.slice(hourlyStart, hourlyStart + 8).map((time, index) => {
            const i = hourlyStart + index;
            const info = getWeather(hourly.weather_code[i]);

            return (
              <div className={`hour-card ${index === 0 ? "active-hour" : ""}`} key={time}>
                <p className="hour-time">{index === 0 ? "Now" : formatTime(time)}</p>
                <div className="hour-icon">
                  <Icon name={info.icon} size={30} />
                </div>
                <h3>{Math.round(hourly.temperature_2m[i])}°</h3>
                <p className="rain-chance">
                  <Icon name="humidity" size={13} />
                  {hourly.precipitation_probability[i]}%
                </p>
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
          <span className="section-caption">Daily outlook</span>
        </div>

        <div className="daily-list">
          {daily.time.map((date, index) => {
            const info = getWeather(daily.weather_code[index]);

            return (
              <div className="daily-row" key={date}>
                <span className="day-name">{formatDay(date, index)}</span>

                <div className="day-condition">
                  <Icon name={info.icon} size={22} />
                  <span>{info.text}</span>
                </div>

                <span className="day-rain">
                  <Icon name="humidity" size={14} />
                  {daily.precipitation_probability_max[index]}%
                </span>

                <div className="day-temperatures">
                  <span>{Math.round(daily.temperature_2m_min[index])}°</span>
                  <div className="temperature-bar">
                    <div className="temperature-fill" />
                  </div>
                  <strong>{Math.round(daily.temperature_2m_max[index])}°</strong>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">DAYLIGHT</p>
            <h2>Sunrise & sunset</h2>
          </div>
        </div>

        <div className="sun-grid">
          <div className="sun-card sunrise-card">
            <div className="sun-icon"><Icon name="sunrise" size={29} /></div>
            <div>
              <p>Sunrise</p>
              <h3>{formatTime(daily.sunrise[0])}</h3>
            </div>
          </div>

          <div className="sun-card sunset-card">
            <div className="sun-icon"><Icon name="sunset" size={29} /></div>
            <div>
              <p>Sunset</p>
              <h3>{formatTime(daily.sunset[0])}</h3>
            </div>
          </div>

          <div className="sun-card daylight-card">
            <div className="sun-icon"><Icon name="sun" size={29} /></div>
            <div>
              <p>Sunshine duration</p>
              <h3>{(daily.sunshine_duration[0] / 3600).toFixed(1)} hours</h3>
            </div>
          </div>
        </div>
      </section>

      <footer>
        <div className="footer-brand">skycast<span>.</span></div>
        <p>Weather data provided by <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">Open-Meteo</a></p>
        <p>Made for better days.</p>
      </footer>
    </main>
  );
}

export default App;
