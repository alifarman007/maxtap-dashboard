import { useEffect, useState } from 'react'
import api from '../../lib/api'

const FRESH_MS = 2 * 60 * 1000

function ago(ms) {
  if (ms < 60000) return `${Math.max(1, Math.round(ms / 1000))} s ago`
  if (ms < 3600000) return `${Math.round(ms / 60000)} min ago`
  if (ms < 86400000) return `${Math.round(ms / 3600000)} h ago`
  return `${Math.round(ms / 86400000)} d ago`
}

/** Probes both meter serials for this site and reports whether they're publishing. */
export default function MeterCheck({ snap, dataSource }) {
  const site = snap.sites.find((s) => s.id === snap.siteId)
  const [result, setResult] = useState(null)
  const [checking, setChecking] = useState(false)

  const probe = async (serial, fetcher) => {
    if (!serial) return { state: 'unassigned' }
    try {
      const { reading } = await fetcher(serial)
      const age = Date.now() - new Date(reading.created_at).getTime()
      return { state: age <= FRESH_MS ? 'online' : 'silent', reading, age }
    } catch (e) {
      if (e.status === 404) return { state: 'never' }
      return { state: 'error', message: e.message }
    }
  }

  const check = async () => {
    setChecking(true)
    const [energy, water] = await Promise.all([
      probe(site?.energy_meter_serial, api.energyMeterLatest),
      probe(site?.water_meter_serial, api.waterMeterLatest),
    ])
    setResult({ energy, water, at: new Date() })
    setChecking(false)
  }

  useEffect(() => {
    setResult(null)
    check()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [snap.siteId])

  const row = (label, serial, state, summarize) => (
    <div className="kv-row">
      <span className="k">
        {label}
        {serial ? (
          <span className="badge neutral" style={{ marginLeft: 4 }}>
            {serial}
          </span>
        ) : (
          <span className="badge warn" style={{ marginLeft: 4 }}>
            no serial
          </span>
        )}
      </span>
      <span className="v" style={{ fontWeight: 600, textAlign: 'right' }}>
        {state ? (
          state.state === 'online' ? (
            <>
              <span className="badge ok">PUBLISHING</span>{' '}
              <span style={{ color: 'var(--text-2)' }}>
                {ago(state.age)} · {summarize(state.reading)}
              </span>
            </>
          ) : state.state === 'silent' ? (
            <>
              <span className="badge warn">SILENT</span>{' '}
              <span style={{ color: 'var(--text-2)' }}>last reading {ago(state.age)}</span>
            </>
          ) : state.state === 'never' ? (
            <span className="badge crit">NO DATA YET</span>
          ) : state.state === 'unassigned' ? (
            <span style={{ color: 'var(--text-3)' }}>assign a serial in Max Tap Sites</span>
          ) : (
            <span className="badge crit">CHECK FAILED</span>
          )
        ) : (
          '…'
        )}
      </span>
    </div>
  )

  const bothOnline = result && result.energy.state === 'online' && result.water.state === 'online'

  return (
    <div className="mini-panel" style={{ marginBottom: 14 }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 4,
        }}
      >
        <h4>Meter Connectivity Check</h4>
        <button
          type="button"
          className="btn-secondary"
          style={{ padding: '5px 12px', fontSize: 12 }}
          onClick={check}
          disabled={checking}
        >
          {checking ? 'Checking…' : 'Check Again'}
        </button>
      </div>

      <div className="kv-list">
        {row(
          'Energy meter',
          site?.energy_meter_serial,
          result?.energy,
          (r) => `${r.vln.toFixed(1)} V · ${r.pt.toFixed(2)} kW · ${r.epd.toFixed(1)} kWh`
        )}
        {row(
          'Water meter',
          site?.water_meter_serial,
          result?.water,
          (r) => `${r.flow_rate.toFixed(2)} m³/h · ${r.total_flow.toFixed(1)} m³ total`
        )}
      </div>

      {result && (
        <div
          style={{
            fontSize: 11.9,
            marginTop: 9,
            lineHeight: 1.55,
            fontWeight: 600,
            color: dataSource === 'real' ? (bothOnline ? 'var(--ok)' : 'var(--warn)') : 'var(--text-3)',
          }}
        >
          {dataSource === 'real'
            ? bothOnline
              ? '✓ Both meters are publishing — dashboard shows live device data.'
              : '⚠ Real mode is selected but a meter is not publishing — those values stay simulated or frozen until it reports.'
            : bothOnline
              ? 'Both meters are publishing — switch Data Source to "Real device data" to use them.'
              : 'Simulation mode — device publishing is not required.'}
          <span style={{ color: 'var(--text-3)', fontWeight: 400 }}>
            {' '}
            Checked {result.at.toLocaleTimeString('en-US', { hour12: true })}
          </span>
        </div>
      )}
    </div>
  )
}
