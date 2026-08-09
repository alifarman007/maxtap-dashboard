import { Card, PageTitle } from '../components/ui'
import { LineChart } from '../components/charts'
import WeatherCard from '../components/WeatherCard'

export default function Aquifer({ snap }) {
  const { live, history, siteId } = snap

  const dailyDepth = history.daily.map((d) => ({ label: d.label, v: d.avgDepth }))
  const drawdown = live.pumpRunning ? live.waterTable - 12.08 : 0

  return (
    <>
      <PageTitle
        title="Water Table (Aquifer)"
        crumb="Borehole BH-01 · depth sensor at 30 m · static level ref. 12.08 m"
      >
        <span className="badge ok" style={{ fontSize: 12.6 }}>
          Stable
        </span>
      </PageTitle>

      <div className="grid-4">
        <Card>
          <div className="big-metric">
            <div className="v" style={{ color: 'var(--info)' }}>
              {live.waterTable.toFixed(2)}
              <small> m</small>
            </div>
            <div className="l">Current Depth (below GL)</div>
          </div>
        </Card>
        <Card>
          <div className="big-metric">
            <div className="v">
              12.08
              <small> m</small>
            </div>
            <div className="l">Static Water Level</div>
          </div>
        </Card>
        <Card>
          <div className="big-metric">
            <div className="v" style={{ color: drawdown > 0.4 ? 'var(--warn)' : 'var(--ok)' }}>
              {Math.max(0, drawdown).toFixed(2)}
              <small> m</small>
            </div>
            <div className="l">Current Drawdown</div>
          </div>
        </Card>
        <Card>
          <div className="big-metric">
            <div className="v" style={{ color: 'var(--crit)' }}>
              13.50
              <small> m</small>
            </div>
            <div className="l">Dry-run Cutoff Depth</div>
          </div>
        </Card>
      </div>

      <Card title="Water Table Depth — today (10-minute samples)" className="mt">
        <LineChart
          data={history.table24h}
          height={210}
          unit="m"
          color="var(--chart-area-2)"
          yMin={11.5}
          yMax={13.5}
          formatX={(d) => `${String(Math.floor(d.h)).padStart(2, '0')}:00`}
          labelEvery={24}
          formatV={(v) => (+v).toFixed(1)}
        />
        <div className="diagram-note">
          Depth increases while pumping (drawdown) and recovers when the pump rests. Depth is
          measured below ground level — lower on the chart is deeper.
        </div>
      </Card>

      <div className="dash-mid mt">
        <Card title="Daily Average Depth — last 30 days">
          <LineChart
            data={dailyDepth}
            height={190}
            unit="m"
            yMin={11.5}
            yMax={13.5}
            showDots
            labelEvery={5}
            formatV={(v) => (+v).toFixed(1)}
          />
        </Card>

        <Card title="Aquifer Health">
          <div className="kv-list">
            <div className="kv-row">
              <span className="k">Trend (30 days)</span>
              <span className="v" style={{ color: 'var(--ok)' }}>
                +0.04 m recovery
              </span>
            </div>
            <div className="kv-row">
              <span className="k">Seasonal variation</span>
              <span className="v">±0.6 m</span>
            </div>
            <div className="kv-row">
              <span className="k">Recovery rate (avg)</span>
              <span className="v">0.22 m/h</span>
            </div>
            <div className="kv-row">
              <span className="k">Drawdown at max duty</span>
              <span className="v">0.48 m</span>
            </div>
            <div className="kv-row">
              <span className="k">Pump intake depth</span>
              <span className="v">28.0 m</span>
            </div>
            <div className="kv-row">
              <span className="k">Safety margin</span>
              <span className="v" style={{ color: 'var(--ok)' }}>
                14.6 m above intake
              </span>
            </div>
            <div className="kv-row">
              <span className="k">Dry-run protection</span>
              <span className="v" style={{ color: 'var(--ok)' }}>
                Armed at 13.50 m
              </span>
            </div>
          </div>
        </Card>
      </div>

      <div className="mt">
        <WeatherCard siteId={siteId} />
        <p className="diagram-note" style={{ marginTop: 12 }}>
          Rainfall contributes to groundwater recharge. Heavy rain typically raises the water table
          within 2-7 days depending on soil permeability.
        </p>
      </div>
    </>
  )
}
