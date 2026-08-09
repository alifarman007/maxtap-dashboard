import { useEffect, useState } from 'react'
import Icon from '../components/Icons'
import { Card, PageTitle } from '../components/ui'
import api from '../lib/api'

const PAGE_SIZE = 50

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

export default function FlowMeter({ snap, can }) {
  const canEdit = !can || can('settings.edit')
  const siteId = snap?.siteId

  const [latest, setLatest] = useState(null)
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
      .flowMeterLatest()
      .then(({ reading }) => setLatest(reading))
      .catch(() => setLatest(null))
  }, [tick])

  useEffect(() => {
    setLoading(true)
    api
      .flowMeterReadings({ from, to, limit: PAGE_SIZE, offset: page * PAGE_SIZE })
      .then(({ readings, total }) => {
        setRows(readings)
        setTotal(total)
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [from, to, page, tick])

  useEffect(() => {
    api
      .flowMeterDevices()
      .then(({ devices }) => setDevices(devices))
      .catch(() => {})
  }, [tick])

  const refresh = () => {
    setPage(0)
    setTick((t) => t + 1)
  }

  const siteName = (id) => snap?.sites?.find((s) => s.id === id)?.name || id

  const mapDevice = async (address) => {
    try {
      await api.flowMeterMapDevice(address, siteId)
      refresh()
    } catch (e) {
      setError(e.message)
    }
  }

  return (
    <>
      <PageTitle title="Flow Meter" crumb={`CAT1 water meters · ${total.toLocaleString()} readings`}>
        <button className="btn-secondary" onClick={refresh}>
          <Icon.refresh size={14} style={{ verticalAlign: '-2px', marginRight: 6 }} />
          Refresh
        </button>
      </PageTitle>

      {error && (
        <div className="form-error" style={{ marginBottom: 14 }}>
          {error}
        </div>
      )}

      <div className="grid-3" style={{ marginBottom: 16 }}>
        <Card title="Latest Reading">
          {latest ? (
            <div className="kv-list">
              <div className="kv-row">
                <span className="k">Meter Address</span>
                <span className="v" style={{ fontFamily: 'monospace' }}>
                  {latest.meter_address}
                </span>
              </div>
              <div className="kv-row">
                <span className="k">Cumulative Flow</span>
                <span className="v">
                  <b>{num(latest.cumulative_flow_m3, 3)}</b> m³
                </span>
              </div>
              <div className="kv-row">
                <span className="k">Flow Rate</span>
                <span className="v">{num(latest.flow_rate_m3h, 4)} m³/h</span>
              </div>
              <div className="kv-row">
                <span className="k">Temperature</span>
                <span className="v">{num(latest.temperature_c, 1)} °C</span>
              </div>
              <div className="kv-row">
                <span className="k">Valve Status</span>
                <span className="v">
                  <span className={`badge ${latest.valve_status === 'open' ? 'ok' : 'neutral'}`}>
                    {latest.valve_status || '—'}
                  </span>
                </span>
              </div>
              <div className="kv-row">
                <span className="k">Signal</span>
                <span className="v">{latest.signal_strength ?? '—'}</span>
              </div>
              <div className="kv-row">
                <span className="k">Received</span>
                <span className="v">{fmtStamp(latest.created_at)}</span>
              </div>
            </div>
          ) : (
            <div style={{ color: 'var(--text-3)', padding: 20, textAlign: 'center' }}>
              No readings yet — waiting for meter data
            </div>
          )}
        </Card>

        <Card title="Connection Info">
          <div className="kv-list">
            <div className="kv-row">
              <span className="k">TCP Server</span>
              <span className="v" style={{ fontFamily: 'monospace' }}>
                31.220.109.95:5001
              </span>
            </div>
            <div className="kv-row">
              <span className="k">Protocol</span>
              <span className="v">CJ/T 188 (CAT1)</span>
            </div>
            <div className="kv-row">
              <span className="k">IMEI</span>
              <span className="v" style={{ fontFamily: 'monospace' }}>
                {latest?.imei || '—'}
              </span>
            </div>
            <div className="kv-row">
              <span className="k">ICCID</span>
              <span className="v" style={{ fontFamily: 'monospace', fontSize: 11 }}>
                {latest?.iccid || '—'}
              </span>
            </div>
          </div>
        </Card>

        <Card title="Registered Meters">
          {devices.length > 0 ? (
            <div className="kv-list">
              {devices.slice(0, 5).map((d) => (
                <div className="kv-row" key={d.meter_address}>
                  <span className="k" style={{ fontFamily: 'monospace', fontSize: 11 }}>
                    {d.meter_address}
                  </span>
                  <span className="v">
                    {d.site_id ? (
                      <span className="badge ok">{siteName(d.site_id)}</span>
                    ) : (
                      canEdit && (
                        <button
                          className="chip"
                          style={{ fontSize: 10, padding: '2px 8px' }}
                          onClick={() => mapDevice(d.meter_address)}
                        >
                          Map to {siteName(siteId)}
                        </button>
                      )
                    )}
                  </span>
                </div>
              ))}
              {devices.length > 5 && (
                <div style={{ fontSize: 11, color: 'var(--text-3)', marginTop: 8 }}>
                  +{devices.length - 5} more meters
                </div>
              )}
            </div>
          ) : (
            <div style={{ color: 'var(--text-3)', padding: 20, textAlign: 'center' }}>
              No meters registered yet
            </div>
          )}
        </Card>
      </div>

      <Card title="Flow Meter Readings">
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
                <th>Meter Address</th>
                <th style={{ textAlign: 'right' }}>Cumulative (m³)</th>
                <th style={{ textAlign: 'right' }}>Flow Rate (m³/h)</th>
                <th style={{ textAlign: 'right' }}>Temp (°C)</th>
                <th>Valve</th>
                <th>Signal</th>
                <th>Site</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td className="td-strong">{fmtStamp(r.created_at)}</td>
                  <td style={{ fontFamily: 'monospace', fontSize: 11 }}>{r.meter_address}</td>
                  <td style={{ textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>
                    {num(r.cumulative_flow_m3, 3)}
                  </td>
                  <td style={{ textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>
                    {num(r.flow_rate_m3h, 4)}
                  </td>
                  <td style={{ textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>
                    {num(r.temperature_c, 1)}
                  </td>
                  <td>
                    {r.valve_status ? (
                      <span className={`badge ${r.valve_status === 'open' ? 'ok' : 'neutral'}`}>
                        {r.valve_status}
                      </span>
                    ) : (
                      '—'
                    )}
                  </td>
                  <td>{r.signal_strength ?? '—'}</td>
                  <td>
                    {r.site_id ? (
                      <span className="badge info">{siteName(r.site_id)}</span>
                    ) : (
                      <span className="td-muted">unmapped</span>
                    )}
                  </td>
                </tr>
              ))}
              {!loading && rows.length === 0 && (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', color: 'var(--text-3)', padding: 30 }}>
                    {filtered
                      ? 'No readings match the current filters.'
                      : 'No readings yet — waiting for meter data from TCP server.'}
                  </td>
                </tr>
              )}
              {loading && rows.length === 0 && (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', color: 'var(--text-3)', padding: 30 }}>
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
