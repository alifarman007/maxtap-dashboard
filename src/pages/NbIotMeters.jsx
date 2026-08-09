import { useEffect, useState } from 'react'
import Icon from '../components/Icons'
import { Card, PageTitle } from '../components/ui'
import Th from '../components/TableHead'
import api from '../lib/api'

const PAGE_SIZE = 50

const ALARM_LABELS = {
  battery_level: 'Battery',
  empty_pipe: 'Empty pipe',
  backflow: 'Backflow',
  over_range: 'Over range',
  water_temperature: 'Water temp',
  ee_error: 'EE error',
}

const VALVE_COLOR = {
  open: 'var(--ok)',
  closed: 'var(--text-3)',
  abnormal: 'var(--crit)',
}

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

const dec = (v, digits = 3) =>
  v == null ? '—' : Number(v).toLocaleString('en-US', { maximumFractionDigits: digits })

export default function NbIotMeters() {
  const [devices, setDevices] = useState([])
  const [address, setAddress] = useState('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [rows, setRows] = useState([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [tick, setTick] = useState(0)

  const filtered = !!(address || from || to)

  useEffect(() => {
    api
      .coapDevices()
      .then(({ devices }) => setDevices(devices))
      .catch(() => {})
  }, [tick])

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError('')
    api
      .coapLog({ address, from, to, limit: PAGE_SIZE, offset: page * PAGE_SIZE })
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
  }, [address, from, to, page, tick])

  const refresh = () => {
    setPage(0)
    setTick((t) => t + 1)
  }

  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE))
  const firstRow = total === 0 ? 0 : page * PAGE_SIZE + 1
  const lastRow = Math.min(total, (page + 1) * PAGE_SIZE)

  const renderAlarms = (r) => {
    const flags = (r.alarms ? r.alarms.split(',') : []).map((a) => ALARM_LABELS[a] || a)
    if (r.battery_low) flags.unshift('Low battery')
    if (flags.length === 0)
      return <span style={{ color: 'var(--ok)', fontSize: 12 }}>Normal</span>
    return flags.map((f) => (
      <span
        key={f}
        style={{
          display: 'inline-block',
          padding: '1px 7px',
          margin: '1px 3px 1px 0',
          borderRadius: 999,
          fontSize: 10.6,
          fontWeight: 700,
          background: 'color-mix(in srgb, var(--crit) 14%, transparent)',
          color: 'var(--crit)',
        }}
      >
        {f}
      </span>
    ))
  }

  return (
    <>
      <PageTitle
        title="NB-IoT Meters"
        crumb={`${total.toLocaleString('en-US')} packets pushed by the IoT platform`}
      >
        <button className="btn-secondary" onClick={refresh}>
          <Icon.refresh size={14} style={{ verticalAlign: '-2px', marginRight: 6 }} />
          Refresh
        </button>
      </PageTitle>

      <Card title="CoAP Water Meter Readings">
        <div className="filter-row" style={{ marginTop: 4 }}>
          <div className="form-field" style={{ minWidth: 210 }}>
            <label>Meter Address</label>
            <select
              value={address}
              onChange={(e) => {
                setAddress(e.target.value)
                setPage(0)
              }}
            >
              <option value="">All meters</option>
              {devices.map((d) => (
                <option key={d.meter_address} value={d.meter_address}>
                  {d.meter_address}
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
                setAddress('')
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
                <Th label="Meter Address" meaning="14-digit meter ID" />
                <Th label="Meter Time" meaning="Meter internal clock" />
                <Th label="Cumulative (m³)" meaning="Lifetime totalizer" right />
                <Th label="Flow Rate (m³/h)" meaning="Instantaneous" right />
                <Th label="Temp (°C)" meaning="Water temperature" right />
                <Th label="Pressure (MPa)" meaning="Line pressure" right />
                <Th label="Valve" meaning="Valve status" />
                <Th label="Alarms" meaning="Status flags" />
                <Th label="Signal" meaning="dBm / quality" right />
                <Th label="Received At" meaning="Pushed to server" />
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td
                    className="td-strong"
                    title={`IMEI ${r.imei || '—'} · ICCID ${r.iccid || '—'}`}
                  >
                    {r.meter_address}
                  </td>
                  <td>{fmtStamp(r.meter_time)}</td>
                  <td style={{ textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>
                    {dec(r.cumulative_flow)}
                  </td>
                  <td style={{ textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>
                    {dec(r.flow_rate, 4)}
                  </td>
                  <td style={{ textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>
                    {dec(r.temperature, 2)}
                  </td>
                  <td style={{ textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>
                    {dec(r.pressure, 3)}
                  </td>
                  <td>
                    <span
                      style={{
                        fontWeight: 700,
                        fontSize: 12,
                        color: VALVE_COLOR[r.valve_status] || 'var(--text-2)',
                      }}
                    >
                      {(r.valve_status || 'unknown').toUpperCase()}
                    </span>
                  </td>
                  <td>{renderAlarms(r)}</td>
                  <td
                    style={{ textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}
                    title="Signal strength (dBm) / signal quality"
                  >
                    {r.signal_strength ?? '—'}
                    {r.signal_quality != null ? ` / ${r.signal_quality}` : ''}
                  </td>
                  <td className="td-muted">{fmtStamp(r.received_at)}</td>
                </tr>
              ))}
              {!loading && rows.length === 0 && (
                <tr>
                  <td colSpan={10} style={{ textAlign: 'center', color: 'var(--text-3)', padding: 30 }}>
                    {filtered
                      ? 'No readings match the current filters.'
                      : 'No readings yet — packets appear here as soon as the IoT platform pushes meter data.'}
                  </td>
                </tr>
              )}
              {loading && rows.length === 0 && (
                <tr>
                  <td colSpan={10} style={{ textAlign: 'center', color: 'var(--text-3)', padding: 30 }}>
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
