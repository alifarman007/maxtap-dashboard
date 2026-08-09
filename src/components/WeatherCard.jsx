import { useEffect, useState } from 'react'
import WEATHER_CSS from '../styles/weatherCss'

const API = 'https://api.open-meteo.com/v1'
const DEFAULT_LAT = 23.8103
const DEFAULT_LON = 90.4125

async function fetchWeather(lat = DEFAULT_LAT, lon = DEFAULT_LON) {
  const params = new URLSearchParams({
    latitude: lat,
    longitude: lon,
    hourly: 'temperature_2m,relative_humidity_2m,rain,weather_code',
    daily: 'rain_sum,temperature_2m_max,temperature_2m_min,weather_code',
    timezone: 'auto',
    forecast_days: 7,
  })
  const res = await fetch(`${API}/forecast?${params}`)
  if (!res.ok) throw new Error(`Weather API error: ${res.status}`)
  return res.json()
}

function currentConditions(data) {
  const now = new Date()
  const i = data.hourly?.time?.findIndex((t) => new Date(t) >= now) || 0
  return {
    temperature: data.hourly?.temperature_2m?.[i],
    humidity: data.hourly?.relative_humidity_2m?.[i],
    rain: data.hourly?.rain?.[i],
    weatherCode: data.hourly?.weather_code?.[i],
  }
}

function rainAhead(data, hours = 24) {
  const now = new Date()
  const times = data.hourly?.time || []
  const rain = data.hourly?.rain || []
  let total = 0
  let counted = 0
  for (let i = 0; i < times.length && counted < hours; i++) {
    if (new Date(times[i]) >= now) {
      total += rain[i] || 0
      counted++
    }
  }
  return total
}

function dailyOutlook(data) {
  const d = data.daily || {}
  return (d.time || []).map((date, i) => ({
    date,
    rainSum: d.rain_sum?.[i] || 0,
    tempMax: d.temperature_2m_max?.[i],
    tempMin: d.temperature_2m_min?.[i],
    weatherCode: d.weather_code?.[i],
  }))
}

function describeCode(code) {
  return (
    {
      0: { desc: 'Clear sky', icon: '☀️' },
      1: { desc: 'Mainly clear', icon: '🌤️' },
      2: { desc: 'Partly cloudy', icon: '⛅' },
      3: { desc: 'Overcast', icon: '☁️' },
      45: { desc: 'Foggy', icon: '🌫️' },
      48: { desc: 'Depositing rime fog', icon: '🌫️' },
      51: { desc: 'Light drizzle', icon: '🌧️' },
      53: { desc: 'Moderate drizzle', icon: '🌧️' },
      55: { desc: 'Dense drizzle', icon: '🌧️' },
      61: { desc: 'Slight rain', icon: '🌧️' },
      63: { desc: 'Moderate rain', icon: '🌧️' },
      65: { desc: 'Heavy rain', icon: '🌧️' },
      66: { desc: 'Freezing rain', icon: '🌨️' },
      67: { desc: 'Heavy freezing rain', icon: '🌨️' },
      71: { desc: 'Slight snow', icon: '❄️' },
      73: { desc: 'Moderate snow', icon: '❄️' },
      75: { desc: 'Heavy snow', icon: '❄️' },
      80: { desc: 'Slight rain showers', icon: '🌦️' },
      81: { desc: 'Moderate rain showers', icon: '🌦️' },
      82: { desc: 'Violent rain showers', icon: '⛈️' },
      95: { desc: 'Thunderstorm', icon: '⛈️' },
      96: { desc: 'Thunderstorm with hail', icon: '⛈️' },
      99: { desc: 'Thunderstorm with heavy hail', icon: '⛈️' },
    }[code] || { desc: 'Unknown', icon: '❓' }
  )
}

const SITE_COORDS = {
  'site-01': { lat: 23.8103, lon: 90.4125, name: 'Dhaka' },
  'site-02': { lat: 22.3569, lon: 91.7832, name: 'Chittagong' },
  'site-03': { lat: 24.3636, lon: 88.6241, name: 'Rajshahi' },
  'site-04': { lat: 22.8456, lon: 89.5403, name: 'Khulna' },
  'site-05': { lat: 25.7439, lon: 89.2752, name: 'Rangpur' },
}

