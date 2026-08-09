import Icon from '../components/Icons'
import { Card, PageTitle } from '../components/ui'
import { LineChart, TankGauge } from '../components/charts'
import { fmtTime } from '../lib/format'

export default function WaterLevel({ snap }) {
  const { live, history } = snap
  const status = live.tankLevel >= 85 ? 'FULL' : live.tankLevel >= 40 ? 'NORMAL' : 'LOW'
  const capacity = 5
  const stored = (live.tankLevel / 100) * capacity

  return (
    <>
      <PageTitle
        title="Water Level"
        crumb="Overhead tank · 5,000 L capacity · Ultrasonic sensor UL-42"
      />

      <div className="dash-mid">
        <Card title="Tank Level — today (10-minute samples)">
          <div className="chart-kpis">
            <div className="chart-kpi">
              <div className="k-label">Current Level</div>
              <div className="k-value" style={{ color: 'var(--brand)' }}>
                {live.tankLevel.toFixed(1)} <small>%</small>
              </div>
            </div>
            <div className="chart-kpi">
              <div className="k-label">Stored Volume</div>
              <div className="k-value">
                {stored.toFixed(2)} <small>m³</small>
              </div>
            </div>
            <div className="chart-kpi">
              <div className="k-label">Status</div>
              <div className="k-value" style={{ color: 'var(--ok)' }}>
                {status}
              </div>
            </div>
          </div>
          <LineChart
            data={history.level24h}
            height={210}
            unit="%"
            yMin={0}
            yMax={100}
            formatX={(d) => `${String(Math.floor(d.h)).padStart(2, '0')}:00`}
            labelEvery={24}
          />
        </Card>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <Card title="Tank Gauge">
            <div style={{ display: 'flex', gap: 22, alignItems: 'center', justifyContent: 'center' }}>
              <TankGauge level={live.tankLevel} height={190} width={86} />
              <div>
                <div style={{ fontSize: 34, fontWeight: 800, color: 'var(--brand)' }}>
                  {live.tankLevel.toFixed(0)}%
                </div>
                <span className="badge ok" style={{ marginTop: 4 }}>
                  {status}
                </span>
                <div style={{ fontSize: 12, color: 'var(--text-2)', marginTop: 12, lineHeight: 1.7 }}>
                  {stored.toFixed(2)} m³ of {capacity.toFixed(1)} m³
                  <br />
                  Updated {fmtTime(live.lastUpdated)}
                </div>
              </div>
            </div>
          </Card>

          <Card title="Level Sensors">
            <div className="kv-list">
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
                  <Icon.waves size={14} /> Ultrasonic Sensor
                </span>
                <span className="v" style={{ color: 'var(--ok)' }}>
                  Healthy
                </span>
              </div>
              <div className="kv-row">
                <span className="k">
                  <Icon.droplet size={14} /> Overflow Sensor
                </span>
                <span className="v" style={{ color: 'var(--text-3)' }}>
                  {live.overflow ? 'ACTIVE' : 'Inactive'}
                </span>
              </div>
              <div className="kv-row">
                <span className="k">High-level stop</span>
                <span className="v">96 %</span>
              </div>
              <div className="kv-row">
                <span className="k">Low-level start</span>
                <span className="v">40 %</span>
              </div>
              <div className="kv-row">
                <span className="k">Critical low alarm</span>
                <span className="v">20 %</span>
              </div>
            </div>
          </Card>
        </div>
      </div>

      <Card title="Fill / Drain Summary — today" className="mt">
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th>Window</th>
                <th>Pump State</th>
                <th>Level Change</th>
                <th>Avg Rate</th>
                <th>Note</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>05:40 – 07:55</td>
                <td>
                  <span className="badge ok">Filling</span>
                </td>
                <td className="td-strong">+34%</td>
                <td>+15.1 %/h</td>
                <td className="td-muted">Morning refill after overnight drain</td>
              </tr>
              <tr>
                <td>07:55 – 10:05</td>
                <td>
                  <span className="badge neutral">Idle</span>
                </td>
                <td className="td-strong">−18%</td>
                <td>−8.3 %/h</td>
                <td className="td-muted">Peak morning usage</td>
              </tr>
              <tr>
                <td>10:18 – now</td>
                <td>
                  <span className="badge ok">Filling</span>
                </td>
                <td className="td-strong">+27%</td>
                <td>+11.9 %/h</td>
                <td className="td-muted">Auto start at 40% threshold</td>
              </tr>
            </tbody>
          </table>
        </div>
      </Card>
    </>
  )
}
