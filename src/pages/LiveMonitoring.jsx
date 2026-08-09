import { Card, PageTitle } from '../components/ui'
import { LineChart, Gauge } from '../components/charts'
import { clockTime, fmtTimeSec } from '../lib/format'

export default function LiveMonitoring({ snap }) {
  const { live, buffer } = snap
  const series = (key) => buffer.map((b) => ({ ...b, v: b[key] }))

  return (
    <>
      <PageTitle title="Live Monitoring" crumb="Real-time telemetry · 2-second refresh">
        <span className="live-dot">
          <i /> LIVE · updated {fmtTimeSec(live.lastUpdated)}
        </span>
      </PageTitle>

      <div className="grid-4">
        <Card>
          <div className="big-metric">
            <div className="v" style={{ color: 'var(--brand)' }}>
              {live.voltage.toFixed(1)}
              <small> V</small>
            </div>
            <div className="l">Voltage</div>
          </div>
        </Card>
        <Card>
          <div className="big-metric">
            <div className="v" style={{ color: 'var(--ok)' }}>
              {live.current.toFixed(2)}
              <small> A</small>
            </div>
            <div className="l">Current</div>
          </div>
        </Card>
        <Card>
          <div className="big-metric">
            <div className="v" style={{ color: 'var(--warn)' }}>
              {live.power.toFixed(2)}
              <small> kW</small>
            </div>
            <div className="l">Active Power</div>
          </div>
        </Card>
        <Card>
          <div className="big-metric">
            <div className="v" style={{ color: 'var(--info)' }}>
              {live.flowRate.toFixed(2)}
              <small> m³/h</small>
            </div>
            <div className="l">Flow Rate</div>
          </div>
        </Card>
      </div>

      <div className="grid-2 mt">
        <Card title="Voltage (V) — last 3 minutes">
          <LineChart
            data={series('voltage')}
            height={170}
            unit="V"
            yMin={220}
            yMax={240}
            formatX={clockTime}
            labelEvery={22}
          />
        </Card>
        <Card title="Current (A) — last 3 minutes">
          <LineChart
            data={series('current')}
            height={170}
            unit="A"
            color="var(--ok)"
            yMin={0}
            yMax={10}
            formatX={clockTime}
            labelEvery={22}
          />
        </Card>
        <Card title="Active Power (kW) — last 3 minutes">
          <LineChart
            data={series('power')}
            height={170}
            unit="kW"
            color="var(--warn)"
            yMin={0}
            yMax={2.5}
            formatX={clockTime}
            labelEvery={22}
            formatV={(v) => (+v).toFixed(1)}
          />
        </Card>
        <Card title="Flow Rate (m³/h) — last 3 minutes">
          <LineChart
            data={series('flow')}
            height={170}
            unit="m³/h"
            color="var(--chart-area-2)"
            yMin={0}
            yMax={3.5}
            formatX={clockTime}
            labelEvery={22}
            formatV={(v) => (+v).toFixed(1)}
          />
        </Card>
      </div>

      <Card title="Instantaneous Gauges" className="mt">
        <div style={{ display: 'flex', gap: 26, flexWrap: 'wrap', justifyContent: 'space-around' }}>
          <Gauge
            value={live.voltage}
            min={180}
            max={260}
            unit="V"
            label="Voltage"
            color={live.voltage < 207 || live.voltage > 242 ? 'var(--crit)' : 'var(--brand)'}
            format={(v) => v.toFixed(1)}
          />
          <Gauge
            value={live.current}
            min={0}
            max={12}
            unit="A"
            label="Current"
            color={live.current > 9.5 ? 'var(--crit)' : 'var(--ok)'}
            format={(v) => v.toFixed(2)}
          />
          <Gauge
            value={live.power}
            min={0}
            max={3}
            unit="kW"
            label="Power"
            color="var(--warn)"
            format={(v) => v.toFixed(2)}
          />
          <Gauge
            value={live.pf}
            min={0.7}
            max={1}
            unit="PF"
            label="Power Factor"
            color={live.pf >= 0.95 ? 'var(--ok)' : 'var(--warn)'}
            format={(v) => v.toFixed(2)}
          />
          <Gauge
            value={live.freq}
            min={49}
            max={51}
            unit="Hz"
            label="Frequency"
            color="var(--info)"
            format={(v) => v.toFixed(2)}
          />
          <Gauge
            value={live.tankLevel}
            min={0}
            max={100}
            unit="%"
            label="Tank Level"
            color="var(--brand)"
            format={(v) => v.toFixed(0)}
          />
        </div>
      </Card>
    </>
  )
}
