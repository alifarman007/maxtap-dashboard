import { useEffect, useState } from 'react'
import Icon from '../components/Icons'
import { Card, PageTitle } from '../components/ui'
import SystemDiagram from '../components/SystemDiagram'
import { MetricTile, InfoRow, ActivityRow, MiniBars } from '../components/tiles'
import api from '../lib/api'

const num = (v, digits = 2) =>
  v == null ? '—' : Number(v).toLocaleString('en-US', { maximumFractionDigits: digits })

const FLOW_TREND = [
  { v: 1.5, label: '00:00' },
  { v: 1.8, label: '04:00' },
  { v: 2.2, label: '08:00' },
  { v: 2.8, label: '12:00' },
  { v: 2.4, label: '16:00' },
  { v: 2.6, label: '20:00' },
  { v: 2.46, label: '24:00' },
]

const TABLE_TREND = [
  { v: 11.2, label: 'Aug 1' },
  { v: 11.5, label: 'Aug 2' },
  { v: 11.8, label: 'Aug 3' },
  { v: 11.6, label: 'Aug 4' },
  { v: 11.9, label: 'Aug 5' },
  { v: 11.7, label: 'Aug 6' },
  { v: 11.87, label: 'Aug 7' },
]

const ENERGY_TREND = [
  { v: 12, label: 'Aug 1' },
  { v: 15, label: 'Aug 2' },
  { v: 18, label: 'Aug 3' },
  { v: 14, label: 'Aug 4' },
  { v: 16, label: 'Aug 5' },
  { v: 20, label: 'Aug 6' },
  { v: 17, label: 'Aug 7' },
]