export default function WeatherCard({ siteId, compact = false }) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const site = SITE_COORDS[siteId] || SITE_COORDS['site-01']

  useEffect(() => {
    setLoading(true)
    fetchWeather(site.lat, site.lon)
      .then((d) => {
        setData(d)
        setError(null)
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [siteId, site.lat, site.lon])

  if (loading)
    return (
      <div className="weather-card loading">
        <div className="weather-loading">Loading weather...</div>
      </div>
    )

  if (error)
    return (
      <div className="weather-card error">
        <div className="weather-error">Weather unavailable</div>
      </div>
    )

  const now = currentConditions(data)
  const rain24 = rainAhead(data, 24)
  const rain48 = rainAhead(data, 48)
  const daily = dailyOutlook(data)
  const cond = describeCode(now.weatherCode)

  if (compact)
    return (
      <div className="weather-card compact">
        <div className="weather-current-compact">
          <span className="weather-icon">{cond.icon}</span>
          <span className="weather-temp">{now.temperature?.toFixed(0)}°C</span>
          <span className="weather-divider">|</span>
          <span className="weather-rain">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 2.7 6.7 8a7.5 7.5 0 1 0 10.6 0L12 2.7z" />
            </svg>
            {rain24.toFixed(1)} mm/24h
          </span>
        </div>
        <style>{WEATHER_CSS}</style>
      </div>
    )

  return (
    <div className="weather-card">
      <div className="weather-header">
        <div className="weather-title">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
            <circle cx="12" cy="12" r="4" />
          </svg>
          Weather Forecast
        </div>
        <div className="weather-location">{site.name}</div>
      </div>

      <div className="weather-current">
        <div className="weather-now">
          <span className="weather-icon-lg">{cond.icon}</span>
          <div className="weather-now-info">
            <div className="weather-temp-lg">{now.temperature?.toFixed(0)}°C</div>
            <div className="weather-desc">{cond.desc}</div>
          </div>
        </div>
        <div className="weather-stats">
          <div className="weather-stat">
            <span className="stat-label">Humidity</span>
            <span className="stat-value">{now.humidity}%</span>
          </div>
          <div className="weather-stat">
            <span className="stat-label">Rain (now)</span>
            <span className="stat-value">{now.rain?.toFixed(1) || 0} mm</span>
          </div>
        </div>
      </div>

      <div className="weather-rain-forecast">
        <div className="rain-header">Rainfall Forecast</div>
        <div className="rain-bars">
          <div className="rain-bar">
            <div className="rain-bar-label">24h</div>
            <div className="rain-bar-track">
              <div className="rain-bar-fill" style={{ width: `${Math.min(100, rain24 * 2)}%` }} />
            </div>
            <div className="rain-bar-value">{rain24.toFixed(1)} mm</div>
          </div>
          <div className="rain-bar">
            <div className="rain-bar-label">48h</div>
            <div className="rain-bar-track">
              <div className="rain-bar-fill" style={{ width: `${Math.min(100, rain48)}%` }} />
            </div>
            <div className="rain-bar-value">{rain48.toFixed(1)} mm</div>
          </div>
        </div>
        {rain24 > 5 && (
          <div className="rain-alert">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <path d="M12 8v4M12 16h.01" />
            </svg>
            Rain expected — groundwater recharge likely
          </div>
        )}
      </div>

      <div className="weather-daily">
        <div className="daily-header">7-Day Outlook</div>
        <div className="daily-grid">
          {daily.slice(0, 7).map((d, i) => {
            const day = i === 0 ? 'Today' : new Date(d.date).toLocaleDateString('en', { weekday: 'short' })
            const c = describeCode(d.weatherCode)
            return (
              <div className="daily-item" key={d.date}>
                <div className="daily-day">{day}</div>
                <div className="daily-icon">{c.icon}</div>
                <div className="daily-rain">{d.rainSum.toFixed(0)} mm</div>
                <div className="daily-temps">
                  <span className="temp-max">{d.tempMax?.toFixed(0)}°</span>
                  <span className="temp-min">{d.tempMin?.toFixed(0)}°</span>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      <div className="weather-footer">Data from Open-Meteo (free, no API key)</div>
      <style>{WEATHER_CSS}</style>
    </div>
  )
}
