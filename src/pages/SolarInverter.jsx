import { useEffect, useState } from 'react'
import Icon from '../components/Icons'
import { Card, PageTitle } from '../components/ui'
import api from '../lib/api'

const PAGE_SIZE = 50

const STATUS_BADGE = { 1: 'ok', 2: 'warn', 3: 'neutral' }

const fmtStamp = (v) => {
  if (!v) return '—'
  const d = new Date(v)
  return `${d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} ${d.toLocaleTimeString(
    'en-US',
    { hour: '2-digit', minute: '2-digit', hour12: true }
  )}`
}

const num = (v, digits = 2) =>
  v == null ? '—' : Number(v).toLocaleString('en-US', { maximumFractionDigits: digits })

export default function SolarInverter({ snap, can }) {
  const canEdit = !can || can('settings.edit')
  const siteId = snap?.siteId

  const [latest, setLatest] = useState(null)
  const [, setPoller] = useState(null)
  const [rows, setRows] = useState([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(0)
  const [loading, setLoading] = useState(true)
  const [devices, setDevices] = useState([])
  const [error, setError] = useState('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [tick, setTick] = useState(0)

  const filtered = !!(from || to)

  useEffect(() => {
    api
      .solisLatest(siteId)
      .then(({ reading, poller }) => {
        setLatest(reading)
        setPoller(poller)
      })
      .catch(() => setLatest(null))
  }, [siteId, tick])

  useEffect(() => {
    setLoading(true)
    api
      .solisReadings({ from, to, limit: PAGE_SIZE, offset: page * PAGE_SIZE })
      .then(({ readings, total }) => {
        setRows(readings)
        setTotal(total)
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [from, to, page, tick])

  useEffect(() => {
    api
      .solisDevices()
      .then(({ devices }) => setDevices(devices))
      .catch(() => {})
  }, [tick])

  const refresh = () => {
    setPage(0)
    setTick((t) => t + 1)
  }

  const siteName = (id) => snap?.sites?.find((s) => s.id === id)?.name || id

  const pollNow = async () => {
    setError('')
    try {
      await api.solisPoll()
      refresh()
    } catch (e) {
      setError(e.message)
    }
  }

  return (
    <>
      <PageTitle title="Solar Inverter" crumb={`Solis inverters · ${total.toLocaleString()} readings`}>
        <div style={{ display: 'flex', gap: 10 }}>
          {canEdit && (
            <button className="btn-secondary" onClick={pollNow}>
              <Icon.download size={14} style={{ verticalAlign: '-2px', marginRight: 6 }} />
              Poll Now
            </button>
          )}
          <button className="btn-secondary" onClick={refresh}>
            <Icon.refresh size={14} style={{ verticalAlign: '-2px', marginRight: 6 }} />
            Refresh
          </button>
        </div>
      </PageTitle>

      {error && (
        <div className="form-error" style={{ marginBottom: 14 }}>
          {error}
        </div>
      )}

      <div className="grid-3" style={{ marginBottom: 16 }}>
        <Card title="Current Output">
          {latest ? (
            <div className="kv-list">
              <div className="kv-row">
                <span className="k">Power</span>
                <span className="v">
                  <b style={{ fontSize: 18, color: 'var(--ok)' }}>{num(latest.power_w, 0)}</b> W
                </span>
              </div>
              <div className="kv-row">
                <span className="k">Today</span>
                <span className="v">
                  <b>{num(latest.energy_today_kwh, 2)}</b> kWh
                </span>
              </div>
              <div className="kv-row">
                <span className="k">Total</span>
                <span className="v">{num(latest.energy_total_kwh, 1)} kWh</span>
              </div>
              <div className="kv-row">
                <span className="k">Status</span>
                <span className="v">
                  <span className={`badge ${STATUS_BADGE[latest.status] || 'neutral'}`}>
                    {latest.status_text || `Code ${latest.status}` || '—'}
                  </span>
                </span>
              </div>
              <div className="kv-row">
                <span className="k">Updated</span>
                <span className="v">{fmtStamp(latest.created_at)}</span>
              </div>
            </div>
          ) : (
            <div style={{ color: 'var(--text-3)', padding: 20, textAlign: 'center' }}>
              No readings yet — configure Solis API in Settings
            </div>
          )}
        </Card>

        <Card title="DC Input (PV)">
          {latest ? (
            <div className="kv-list">
              <div className="kv-row">
                <span className="k">PV1 Voltage</span>
                <span className="v">{num(latest.voltage_dc1, 1)} V</span>
              </div>
              <div className="kv-row">
                <span className="k">PV1 Current</span>
                <span className="v">{num(latest.current_dc1, 2)} A</span>
              </div>
              <div className="kv-row">
                <span className="k">PV2 Voltage</span>
                <span className="v">{num(latest.voltage_dc2, 1)} V</span>
              </div>
              <div className="kv-row">
                <span className="k">PV2 Current</span>
                <span className="v">{num(latest.current_dc2, 2)} A</span>
              </div>
            </div>
          ) : (
            <div style={{ color: 'var(--text-3)', padding: 20, textAlign: 'center' }}>—</div>
          )}
        </Card>

        <Card title="AC Output / Grid">
          {latest ? (
            <div className="kv-list">
              <div className="kv-row">
                <span className="k">Voltage</span>
                <span className="v">{num(latest.voltage_ac, 1)} V</span>
              </div>
              <div className="kv-row">
                <span className="k">Current</span>
                <span className="v">{num(latest.current_ac, 2)} A</span>
              </div>
              <div className="kv-row">
                <span className="k">Frequency</span>
                <span className="v">{num(latest.frequency, 2)} Hz</span>
              </div>
              <div className="kv-row">
                <span className="k">Power Factor</span>
                <span className="v">{num(latest.power_factor, 3)}</span>
              </div>
              <div className="kv-row">
                <span className="k">Temperature</span>
                <span className="v" style={{ color: latest.temperature > 60 ? 'var(--crit)' : undefined }}>
                  {num(latest.temperature, 1)} °C
                </span>
              </div>
            </div>
          ) : (
            <div style={{ color: 'var(--text-3)', padding: 20, textAlign: 'center' }}>—</div>
          )}
        </Card>
      </div>

      {latest?.battery_soc != null && (
        <Card title="Battery (Hybrid)">
          <div className="kv-list" style={{ maxWidth: 400 }}>
            <div className="kv-row">
              <span className="k">State of Charge</span>
              <span className="v">
                <b>{num(latest.battery_soc, 0)}</b> %
              </span>
            </div>
            <div className="kv-row">
              <span className="k">Battery Power</span>
              <span className="v">{num(latest.battery_power, 0)} W</span>
            </div>
            <div className="hbar" style={{ marginTop: 8, height: 12 }}>
              <i
                style={{
                  width: `${Math.min(100, Math.max(0, latest.battery_soc || 0))}%`,
                  background: latest.battery_soc > 20 ? 'var(--ok)' : 'var(--crit)',
                }}
              />
            </div>
          </div>
        </Card>
      )}

      <Card title="Registered Inverters">
        {devices.length > 0 ? (
          <div className="table-wrap">
            <table className="data">
              <thead>
                <tr>
                  <th>Inverter SN</th>
                  <th>Name</th>
                  <th>Model</th>
                  <th>Site</th>
                </tr>
              </thead>
              <tbody>
                {devices.map((d) => (
                  <tr key={d.inverter_sn}>
                    <td style={{ fontFamily: 'monospace' }}>{d.inverter_sn}</td>
                    <td>{d.name || '—'}</td>
                    <td>{d.model || '—'}</td>
                    <td>
                      {d.site_id ? (
                        <span className="badge ok">{siteName(d.site_id)}</span>
                      ) : (
                        <span className="td-muted">unassigned</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div style={{ color: 'var(--text-3)', padding: 20, textAlign: 'center' }}>
            No inverters registered. Go to <b>Settings → Solar Inverter</b> to configure.
          </div>
        )}
      </Card>

      <Card title="Inverter Readings">
        <div className="filter-row" style={{ marginTop: 4 }}>
          <div className="form-field">
            <label>From Date</label>
            <input
              type="date"
              value={from}
              max={to || undefined}
              onChange={(e) => {
                setFrom(e.target.value)
                setPage(0)
              }}
            />
          </div>
          <div className="form-field">
            <label>To Date</label>
            <input
              type="date"
              value={to}
              min={from || undefined}
              onChange={(e) => {
                setTo(e.target.value)
                setPage(0)
              }}
            />
          </div>
          {filtered && (
            <button
              className="chip"
              style={{ alignSelf: 'flex-end', marginBottom: 2 }}
              onClick={() => {
                setFrom('')
                setTo('')
                setPage(0)
              }}
            >
              Clear filters
            </button>
          )}
        </div>

        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th>Time</th>
                <th>Inverter</th>
                <th style={{ textAlign: 'right' }}>Power (W)</th>
                <th style={{ textAlign: 'right' }}>Today (kWh)</th>
                <th style={{ textAlign: 'right' }}>Total (kWh)</th>
                <th style={{ textAlign: 'right' }}>AC V</th>
                <th style={{ textAlign: 'right' }}>Freq (Hz)</th>
                <th style={{ textAlign: 'right' }}>Temp (°C)</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td className="td-strong">{fmtStamp(r.created_at)}</td>
                  <td style={{ fontFamily: 'monospace', fontSize: 11 }}>{r.inverter_sn}</td>
                  <td
                    style={{
                      textAlign: 'right',
                      fontVariantNumeric: 'tabular-nums',
                      color: 'var(--ok)',
                    }}
                  >
                    {num(r.power_w, 0)}
                  </td>
                  <td style={{ textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>
                    {num(r.energy_today_kwh, 2)}
                  </td>
                  <td style={{ textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>
                    {num(r.energy_total_kwh, 1)}
                  </td>
                  <td style={{ textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>
                    {num(r.voltage_ac, 0)}
                  </td>
                  <td style={{ textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>
                    {num(r.frequency, 2)}
                  </td>
                  <td style={{ textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>
                    {num(r.temperature, 1)}
                  </td>
                  <td>
                    <span className={`badge ${STATUS_BADGE[r.status] || 'neutral'}`}>
                      {r.status_text || '—'}
                    </span>
                  </td>
                </tr>
              ))}
              {!loading && rows.length === 0 && (
                <tr>
                  <td colSpan={9} style={{ textAlign: 'center', color: 'var(--text-3)', padding: 30 }}>
                    {filtered ? 'No readings match the current filters.' : 'No readings yet.'}
                  </td>
                </tr>
              )}
              {loading && rows.length === 0 && (
                <tr>
                  <td colSpan={9} style={{ textAlign: 'center', color: 'var(--text-3)', padding: 30 }}>
                    Loading…
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="filter-row" style={{ marginTop: 12, marginBottom: 0 }}>
          <span style={{ fontSize: 12.4, color: 'var(--text-3)' }}>
            Showing {total === 0 ? 0 : page * PAGE_SIZE + 1}–
            {Math.min(total, (page + 1) * PAGE_SIZE)} of {total.toLocaleString()}
          </span>
          <div className="spacer" />
          <button
            className="btn-secondary"
            disabled={page === 0}
            style={{ opacity: page === 0 ? 0.5 : 1 }}
            onClick={() => setPage((p) => Math.max(0, p - 1))}
          >
            ← Prev
          </button>
          <span style={{ fontSize: 12.6, fontWeight: 700 }}>
            {page + 1} / {Math.max(1, Math.ceil(total / PAGE_SIZE))}
          </span>
          <button
            className="btn-secondary"
            disabled={(page + 1) * PAGE_SIZE >= total}
            style={{ opacity: (page + 1) * PAGE_SIZE >= total ? 0.5 : 1 }}
            onClick={() => setPage((p) => p + 1)}
          >
            Next →
          </button>
        </div>
      </Card>
    </>
  )
}
