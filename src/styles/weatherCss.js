// Rendered as an inline <style> inside WeatherCard, matching the original markup.
export const WEATHER_CSS = `
.weather-card {
    background: var(--card);
    border: 1px solid var(--border);
    border-radius: 12px;
    padding: 16px;
    font-family: var(--font);
  }
  .weather-card.compact {
    padding: 10px 14px;
    display: inline-flex;
    align-items: center;
  }
  .weather-card.loading, .weather-card.error {
    padding: 20px;
    text-align: center;
    color: var(--text-2);
  }
  .weather-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 16px;
  }
  .weather-title {
    display: flex;
    align-items: center;
    gap: 8px;
    font-weight: 700;
    font-size: 14px;
    color: var(--text);
  }
  .weather-location {
    font-size: 12px;
    color: var(--text-2);
    background: var(--card-2);
    padding: 4px 10px;
    border-radius: 12px;
  }
  .weather-current {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 16px;
    background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
    border-radius: 10px;
    color: #fff;
    margin-bottom: 16px;
  }
  .weather-now {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .weather-icon-lg {
    font-size: 42px;
    line-height: 1;
  }
  .weather-temp-lg {
    font-size: 32px;
    font-weight: 800;
  }
  .weather-desc {
    font-size: 13px;
    opacity: 0.9;
  }
  .weather-stats {
    text-align: right;
  }
  .weather-stat {
    margin-bottom: 4px;
  }
  .stat-label {
    font-size: 11px;
    opacity: 0.8;
    margin-right: 6px;
  }
  .stat-value {
    font-weight: 700;
    font-size: 13px;
  }
  .weather-rain-forecast {
    margin-bottom: 16px;
  }
  .rain-header {
    font-size: 12px;
    font-weight: 700;
    color: var(--text-2);
    margin-bottom: 10px;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }
  .rain-bars {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .rain-bar {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .rain-bar-label {
    width: 30px;
    font-size: 12px;
    font-weight: 600;
    color: var(--text-2);
  }
  .rain-bar-track {
    flex: 1;
    height: 8px;
    background: var(--card-2);
    border-radius: 4px;
    overflow: hidden;
  }
  .rain-bar-fill {
    height: 100%;
    background: linear-gradient(90deg, #3b82f6, #06b6d4);
    border-radius: 4px;
    transition: width 0.5s ease;
  }
  .rain-bar-value {
    width: 55px;
    text-align: right;
    font-size: 12px;
    font-weight: 700;
    color: var(--text);
  }
  .rain-alert {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-top: 12px;
    padding: 10px 12px;
    background: #dbeafe;
    color: #1e40af;
    border-radius: 8px;
    font-size: 12px;
    font-weight: 600;
  }
  [data-theme="dark"] .rain-alert {
    background: #1e3a5f;
    color: #93c5fd;
  }
  .weather-daily {
    margin-bottom: 12px;
  }
  .daily-header {
    font-size: 12px;
    font-weight: 700;
    color: var(--text-2);
    margin-bottom: 10px;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }
  .daily-grid {
    display: grid;
    grid-template-columns: repeat(7, 1fr);
    gap: 4px;
  }
  .daily-item {
    text-align: center;
    padding: 8px 4px;
    background: var(--card-2);
    border-radius: 8px;
  }
  .daily-day {
    font-size: 10px;
    font-weight: 700;
    color: var(--text-2);
    margin-bottom: 4px;
  }
  .daily-icon {
    font-size: 20px;
    margin-bottom: 4px;
  }
  .daily-rain {
    font-size: 10px;
    color: #3b82f6;
    font-weight: 600;
    margin-bottom: 2px;
  }
  .daily-temps {
    font-size: 10px;
  }
  .temp-max {
    font-weight: 700;
    color: var(--text);
  }
  .temp-min {
    color: var(--text-2);
    margin-left: 3px;
  }
  .weather-footer {
    font-size: 10px;
    color: var(--text-3);
    text-align: center;
  }
  .weather-current-compact {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 13px;
  }
  .weather-icon {
    font-size: 18px;
  }
  .weather-temp {
    font-weight: 700;
  }
  .weather-divider {
    color: var(--text-3);
  }
  .weather-rain {
    display: flex;
    align-items: center;
    gap: 4px;
    color: #3b82f6;
    font-weight: 600;
  }
`

export default WEATHER_CSS
