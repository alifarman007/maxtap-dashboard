# MAX TAP — Water & Energy Meter Dashboard

React rebuild of the Max Tap water pump monitoring & control dashboard: real-time energy
metering, water level sensing, flow monitoring and aquifer tracking for pump sites, with
automatic dry-run and overload protection.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
```

Then sign in on the login screen.

### Where the data comes from

The app talks to a same-origin REST API under `/api`. In dev, Vite proxies that to the live
backend so the dashboard runs against real data. Point it somewhere else with `.env.local`:

```
VITE_API_TARGET=https://your-backend.example.com
```

`npm run build` emits a static bundle to `dist/`. Serve it behind anything that (a) proxies
`/api` to the backend and (b) falls back to `index.html` for unknown paths — the app uses
History API routing (`/dashboard`, `/alarms`, …), so a plain static host will 404 on refresh
without that rewrite.

## Layout

```
src/
├── App.jsx                  auth gate, theme, History-API routing, app shell
├── login/                   login + first-sign-in password setup
│   ├── Login.jsx
│   ├── HeroAnim.jsx         animated energy → pump → water SVG scene
│   ├── FormVibe.jsx         drifting droplets & bolts behind the form
│   └── fx.jsx               LED chips, IO flags, per-keystroke particles
├── components/
│   ├── Sidebar.jsx  Topbar.jsx  Icons.jsx
│   ├── charts.jsx           line / bar / sparkline / gauge / tank, all hand-rolled SVG
│   ├── ui.jsx               Card, StatCard, StatusRow, SevIcon, HBar, PageTitle
│   ├── PlantDiagram.jsx     animated tank + tower + borehole cross-section
│   ├── SystemDiagram.jsx    full-site schematic incl. solar and distribution
│   ├── QuickControl.jsx     pump start/stop, thresholds, AUTO/MANUAL
│   └── tiles.jsx  TableHead.jsx  WeatherCard.jsx
├── pages/                   19 pages, registered in pages/index.js
│   └── settings/            Settings sub-panels (sites, Tuya, Solis, meter check)
├── lib/
│   ├── api.js               every REST endpoint + bearer-token handling
│   ├── store.js             external store: 2 s live poll, events, history, pump control
│   ├── nav.js  format.js
└── styles/
    ├── app.css              design tokens (light + dark) and all component styles
    ├── weather.css          weather card
    └── leaflet.css          Leaflet 1.9.4
```

## Notes

- **Theme** — light/dark via `data-theme` on `<html>`, persisted in `localStorage` under
  `mt-theme`. Every colour is a CSS custom property, so both themes come from one token set.
- **Session** — the bearer token lives in `localStorage` (Remember me) or `sessionStorage`
  otherwise, under `mt-token`.
- **Polling** — `lib/store.js` refreshes live telemetry every 2 s, events every 10 s and
  history every 60 s, and marks the site offline rather than throwing when a poll fails.
- **Permissions** — pages receive a `can(permission)` helper; pump control, alarm ack,
  settings editing, exports and user management are all gated by it.
- **Charts** are plain SVG with no charting dependency; the only runtime deps are React,
  Leaflet and react-leaflet.
