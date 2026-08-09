import { useMemo, useState } from 'react'
import Icon from '../components/Icons'
import { Card, PageTitle, SevIcon } from '../components/ui'
import store from '../lib/store'

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'critical', label: 'Critical' },
  { id: 'warning', label: 'Warning' },
  { id: 'info', label: 'Info' },
  { id: 'success', label: 'Success' },
]

const SEV_BADGE = { critical: 'crit', warning: 'warn', info: 'info', success: 'ok' }

export default function Alarms({ snap, can }) {
  const { events } = snap
  const canAck = !can || can('alarms.ack')

  const [sev, setSev] = useState('all')
  const [query, setQuery] = useState('')
  const [unackOnly, setUnackOnly] = useState(false)

  const filtered = useMemo(
    () =>
      events.filter(
        (e) =>
          (sev === 'all' || e.sev === sev) &&
          (!unackOnly || !e.ack) &&
          (query === '' || (e.title + ' ' + e.detail).toLowerCase().includes(query.toLowerCase()))
      ),
    [events, sev, query, unackOnly]
  )

  const counts = useMemo(
    () => ({
      critical: events.filter((e) => e.sev === 'critical').length,
      warning: events.filter((e) => e.sev === 'warning').length,
      unack: events.filter((e) => !e.ack).length,
    }),
    [events]
  )

  return (
    <>
      <PageTitle
        title="Alarms & Events"
        crumb={`${events.length} events in log · ${counts.unack} unacknowledged`}
      >
        {canAck && (
          <button className="btn-secondary" onClick={() => store.ackAll()}>
            <Icon.check size={14} style={{ verticalAlign: '-2px', marginRight: 6 }} />
            Acknowledge All
          </button>
        )}
      </PageTitle>

      <div className="grid-3">
        <Card>
          <div className="big-metric">
            <div className="v" style={{ color: 'var(--crit)' }}>
              {counts.critical}
            </div>
            <div className="l">Critical (log)</div>
          </div>
        </Card>
        <Card>
          <div className="big-metric">
            <div className="v" style={{ color: 'var(--warn)' }}>
              {counts.warning}
            </div>
            <div className="l">Warnings (log)</div>
          </div>
        </Card>
        <Card>
          <div className="big-metric">
            <div className="v" style={{ color: 'var(--brand)' }}>
              {counts.unack}
            </div>
            <div className="l">Unacknowledged</div>
          </div>
        </Card>
      </div>

      <Card className="mt" title="Event Log">
        <div className="filter-row" style={{ marginTop: 4 }}>
          {FILTERS.map((f) => (
            <button
              key={f.id}
              className={`chip${sev === f.id ? ' on' : ''}`}
              onClick={() => setSev(f.id)}
            >
              {f.label}
            </button>
          ))}
          <button className={`chip${unackOnly ? ' on' : ''}`} onClick={() => setUnackOnly((v) => !v)}>
            Unack only
          </button>
          <div className="spacer" />
          <div className="search-input">
            <Icon.search size={15} />
            <input
              placeholder="Search events…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th>Severity</th>
                <th>Event</th>
                <th>Details</th>
                <th>Date &amp; Time</th>
                <th>Status</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {filtered.slice(0, 30).map((e) => (
                <tr key={e.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <SevIcon sev={e.sev} />
                      <span className={`badge ${SEV_BADGE[e.sev]}`}>{e.sev.toUpperCase()}</span>
                    </div>
                  </td>
                  <td className="td-strong">{e.title}</td>
                  <td style={{ whiteSpace: 'normal', minWidth: 220 }}>{e.detail}</td>
                  <td className="td-muted">
                    {e.time.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}{' '}
                    {e.time.toLocaleTimeString('en-US', {
                      hour: '2-digit',
                      minute: '2-digit',
                      hour12: true,
                    })}
                  </td>
                  <td>
                    {e.ack ? (
                      <span className="badge neutral">Acked</span>
                    ) : (
                      <span className="badge brand">New</span>
                    )}
                  </td>
                  <td>
                    {!e.ack && canAck && (
                      <button
                        className="link-btn"
                        style={{ background: 'none', border: 'none' }}
                        onClick={() => store.ackEvent(e.id)}
                      >
                        Acknowledge
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    style={{ textAlign: 'center', color: 'var(--text-3)', padding: 30 }}
                  >
                    No events match the current filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {filtered.length > 30 && (
          <div className="diagram-note">
            Showing latest 30 of {filtered.length} matching events.
          </div>
        )}
      </Card>
    </>
  )
}
