import { useEffect, useState } from 'react'
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import L from 'leaflet'
import api from '../lib/api'

const BANGLADESH_BOUNDS = [
  [20.5, 88],
  [26.7, 92.7],
]
const CENTER = [23.8, 90.4]

const MARKER_COLORS = [
  '#3b82f6',
  '#ef4444',
  '#22c55e',
  '#f59e0b',
  '#8b5cf6',
  '#ec4899',
  '#14b8a6',
  '#f97316',
  '#6366f1',
  '#84cc16',
]

/** Teardrop pin; pulses a halo while that site's pump is running. */
const pinIcon = (color, pumpOn = false) => {
  const html = `
    <svg xmlns="http://www.w3.org/2000/svg" width="36" height="44" viewBox="0 0 36 44">
      <path d="M18 0C8.1 0 0 8.1 0 18c0 13.5 18 26 18 26s18-12.5 18-26C36 8.1 27.9 0 18 0z" fill="${color}" stroke="#fff" stroke-width="2"/>
      <circle cx="18" cy="16" r="7" fill="#fff"/>
      ${
        pumpOn
          ? '<circle cx="18" cy="16" r="12" fill="none" stroke="#fff" stroke-width="2" opacity="0.7"><animate attributeName="r" values="8;16" dur="1.2s" repeatCount="indefinite"/><animate attributeName="opacity" values="0.8;0" dur="1.2s" repeatCount="indefinite"/></circle>'
          : ''
      }
    </svg>
  `
  return L.divIcon({
    html,
    className: 'custom-marker',
    iconSize: [36, 44],
    iconAnchor: [18, 44],
    popupAnchor: [0, -44],
  })
}

export default function SiteMap({ onNavigate }) {
  const [markers, setMarkers] = useState([])
  const [, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const load = () => {
    setLoading(true)
    api
      .siteMap()
      .then(({ markers }) => {
        setMarkers(markers.map((m, i) => ({ ...m, color: MARKER_COLORS[i % MARKER_COLORS.length] })))
        setError(null)
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    load()
    const t = setInterval(load, 30000)
    return () => clearInterval(t)
  }, [])

  return (
    <div className="page-card" style={{ padding: 0, overflow: 'hidden' }}>
      <div className="card-head" style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
        <div>
          <h2>Site Map</h2>
          <p style={{ color: 'var(--text-2)', fontSize: 13, marginTop: 4 }}>
            {markers.length} site{markers.length !== 1 ? 's' : ''} in Bangladesh
          </p>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, fontSize: 12 }}>
          {markers.map((m) => (
            <span key={m.id} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              <span
                style={{
                  width: 12,
                  height: 12,
                  borderRadius: '50%',
                  background: m.color,
                  border: '2px solid #fff',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
                }}
              />
              <span style={{ fontWeight: 500 }}>{m.name}</span>
            </span>
          ))}
        </div>
      </div>

      {error && <div style={{ padding: 20, color: 'var(--crit)' }}>Failed to load map data: {error}</div>}

      <div style={{ height: 'calc(100vh - 200px)', minHeight: 400 }}>
        <MapContainer
          center={CENTER}
          zoom={7}
          minZoom={6}
          maxZoom={12}
          maxBounds={BANGLADESH_BOUNDS}
          maxBoundsViscosity={1}
          style={{ height: '100%', width: '100%' }}
          scrollWheelZoom
        >
          <TileLayer
            attribution='© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {markers.map((m) => (
            <Marker key={m.id} position={[m.lat, m.lon]} icon={pinIcon(m.color, m.pumpOn)}>
              <Popup>
                <div style={{ minWidth: 200, fontFamily: 'var(--font)' }}>
                  <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 4, color: m.color }}>
                    {m.name}
                  </div>
                  {m.location && (
                    <div style={{ fontSize: 12, color: '#666', marginBottom: 10 }}>{m.location}</div>
                  )}
                  <div
                    style={{
                      display: 'inline-block',
                      padding: '3px 10px',
                      borderRadius: 12,
                      fontSize: 11,
                      fontWeight: 600,
                      background:
                        m.status === 'ok'
                          ? '#dcfce7'
                          : m.status === 'pump_on'
                            ? '#fef9c3'
                            : m.status === 'alarm'
                              ? '#ffedd5'
                              : '#fee2e2',
                      color:
                        m.status === 'ok'
                          ? '#166534'
                          : m.status === 'pump_on'
                            ? '#854d0e'
                            : m.status === 'alarm'
                              ? '#9a3412'
                              : '#991b1b',
                    }}
                  >
                    {m.statusLabel}
                  </div>
                  <div
                    style={{
                      marginTop: 12,
                      fontSize: 13,
                      lineHeight: 1.8,
                      background: '#f8fafc',
                      padding: '8px 10px',
                      borderRadius: 6,
                    }}
                  >
                    {m.tankLevel != null && (
                      <div>
                        <strong>Tank Level:</strong> {m.tankLevel.toFixed(0)}%
                      </div>
                    )}
                    {m.voltage != null && (
                      <div>
                        <strong>Voltage:</strong> {m.voltage.toFixed(1)} V
                      </div>
                    )}
                    {m.power != null && (
                      <div>
                        <strong>Power:</strong> {m.power.toFixed(0)} W
                      </div>
                    )}
                  </div>
                  <button
                    onClick={() => onNavigate && onNavigate('tank')}
                    style={{
                      marginTop: 12,
                      width: '100%',
                      padding: '8px 0',
                      background: m.color,
                      color: '#fff',
                      border: 'none',
                      borderRadius: 6,
                      cursor: 'pointer',
                      fontSize: 12,
                      fontWeight: 600,
                    }}
                  >
                    View Details
                  </button>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>

      <style>{`
        .custom-marker { background: none !important; border: none !important; }
        .leaflet-popup-content-wrapper { border-radius: 10px; box-shadow: 0 4px 12px rgba(0,0,0,0.15); }
        .leaflet-popup-content { margin: 14px 16px; }
        .leaflet-popup-tip { box-shadow: 0 2px 6px rgba(0,0,0,0.1); }
      `}</style>
    </div>
  )
}
