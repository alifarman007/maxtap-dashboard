import { useEffect, useState } from 'react'
import Icon from '../components/Icons'
import { Card, PageTitle } from '../components/ui'
import Th from '../components/TableHead'
import api from '../lib/api'

const PAGE_SIZE = 50

const fmtStamp = (v) => {
  if (!v) return '—'
  const d = new Date(v)
  return `${d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })} ${d.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  })}`
}

const dec = (v, digits = 2) =>
  v == null
    ? null
    : Number(v).toLocaleString('en-US', {
        minimumFractionDigits: digits,
        maximumFractionDigits: digits,
      })

export default function WaterTableLog() {
  const [devices, setDevices] = useState([])
  const [deviceId, setDeviceId] = useState('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [rows, setRows] = useState([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [tick, setTick] = useState(0)

  const filtered = !!(deviceId || from || to)

  useEffect(() => {
    api
      .hydroDevices()
      .then(({ devices }) => setDevices(devices))
      .catch(() => {})
  }, [tick])

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError('')
    api
      .hydroLog({ device_id: deviceId, from, to, limit: PAGE_SIZE, offset: page * PAGE_SIZE })
      .then(({ readings, total }) => {
        if (cancelled) return
        setRows(readings)
        setTotal(total)
      })
      .catch((e) => {
        if (!cancelled) setError(e.message)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [deviceId, from, to, page, tick])

  const refresh = () => {
    setPage(0)
    setTick((t) => t + 1)
  }

  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE))
  const firstRow = total === 0 ? 0 : page * PAGE_SIZE + 1
  const lastRow = Math.min(total, (page + 1) * PAGE_SIZE)

  return (
    <>
      <PageTitle
        title="Water Table Log"
        crumb={`${total.toLocaleString('en-US')} readings from Hydrosense GWL devices`}
      >
        <button className="btn-secondary" onClick={refresh}>
          <Icon.refresh size={14} style={{ verticalAlign: '-2px', marginRight: 6 }} />
          Refresh
        </button>
      </PageTitle>

      <Card title="Groundwater Level Readings">
        <div className="filter-row" style={{ marginTop: 4 }}>
          <div className="form-field" style={{ minWidth: 200 }}>
            <label>Device ID</label>
            <select
              value={deviceId}
              onChange={(e) => {
                setDeviceId(e.target.value)
                setPage(0)
              }}
            >
              <option value="">All devices</option>
              {devices.map((d) => (
                <option key={d.device_id} value={d.device_id}>
                  {d.device_id}
                </option>
              ))}
            </select>
          </div>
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
                setDeviceId('')
                setFrom('')
                setTo('')
                setPage(0)
              }}
            >
              Clear filters
            </button>
          )}
        </div>

        {error && <div style={{ color: 'var(--crit)', fontSize: 13, marginBottom: 10 }}>{error}</div>}

        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                <Th label="Device ID" meaning="Hydrosense datalogger" />
                <Th label="Reading Time" meaning="Measured by device" />
                <Th label="Water Level (m)" meaning="Water table depth" right />
                <Th label="Battery (V)" meaning="Device battery voltage" right />
                <Th label="Temperature (°C)" meaning="Device RTC sensor" right />
                <Th label="Received At" meaning="Stored on server" />
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td className="td-strong">{r.device_id}</td>
                  <td>{fmtStamp(r.reading_at)}</td>
                  <td style={{ textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>
                    {r.water_level == null ? (
                      <span className="td-muted" title="Sensor reading was invalid or out of range">
                        invalid
                      </span>
                    ) : (
                      dec(r.water_level)
                    )}
                  </td>
                  <td
                    style={{
                      textAlign: 'right',
                      fontVariantNumeric: 'tabular-nums',
                      color: r.battery != null && r.battery < 3.35 ? 'var(--crit)' : undefined,
                    }}
                    title={
                      r.battery != null && r.battery < 3.35
                        ? 'Battery low (typical range 3.3–3.6 V)'
                        : undefined
                    }
                  >
                    {dec(r.battery) ?? '—'}
                  </td>
                  <td style={{ textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>
                    {dec(r.temperature, 1) ?? '—'}
                  </td>
                  <td className="td-muted">{fmtStamp(r.received_at)}</td>
                </tr>
              ))}
              {!loading && rows.length === 0 && (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', color: 'var(--text-3)', padding: 30 }}>
                    {filtered
                      ? 'No readings match the current filters.'
                      : 'No readings yet — data appears here as soon as a Hydrosense device uploads.'}
                  </td>
                </tr>
              )}
              {loading && rows.length === 0 && (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', color: 'var(--text-3)', padding: 30 }}>
                    Loading…
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="filter-row" style={{ marginTop: 12, marginBottom: 0 }}>
          <span style={{ fontSize: 12.4, color: 'var(--text-3)' }}>
            Showing {firstRow}–{lastRow} of {total.toLocaleString('en-US')}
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
            {page + 1} / {pages}
          </span>
          <button
            className="btn-secondary"
            disabled={page + 1 >= pages}
            style={{ opacity: page + 1 >= pages ? 0.5 : 1 }}
            onClick={() => setPage((p) => Math.min(pages - 1, p + 1))}
          >
            Next →
          </button>
        </div>
      </Card>
    </>
  )
}
