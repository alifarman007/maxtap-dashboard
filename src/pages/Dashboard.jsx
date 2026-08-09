import { useMemo, useState } from 'react'
import Icon from '../components/Icons'
import { Card, StatCard, StatusRow, SevIcon } from '../components/ui'
import { LineChart, BarChart } from '../components/charts'
import PlantDiagram from '../components/PlantDiagram'
import QuickControl from '../components/QuickControl'
import { fmtTime, hms } from '../lib/format'

export default function Dashboard({ snap, onNavigate, can }) {
  const { live, history, events, buffer } = snap
  const [range, setRange] = useState('day')

  const sparks = useMemo(
    () => ({
      voltage: buffer.slice(-24).map((b) => b.voltage),
      current: buffer.slice(-24).map((b) => b.current),
      power: buffer.slice(-24).map((b) => b.power),
      freq: buffer.slice(-24).map((b) => b.freq),
    }),
    [buffer]
  )

  const energyBars = useMemo(() => {
    if (range === 'day')
      return history.daily.slice(-7).map((d) => ({ label: d.label, full: d.label, v: d.kwh }))
    if (range === 'week') {
      const out = []
      for (let i = 0; i < 4; i++) {
        const week = history.daily.slice(i * 7, i * 7 + 7)
        const total = week.reduce((sum, d) => sum + d.kwh, 0)
        out.push({
          label: `W${i + 1}`,
          full: `${week[0].label} – ${week[week.length - 1].label}`,
          v: +total.toFixed(0),
        })
      }
      return out
    }
    return history.monthly.slice(-6).map((m) => ({ label: m.label, full: m.label, v: m.kwh }))
  }, [range, history])

  const pfTone = live.pf >= 0.95 ? 'ok' : live.pf >= 0.9 ? 'warn' : 'crit'
  const tankStatus = live.tankLevel >= 85 ? 'FULL' : live.tankLevel >= 40 ? 'NORMAL' : 'LOW'

  return (
    <>
      {live.source === 'real' && (
        <div className={`source-banner ${live.deviceOnline ? 'ok' : 'warn'}`}>
          <i />
          {live.deviceOnline ? (
            <span>
              <b>LIVE DEVICE DATA</b> — energy meter {live.deviceSerial} · last reading{' '}
              {live.lastReadingAt
                ? new Date(live.lastReadingAt).toLocaleTimeString('en-US', { hour12: true })
                : '—'}
              {live.waterDeviceSerial && (
                <>
                  {' '}
                  · water meter {live.waterDeviceSerial}{' '}
                  {live.waterDeviceOnline
                    ? '(online)'
                    : live.waterLastReadingAt
                      ? '(silent — flow frozen)'
                      : '(no data — flow simulated)'}
                </>
              )}
            </span>
          ) : (
            <span>
              <b>REAL-DATA MODE</b> —{' '}
              {live.deviceSerial
                ? live.lastReadingAt
                  ? `meter ${live.deviceSerial} stopped publishing — last reading ${new Date(
                      live.lastReadingAt
                    ).toLocaleTimeString('en-US', { hour12: true })} (values frozen)`
                  : `waiting for first reading from meter ${live.deviceSerial} — showing simulated values meanwhile`
                : 'no energy meter serial assigned to this site (Settings → Max Tap Sites)'}
            </span>
          )}
        </div>
      )}

      <div className="stats-row">
        <StatCard
          chip="V"
          chipColor="blue"
          label="Voltage"
          value={live.voltage.toFixed(1)}
          unit="V"
          status={live.voltage < 207 || live.voltage > 242 ? 'Abnormal' : 'Normal'}
          statusTone={live.voltage < 207 || live.voltage > 242 ? 'crit' : 'ok'}
          spark={sparks.voltage}
        />
        <StatCard
          chip="A"
          chipColor="green"
          label="Current"
          value={live.current.toFixed(2)}
          unit="A"
          status={live.current > 9.5 ? 'High' : 'Normal'}
          statusTone={live.current > 9.5 ? 'crit' : 'ok'}
          spark={sparks.current}
        />
        <StatCard
          chip={<Icon.bolt size={18} />}
          chipColor="orange"
          label="Power"
          value={live.power.toFixed(2)}
          unit="kW"
          status="Normal"
          statusTone="ok"
          spark={sparks.power}
        />
        <StatCard
          chip="$"
          chipColor="purple"
          label="Energy (kWh)"
          value={live.energyTotal.toFixed(2)}
          unit="kWh"
          status="Total"
          statusTone="muted"
        />
        <StatCard
          chip="PF"
          chipColor="red"
          label="Power Factor"
          value={live.pf.toFixed(2)}
          unit=""
          status={pfTone === 'ok' ? 'Good' : 'Low'}
          statusTone={pfTone}
        />
        <StatCard
          chip="Hz"
          chipColor="teal"
          label="Frequency"
          value={live.freq.toFixed(2)}
          unit="Hz"
          status="Normal"
          statusTone="ok"
          spark={sparks.freq}
        />
      </div>

      <div className="dash-mid">
        <Card title="Water Supply System Overview">
          <div className="diagram-grid">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="mini-panel">
                <h4>Tank Level</h4>
                <div className="big" style={{ color: 'var(--brand)' }}>
                  {live.tankLevel.toFixed(0)}%
                </div>
                <span className="badge ok" style={{ marginTop: 6 }}>
                  {tankStatus}
                </span>
                <div className="hbar" style={{ marginTop: 12, height: 10 }}>
                  <i style={{ width: `${live.tankLevel}%`, background: 'var(--tank-water)' }} />
                </div>
              </div>
              <div className="mini-panel">
                <h4>Aquifer (Water Table)</h4>
                <div className="big">
                  {live.waterTable.toFixed(2)}
                  <small> m</small>
                </div>
                <div style={{ fontSize: 11.5, color: 'var(--text-3)', margin: '2px 0 8px' }}>
                  Below Ground Level
                </div>
                <span className="badge ok">Stable</span>
              </div>
            </div>

            <div className="diagram-center">
              <PlantDiagram live={live} />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="mini-panel">
                <div className="kv-list">
                  <div className="kv-row">
                    <span className="k">
                      <Icon.device size={14} /> Tank Status
                    </span>
                    <span className="v" style={{ color: 'var(--ok)' }}>
                      {tankStatus}
                    </span>
                  </div>
                  <div className="kv-row">
                    <span className="k">
                      <Icon.battery size={14} /> Float Switch
                    </span>
                    <span className="v" style={{ color: 'var(--ok)' }}>
                      {live.floatSwitch}
                    </span>
                  </div>
                  <div className="kv-row">
                    <span className="k">
                      <Icon.droplet size={14} /> Overflow
                    </span>
                    <span className="v" style={{ color: 'var(--text-3)' }}>
                      {live.overflow ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  <div className="kv-row">
                    <span className="k">
                      <Icon.clock size={14} /> Last Updated
                    </span>
                    <span className="v">{fmtTime(live.lastUpdated)}</span>
                  </div>
                </div>
              </div>

              <div className="mini-panel">
                <div className="kv-list">
                  <div className="kv-row">
                    <span className="k">Pump Status</span>
                    <span
                      className="v"
                      style={{ color: live.pumpRunning ? 'var(--ok)' : 'var(--text-3)' }}
                    >
                      {live.pumpRunning ? 'RUNNING' : 'STOPPED'}
                    </span>
                  </div>
                  <div className="kv-row">
                    <span className="k">Mode</span>
                    <span className="v" style={{ color: 'var(--brand)' }}>
                      {live.mode}
                    </span>
                  </div>
                  <div className="kv-row">
                    <span className="k">Start Source</span>
                    <span className="v">{live.startSource}</span>
                  </div>
                  <div className="kv-row">
                    <span className="k">Running Since</span>
                    <span className="v">{live.pumpRunning ? fmtTime(live.runningSince) : '—'}</span>
                  </div>
                  <div className="kv-row">
                    <span className="k">Today Run Time</span>
                    <span className="v">{hms(live.todayRunSec)}</span>
                  </div>
                  <div className="kv-row">
                    <span className="k">Total Run Time</span>
                    <span className="v">{hms(live.totalRunSec)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Card>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <Card title="System Status">
            <div className="status-list">
              <StatusRow icon={<Icon.checkCircle size={16} />} tone="ok" name="Overload" value="Normal" />
              <StatusRow
                icon={<Icon.droplet size={16} />}
                tone="ok"
                name="Dry Run Protection"
                value="Normal"
              />
              <StatusRow
                icon={<Icon.bolt size={16} />}
                tone="warn"
                name="Power Status"
                value="Available"
                valueTone="ok"
              />
              <StatusRow
                icon={<Icon.wifi size={16} />}
                tone="ok"
                name="Device Status"
                value={live.online ? 'Online' : 'Offline'}
                valueTone={live.online ? 'ok' : 'crit'}
              />
              <StatusRow
                icon={<Icon.sync size={16} />}
                tone="brand"
                name="Auto / Manual Mode"
                value={live.mode}
                valueTone="brand"
              />
            </div>
          </Card>

          <QuickControl live={live} can={can} />
        </div>
      </div>

      <div className="dash-bottom">
        <Card title="Flow Meter">
          <div className="chart-kpis">
            <div className="chart-kpi">
              <div className="k-label">Flow Rate</div>
              <div className="k-value" style={{ color: 'var(--brand)' }}>
                {live.flowRate.toFixed(2)} <small>m³/h</small>
              </div>
            </div>
            <div className="chart-kpi">
              <div className="k-label">Total Flow Today</div>
              <div className="k-value">
                {live.flowToday.toFixed(2)} <small>m³</small>
              </div>
            </div>
          </div>
          <LineChart
            data={history.flow24h}
            height={150}
            unit="m³/h"
            yMin={0}
            formatX={(d) => `${String(Math.floor(d.h)).padStart(2, '0')}:00`}
            labelEvery={36}
          />
        </Card>

        <Card title="Water Table (Underground)">
          <div className="chart-kpis">
            <div className="chart-kpi">
              <div className="k-label">Level</div>
              <div className="k-value">
                {live.waterTable.toFixed(2)} <small>m</small>
              </div>
            </div>
            <div className="chart-kpi">
              <div className="k-label">Status</div>
              <div className="k-value" style={{ color: 'var(--ok)' }}>
                Stable
              </div>
            </div>
          </div>
          <LineChart
            data={history.table24h}
            height={150}
            unit="m"
            color="var(--chart-area-2)"
            formatX={(d) => `${String(Math.floor(d.h)).padStart(2, '0')}:00`}
            labelEvery={36}
            formatV={(v) => (+v).toFixed(1)}
          />
        </Card>

        <Card
          title="Energy Consumption (kWh)"
          action={
            <div className="seg">
              {['day', 'week', 'month'].map((r) => (
                <button key={r} className={range === r ? 'on' : ''} onClick={() => setRange(r)}>
                  {r[0].toUpperCase() + r.slice(1)}
                </button>
              ))}
            </div>
          }
        >
          <BarChart data={energyBars} height={176} unit="kWh" />
        </Card>

        <Card
          title="Recent Alarms / Events"
          action={
            <button className="link-btn" onClick={() => onNavigate('alarms')}>
              View All
            </button>
          }
        >
          <div className="events-list">
            {events.slice(0, 4).map((e) => (
              <div className="event-row" key={e.id}>
                <SevIcon sev={e.sev} />
                <div>
                  <b>{e.title}</b>
                  <span>{e.detail}</span>
                </div>
                <time>
                  {e.time.toLocaleTimeString('en-US', {
                    hour: '2-digit',
                    minute: '2-digit',
                    hour12: true,
                  })}
                </time>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="footer-note">
        © 2026 Max Tap Ltd. — All rights reserved · Data refresh: 2 s
      </div>
    </>
  )
}
