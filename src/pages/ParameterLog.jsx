import { useEffect, useState } from 'react'
import Icon from '../components/Icons'
import { Card, PageTitle } from '../components/ui'
import api from '../lib/api'

const REGISTERS = [
  { key: 'pt', label: 'PT', name: 'Total Active Power', unit: 'kW' },
  { key: 'qt', label: 'QT', name: 'Total Reactive Power', unit: 'kVAR' },
  { key: 'vln', label: 'VLN', name: 'Average Voltage L-N', unit: 'V' },
  { key: 'it', label: 'IT', name: 'Total Current', unit: 'A' },
  { key: 'freq', label: 'FREQ', name: 'Frequency', unit: 'Hz' },
  { key: 'lag_lead', label: 'LAG_LEAD', name: 'Power Factor', unit: '' },
  { key: 'epd', label: 'EPD', name: 'Active Energy Import', unit: 'kWh' },
  { key: 'eqd', label: 'EQD', name: 'Reactive Energy', unit: 'kVARh' },
]

const fmt = (v) =>
  v == null ? '—' : Number(v).toLocaleString('en-US', { maximumFractionDigits: 3 })

const fmtStamp = (v) => {
  if (!v) return '—'
  const d = new Date(v)
  return `${d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} ${d.toLocaleTimeString(
    'en-US',
    { hour: '2-digit', minute: '2-digit', hour12: true }
  )}`
}

export default function ParameterLog() {
  const [devices, setDevices] = useState([])
  const [latest, setLatest] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [tick, setTick] = useState(0)

  useEffect(() => {
    setLoading(true)
    setError('')
    api
      .energyDevices()
      .then(async ({ devices }) => {
        setDevices(devices)
        const readings = {}
        await Promise.all(
          devices.map(async (d) => {
            try {
              const { reading } = await api.energyMeterLatest(d.device_serial)
              if (reading) readings[d.device_serial] = reading
            } catch {
              /* a meter with no readings yet is not an error */
            }
          })
        )
        setLatest(readings)
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [tick])

  return (
    <>
      <PageTitle
        title="Parameter Log"
        crumb={`Latest readings from ${devices.length} energy meter${devices.length !== 1 ? 's' : ''}`}
      >
        <button className="btn-secondary" onClick={() => setTick((t) => t + 1)}>
          <Icon.refresh size={14} style={{ verticalAlign: '-2px', marginRight: 6 }} />
          Refresh
        </button>
      </PageTitle>

      {error && (
        <div className="form-error" style={{ marginBottom: 14 }}>
          {error}
        </div>
      )}

      <div className="grid-2" style={{ marginBottom: 16 }}>
        {devices.map((d) => {
          const reading = latest[d.device_serial]
          return (
            <Card key={d.device_serial} title={`Meter: ${d.device_serial}`}>
              {reading ? (
                <>
                  <div className="kv-list">
                    {REGISTERS.map((r) => (
                      <div className="kv-row" key={r.key}>
                        <span className="k" title={r.name}>
                          {r.label}
                        </span>
                        <span className="v">
                          {fmt(reading[r.key])}
                          {r.unit ? ` ${r.unit}` : ''}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div
                    style={{
                      fontSize: 11.5,
                      color: 'var(--text-3)',
                      marginTop: 12,
                      borderTop: '1px solid var(--border)',
                      paddingTop: 10,
                    }}
                  >
                    <div>
                      <b>Device Time:</b> {reading.device_time || '—'}
                    </div>
                    <div>
                      <b>Received:</b> {fmtStamp(reading.created_at)}
                    </div>
                  </div>
                </>
              ) : (
                <div style={{ color: 'var(--text-3)', padding: 20, textAlign: 'center' }}>
                  {loading ? 'Loading…' : 'No readings yet'}
                </div>
              )}
            </Card>
          )
        })}
      </div>

      {!loading && devices.length === 0 && (
        <Card>
          <div style={{ padding: 30, textAlign: 'center', color: 'var(--text-3)' }}>
            No energy meters registered yet. Readings will appear here when meters start sending
            data.
          </div>
        </Card>
      )}
    </>
  )
}
