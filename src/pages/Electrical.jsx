import { useMemo } from 'react'
import { Card, PageTitle, HBar } from '../components/ui'
import { LineChart } from '../components/charts'

function voltageStatus(v) {
  if (v < 207) return ['Under-voltage', 'crit']
  if (v > 242) return ['Over-voltage', 'crit']
  return ['Normal', 'ok']
}

export default function Electrical({ snap }) {
  const { live, buffer } = snap

  const derived = useMemo(() => {
    const apparent = (live.voltage * live.current) / 1000
    const active = live.power
    const reactive = Math.sqrt(Math.max(0, apparent * apparent - active * active))
    return {
      apparent,
      reactive,
      thdV: 2.1 + (live.voltage % 1) * 1.2,
      thdI: 4.6 + (live.current % 1) * 2.4,
      maxDemand: 2.14,
      neutral: 0.18 + (live.current % 1) * 0.1,
    }
  }, [live])

  const voltSeries = buffer.map((b) => ({ ...b, v: b.voltage }))

  const registers = [
    ['Line Voltage (L-N)', `${live.voltage.toFixed(1)} V`, '207 – 242 V', voltageStatus(live.voltage)],
    [
      'Load Current',
      `${live.current.toFixed(2)} A`,
      '≤ 9.50 A',
      live.current > 9.5 ? ['High', 'crit'] : ['Normal', 'ok'],
    ],
    ['Active Power', `${live.power.toFixed(3)} kW`, '≤ 2.20 kW', ['Normal', 'ok']],
    ['Apparent Power', `${derived.apparent.toFixed(3)} kVA`, '—', ['Normal', 'ok']],
    ['Reactive Power', `${derived.reactive.toFixed(3)} kVAr`, '—', ['Normal', 'ok']],
    ['Power Factor', live.pf.toFixed(3), '≥ 0.90', live.pf >= 0.9 ? ['Good', 'ok'] : ['Low', 'warn']],
    ['Frequency', `${live.freq.toFixed(2)} Hz`, '49.5 – 50.5 Hz', ['Normal', 'ok']],
    ['Voltage THD', `${derived.thdV.toFixed(1)} %`, '≤ 8 %', ['Normal', 'ok']],
    ['Current THD', `${derived.thdI.toFixed(1)} %`, '≤ 15 %', ['Normal', 'ok']],
    ['Neutral Current', `${derived.neutral.toFixed(2)} A`, '≤ 1.0 A', ['Normal', 'ok']],
    ['Energy Import (Total)', `${live.energyTotal.toFixed(2)} kWh`, 'Cumulative', ['—', 'ok']],
    ['Max Demand (30d)', `${derived.maxDemand.toFixed(2)} kW`, '—', ['—', 'ok']],
  ]

  const meterSerial =
    snap.sites.find((s) => s.id === snap.siteId)?.energy_meter_serial || 'unassigned'

  return (
    <>
      <PageTitle
        title="Electrical Parameters"
        crumb={`Energy meter · single phase 230 V / 50 Hz · Meter ID ${meterSerial}`}
      />

      <div className="grid-3">
        <Card title="Voltage Quality">
          <div className="chart-kpis">
            <div className="chart-kpi">
              <div className="k-label">Live</div>
              <div className="k-value" style={{ color: 'var(--brand)' }}>
                {live.voltage.toFixed(1)} <small>V</small>
              </div>
            </div>
            <div className="chart-kpi">
              <div className="k-label">Sag events (7d)</div>
              <div className="k-value">2</div>
            </div>
            <div className="chart-kpi">
              <div className="k-label">Swell events (7d)</div>
              <div className="k-value">0</div>
            </div>
          </div>
          <div style={{ marginTop: 8 }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: 11.5,
                color: 'var(--text-3)',
                marginBottom: 5,
              }}
            >
              <span>207 V</span>
              <span>230 V nominal</span>
              <span>242 V</span>
            </div>
            <HBar
              value={live.voltage - 207}
              max={35}
              color={voltageStatus(live.voltage)[1] === 'ok' ? 'var(--ok)' : 'var(--crit)'}
            />
          </div>
        </Card>

        <Card title="Load">
          <div className="chart-kpis">
            <div className="chart-kpi">
              <div className="k-label">Current</div>
              <div className="k-value" style={{ color: 'var(--ok)' }}>
                {live.current.toFixed(2)} <small>A</small>
              </div>
            </div>
            <div className="chart-kpi">
              <div className="k-label">Overload limit</div>
              <div className="k-value">
                9.50 <small>A</small>
              </div>
            </div>
          </div>
          <div style={{ marginTop: 8 }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: 11.5,
                color: 'var(--text-3)',
                marginBottom: 5,
              }}
            >
              <span>Load factor</span>
              <span>{((live.current / 9.5) * 100).toFixed(0)}% of trip limit</span>
            </div>
            <HBar
              value={live.current}
              max={9.5}
              color={live.current > 8.9 ? 'var(--warn)' : 'var(--ok)'}
            />
          </div>
        </Card>

        <Card title="Power Triangle">
          <div className="kv-list">
            <div className="kv-row">
              <span className="k">Active (P)</span>
              <span className="v">{live.power.toFixed(3)} kW</span>
            </div>
            <div className="kv-row">
              <span className="k">Apparent (S)</span>
              <span className="v">{derived.apparent.toFixed(3)} kVA</span>
            </div>
            <div className="kv-row">
              <span className="k">Reactive (Q)</span>
              <span className="v">{derived.reactive.toFixed(3)} kVAr</span>
            </div>
            <div className="kv-row">
              <span className="k">cos φ</span>
              <span className="v" style={{ color: live.pf >= 0.95 ? 'var(--ok)' : 'var(--warn)' }}>
                {live.pf.toFixed(3)}
              </span>
            </div>
          </div>
        </Card>
      </div>

      <Card title="Voltage Trend — last 3 minutes" className="mt">
        <LineChart
          data={voltSeries}
          height={180}
          unit="V"
          yMin={220}
          yMax={240}
          formatX={(d) =>
            new Date(d.t).toLocaleTimeString('en-US', {
              hour: '2-digit',
              minute: '2-digit',
              second: '2-digit',
              hour12: false,
            })
          }
          labelEvery={18}
        />
      </Card>

      <Card title="All Meter Registers" className="mt">
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th>Parameter</th>
                <th>Live Value</th>
                <th>Acceptable Range</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {registers.map(([name, value, range, [label, tone]]) => (
                <tr key={name}>
                  <td className="td-strong">{name}</td>
                  <td>{value}</td>
                  <td className="td-muted">{range}</td>
                  <td>
                    <span className={`badge ${tone}`}>{label}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  )
}