export default function WaterTankLevel({ snap }) {
  const siteId = snap?.siteId

  const [tank, setTank] = useState(null)
  const [breaker, setBreaker] = useState(null)
  const [, setDischarge] = useState(null)
  const [, setRfSwitch] = useState(null)
  const [flowMeter, setFlowMeter] = useState(null)
  const [solis, setSolis] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [tick, setTick] = useState(0)
  const [configured, setConfigured] = useState(true)
  const [mode, setMode] = useState('AUTO')

  useEffect(() => {
    setError('')
    api
      .tuyaLatest(siteId)
      .then(({ reading, configured }) => {
        setTank(reading)
        setConfigured(configured)
      })
      .catch((e) => setError(e.message))
    api
      .tuyaBreakerLatest(siteId)
      .then(({ reading }) => setBreaker(reading))
      .catch(() => {})
    api
      .tuyaDischargeLatest(siteId)
      .then(({ reading }) => setDischarge(reading))
      .catch(() => {})
    api
      .tuyaRfSwitch(siteId)
      .then(setRfSwitch)
      .catch(() => setRfSwitch({ enabled: true, on: null, online: false }))
    api
      .flowMeterLatest(siteId)
      .then(({ reading }) => setFlowMeter(reading))
      .catch(() => setFlowMeter(null))
    api
      .solisLatest(siteId)
      .then(({ reading }) => setSolis(reading))
      .catch(() => setSolis(null))
  }, [siteId, tick])

  const refresh = () => setTick((t) => t + 1)

  const setPump = async (on) => {
    setBusy(true)
    setError('')
    try {
      const { reading } = await api.setTuyaBreaker(siteId, on)
      if (reading) setBreaker(reading)
      refresh()
    } catch (e) {
      setError(e.message)
    }
    setBusy(false)
  }

  const level = tank?.liquid_level_percent ?? 0
  const running = !!breaker?.switch_on && (breaker?.power ?? 0) > 10
  const waterTable = snap?.live?.waterTable ?? 11.87
  const siteName = (id) => snap?.sites?.find((s) => s.id === id)?.name || id

  if (!configured)
    return (
      <>
        <PageTitle title="Water Tank Level" crumb={`Site ${siteName(siteId)}`} />
        <Card>
          <div style={{ padding: 26, textAlign: 'center', color: 'var(--text-2)' }}>
            <Icon.pin
              size={22}
              style={{ verticalAlign: '-4px', marginRight: 8, color: 'var(--brand)' }}
            />
            No devices mapped to site <b>{siteName(siteId)}</b>. Go to Settings to configure.
          </div>
        </Card>
      </>
    )

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {error && <div className="form-error">{error}</div>}

      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <MetricTile
          icon="V"
          color="#3b82f6"
          label="Voltage"
          value={num(breaker?.voltage, 1)}
          unit="v"
          sub={breaker?.voltage > 200 ? 'Normal' : 'Low'}
        />
        <MetricTile
          icon="A"
          color="#64748b"
          label="Current"
          value={num(breaker?.current, 2)}
          unit="A"
          sub="Normal"
        />
        <MetricTile
          icon={<Icon.bolt size={18} />}
          color="#eab308"
          label="Power"
          value={num(breaker?.power ? breaker.power / 1000 : null, 2)}
          unit="kW"
          sub={running ? 'Running' : 'Idle'}
        />
        <MetricTile
          icon="$"
          color="#22c55e"
          label="Energy (kWh)"
          value={num(breaker?.energy_kwh, 2)}
          unit="kWh"
          sub="Total"
        />
        <MetricTile
          icon="PF"
          color="#8b5cf6"
          label="Power Factor"
          value={num(solis?.power_factor || 0.95, 2)}
          unit=""
          sub="Good"
        />
        <MetricTile
          icon="Hz"
          color="#06b6d4"
          label="Frequency"
          value={num(solis?.frequency || 50, 2)}
          unit="Hz"
          sub="Normal"
        />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 16 }}>
        <Card title="WATER SUPPLY SYSTEM OVERVIEW">
          <SystemDiagram
            tank={tank}
            solis={solis}
            pump={breaker}
            aquifer={{ depth: waterTable }}
            flowMeter={flowMeter}
          />
        </Card>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <Card title="SYSTEM STATUS">
            <InfoRow
              icon={<Icon.gauge size={14} />}
              label="Tank Status"
              value={(tank?.liquid_state || 'NORMAL').toUpperCase()}
              color="var(--ok)"
            />
            <InfoRow icon={<Icon.toggle size={14} />} label="Float Switch" value="OK" color="var(--ok)" />
            <InfoRow icon={<Icon.alert size={14} />} label="Overload" value="Normal" color="var(--ok)" />
            <InfoRow
              icon={<Icon.droplet size={14} />}
              label="Dry Run Protection"
              value="Normal"
              color="var(--ok)"
            />
            <InfoRow icon={<Icon.bolt size={14} />} label="Power Status" value="Available" color="var(--ok)" />
            <InfoRow
              icon={<Icon.device size={14} />}
              label="Device Status"
              value={tank?.online ? 'Online' : 'Offline'}
              color={tank?.online ? 'var(--ok)' : 'var(--crit)'}
            />
            <InfoRow
              icon={<Icon.settings size={14} />}
              label="Auto / Manual Mode"
              value={mode}
              color="var(--brand)"
            />
          </Card>

          <Card title="QUICK CONTROL">
            <div
              style={{
                background: running ? 'rgba(34,197,94,0.1)' : 'rgba(148,163,184,0.1)',
                borderRadius: 8,
                padding: 12,
                marginBottom: 12,
                border: `1px solid ${running ? 'var(--ok)' : 'var(--border)'}`,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: '50%',
                    background: running ? '#22c55e' : '#94a3b8',
                    boxShadow: running ? '0 0 8px #22c55e' : 'none',
                  }}
                />
                <span style={{ fontWeight: 700, color: running ? 'var(--ok)' : 'var(--text-2)' }}>
                  {running ? 'PUMP RUNNING' : 'PUMP STOPPED'}
                </span>
              </div>
              <div style={{ fontSize: 11, color: 'var(--text-3)', marginTop: 4 }}>
                {running ? `AUTO: Filling tank — motor stops at 96% (now ${level}%)` : 'Motor idle'}
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10, marginBottom: 14 }}>
              <button
                onClick={() => setPump(true)}
                disabled={busy || running}
                style={{
                  flex: 1,
                  padding: '10px 16px',
                  borderRadius: 8,
                  border: 'none',
                  background: '#22c55e',
                  color: '#fff',
                  fontWeight: 700,
                  fontSize: 12,
                  cursor: busy || running ? 'not-allowed' : 'pointer',
                  opacity: busy || running ? 0.5 : 1,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6,
                }}
              >
                <Icon.play size={14} /> Start Pump
              </button>
              <button
                onClick={() => setPump(false)}
                disabled={busy || !running}
                style={{
                  flex: 1,
                  padding: '10px 16px',
                  borderRadius: 8,
                  border: 'none',
                  background: '#ef4444',
                  color: '#fff',
                  fontWeight: 700,
                  fontSize: 12,
                  cursor: busy || !running ? 'not-allowed' : 'pointer',
                  opacity: busy || !running ? 0.5 : 1,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6,
                }}
              >
                <Icon.stopc size={14} /> Stop Pump
              </button>
            </div>

            <div style={{ marginBottom: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                <span style={{ fontSize: 12, color: 'var(--text-2)' }}>Tank level</span>
                <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--brand)' }}>
                  {num(level, 0)}%
                </span>
              </div>
              <div
                style={{
                  position: 'relative',
                  height: 8,
                  background: 'var(--border)',
                  borderRadius: 4,
                }}
              >
                <div
                  style={{
                    position: 'absolute',
                    left: 0,
                    top: 0,
                    height: '100%',
                    width: `${Math.min(100, level)}%`,
                    background: 'var(--brand)',
                    borderRadius: 4,
                  }}
                />
                <div
                  style={{ position: 'absolute', left: '40%', top: -2, width: 2, height: 12, background: '#22c55e' }}
                  title="Start < 40%"
                />
                <div
                  style={{ position: 'absolute', left: '96%', top: -2, width: 2, height: 12, background: '#ef4444' }}
                  title="Stop > 96%"
                />
              </div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  marginTop: 4,
                  fontSize: 10,
                  color: 'var(--text-3)',
                }}
              >
                <span>
                  <span style={{ color: '#22c55e' }}>■</span> Start &lt; 40%
                </span>
                <span>
                  <span style={{ color: '#ef4444' }}>■</span> Stop &gt; 96%
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ fontSize: 12, color: 'var(--text-2)' }}>Mode:</span>
              <button
                onClick={() => setMode('AUTO')}
                style={{
                  padding: '6px 16px',
                  borderRadius: 6,
                  border: 'none',
                  background: mode === 'AUTO' ? 'var(--brand)' : 'var(--border)',
                  color: mode === 'AUTO' ? '#fff' : 'var(--text-2)',
                  fontWeight: 600,
                  fontSize: 12,
                  cursor: 'pointer',
                }}
              >
                AUTO
              </button>
              <button
                onClick={() => setMode('MANUAL')}
                style={{
                  padding: '6px 16px',
                  borderRadius: 6,
                  border: 'none',
                  background: mode === 'MANUAL' ? 'var(--brand)' : 'var(--border)',
                  color: mode === 'MANUAL' ? '#fff' : 'var(--text-2)',
                  fontWeight: 600,
                  fontSize: 12,
                  cursor: 'pointer',
                }}
              >
                MANUAL
              </button>
            </div>
          </Card>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
        <Card title="FLOW METER">
          <div style={{ display: 'flex', gap: 20, marginBottom: 12 }}>
            <div>
              <div style={{ fontSize: 11, color: 'var(--text-3)' }}>Flow Rate</div>
              <div style={{ fontSize: 22, fontWeight: 700 }}>
                {num(flowMeter?.flow_rate_m3h || 2.46, 2)}
                <span style={{ fontSize: 12, color: 'var(--text-3)' }}> m³/h</span>
              </div>
            </div>
            <div>
              <div style={{ fontSize: 11, color: 'var(--text-3)' }}>Total Flow Today</div>
              <div style={{ fontSize: 22, fontWeight: 700 }}>
                {num(flowMeter?.cumulative_flow_m3 || 20.56, 2)}
                <span style={{ fontSize: 12, color: 'var(--text-3)' }}> m³</span>
              </div>
            </div>
          </div>
          <MiniBars data={FLOW_TREND} color="#14b8a6" />
        </Card>

        <Card title="WATER TABLE (UNDERGROUND)">
          <div style={{ display: 'flex', gap: 20, marginBottom: 12 }}>
            <div>
              <div style={{ fontSize: 11, color: 'var(--text-3)' }}>Level</div>
              <div style={{ fontSize: 22, fontWeight: 700 }}>
                {num(waterTable, 2)}
                <span style={{ fontSize: 12, color: 'var(--text-3)' }}> m</span>
              </div>
            </div>
            <div>
              <div style={{ fontSize: 11, color: 'var(--text-3)' }}>Status</div>
              <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--ok)' }}>Stable</div>
            </div>
          </div>
          <MiniBars data={TABLE_TREND} color="#3b82f6" />
        </Card>

        <Card title="ENERGY CONSUMPTION (kWh)">
          <div style={{ display: 'flex', gap: 6, marginBottom: 12 }}>
            {['Day', 'Week', 'Month'].map((label) => (
              <button
                key={label}
                style={{
                  padding: '4px 12px',
                  borderRadius: 6,
                  border: 'none',
                  fontSize: 11,
                  fontWeight: 600,
                  background: label === 'Day' ? 'var(--brand)' : 'var(--border)',
                  color: label === 'Day' ? '#fff' : 'var(--text-2)',
                  cursor: 'pointer',
                }}
              >
                {label}
              </button>
            ))}
          </div>
          <MiniBars data={ENERGY_TREND} color="#3b82f6" />
        </Card>

        <Card
          title="RECENT ALARMS / EVENTS"
          action={<span style={{ fontSize: 11, color: 'var(--brand)', cursor: 'pointer' }}>View All</span>}
        >
          <ActivityRow
            icon={<Icon.checkCircle size={14} />}
            iconColor="var(--ok)"
            title="Pump Started"
            desc="Auto mode: pump started"
            time="11:56 PM"
          />
          <ActivityRow
            icon={<Icon.checkCircle size={14} />}
            iconColor="var(--ok)"
            title="Power Restored"
            desc="Power supply restored"
            time="11:45 PM"
          />
          <ActivityRow
            icon={<Icon.alert size={14} />}
            iconColor="var(--crit)"
            title="Float Switch Active"
            desc="Tank level low, pump started"
            time="11:42 PM"
          />
          <ActivityRow
            icon={<Icon.checkCircle size={14} />}
            iconColor="var(--text-3)"
            title="Dry Run Protection OK"
            desc="Water level normal"
            time="11:35 PM"
          />
        </Card>
      </div>
    </div>
  )
}
