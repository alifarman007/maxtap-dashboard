import { Card, PageTitle } from '../components/ui'
import { LineChart, BarChart, Gauge } from '../components/charts'

export default function FlowMonitoring({ snap }) {
  const { live, history } = snap

  const daily = history.daily.slice(-14).map((d) => ({ label: d.label, full: d.label, v: d.m3 }))
  const avg7 = history.daily.slice(-7).reduce((sum, d) => sum + d.m3, 0) / 7
  const specificEnergy = live.power > 0 && live.flowRate > 0 ? live.power / live.flowRate : 0

  const meterSerial = snap.sites.find((s) => s.id === snap.siteId)?.water_meter_serial || 'unassigned'

  return (
    <>
      <PageTitle
        title="Flow Monitoring"
        crumb={`Water meter · DN25 electromagnetic · Meter ID ${meterSerial}`}
      />

      <div className="grid-4">
        <Card>
          <div className="big-metric">
            <div className="v" style={{ color: 'var(--brand)' }}>
              {live.flowRate.toFixed(2)}
              <small> m³/h</small>
            </div>
            <div className="l">Live Flow Rate</div>
          </div>
        </Card>
        <Card>
          <div className="big-metric">
            <div className="v">
              {live.flowToday.toFixed(2)}
              <small> m³</small>
            </div>
            <div className="l">Total Flow Today</div>
          </div>
        </Card>
        <Card>
          <div className="big-metric">
            <div className="v">
              {avg7.toFixed(1)}
              <small> m³</small>
            </div>
            <div className="l">Daily Average (7d)</div>
          </div>
        </Card>
        <Card>
          <div className="big-metric">
            <div className="v">
              {live.flowTotal.toLocaleString(undefined, { maximumFractionDigits: 1 })}
              <small> m³</small>
            </div>
            <div className="l">Lifetime Totalizer</div>
          </div>
        </Card>
      </div>

      <div className="dash-mid mt">
        <Card title="Flow Rate — today (10-minute samples)">
          <LineChart
            data={history.flow24h}
            height={220}
            unit="m³/h"
            yMin={0}
            formatX={(d) => `${String(Math.floor(d.h)).padStart(2, '0')}:00`}
            labelEvery={24}
          />
          <div className="diagram-note">
            Morning &amp; evening peaks follow household demand; zero flow = pump idle.
          </div>
        </Card>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <Card title="Live Gauge">
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <Gauge
                value={live.flowRate}
                min={0}
                max={4}
                unit="m³/h"
                label="Flow Rate"
                size={190}
                color="var(--brand)"
                format={(v) => v.toFixed(2)}
              />
            </div>
          </Card>

          <Card title="Pumping Efficiency">
            <div className="kv-list">
              <div className="kv-row">
                <span className="k">Specific energy</span>
                <span className="v">{specificEnergy ? specificEnergy.toFixed(2) : '—'} kWh/m³</span>
              </div>
              <div className="kv-row">
                <span className="k">Design flow</span>
                <span className="v">2.60 m³/h</span>
              </div>
              <div className="kv-row">
                <span className="k">Flow vs design</span>
                <span className="v" style={{ color: 'var(--ok)' }}>
                  {((live.flowRate / 2.6) * 100).toFixed(0)} %
                </span>
              </div>
              <div className="kv-row">
                <span className="k">Meter accuracy class</span>
                <span className="v">±0.5 %</span>
              </div>
              <div className="kv-row">
                <span className="k">Last verification</span>
                <span className="v">11 Jan 2026</span>
              </div>
            </div>
          </Card>
        </div>
      </div>

      <Card title="Daily Water Delivered — last 14 days" className="mt">
        <BarChart data={daily} height={185} unit="m³" labelEvery={2} />
      </Card>
    </>
  )
}
