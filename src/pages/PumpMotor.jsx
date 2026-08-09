import Icon from '../components/Icons'
import { Card, PageTitle } from '../components/ui'
import { BarChart, Gauge } from '../components/charts'
import QuickControl from '../components/QuickControl'
import { fmtTime, hms } from '../lib/format'

export default function PumpMotor({ snap, can }) {
  const { live, history } = snap

  const runHours = history.daily
    .slice(-14)
    .map((d) => ({ label: d.label, full: d.label, v: d.runHours }))
  const starts = history.daily
    .slice(-14)
    .map((d) => ({ label: d.label, full: d.label, v: d.starts }))

  return (
    <>
      <PageTitle title="Pump & Motor" crumb="Submersible pump · 1.5 kW / 2 HP · Model MT-SP150">
        <span className={`badge ${live.pumpRunning ? 'ok' : 'neutral'}`} style={{ fontSize: 13 }}>
          {live.pumpRunning ? '● RUNNING' : '■ STOPPED'}
        </span>
      </PageTitle>

      <div className="grid-4">
        <Card>
          <div className="big-metric">
            <div className="v">{hms(live.todayRunSec)}</div>
            <div className="l">Today Run Time</div>
          </div>
        </Card>
        <Card>
          <div className="big-metric">
            <div className="v">{hms(live.totalRunSec)}</div>
            <div className="l">Total Run Time</div>
          </div>
        </Card>
        <Card>
          <div className="big-metric">
            <div className="v" style={{ color: 'var(--brand)' }}>
              {live.startsToday}
            </div>
            <div className="l">Starts Today</div>
          </div>
        </Card>
        <Card>
          <div className="big-metric">
            <div className="v">{live.totalStarts.toLocaleString()}</div>
            <div className="l">Lifetime Starts</div>
          </div>
        </Card>
      </div>

      <div className="dash-mid mt">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <Card title="Motor Health">
            <div style={{ display: 'flex', gap: 22, flexWrap: 'wrap', justifyContent: 'space-around' }}>
              <Gauge
                value={live.motorTemp}
                min={20}
                max={80}
                unit="°C"
                label="Winding Temp"
                color={
                  live.motorTemp > 65
                    ? 'var(--crit)'
                    : live.motorTemp > 58
                      ? 'var(--warn)'
                      : 'var(--ok)'
                }
                format={(v) => v.toFixed(1)}
              />
              <Gauge
                value={live.vibration}
                min={0}
                max={7}
                unit="mm/s"
                label="Vibration"
                color={live.vibration > 4.5 ? 'var(--warn)' : 'var(--ok)'}
                format={(v) => v.toFixed(1)}
              />
              <Gauge
                value={live.insulation}
                min={0}
                max={100}
                unit="MΩ"
                label="Insulation"
                color={live.insulation < 10 ? 'var(--crit)' : 'var(--ok)'}
                format={(v) => v.toFixed(0)}
              />
              <Gauge
                value={live.current}
                min={0}
                max={12}
                unit="A"
                label="Motor Current"
                color={live.current > 9.5 ? 'var(--crit)' : 'var(--brand)'}
                format={(v) => v.toFixed(2)}
              />
            </div>
          </Card>

          <Card title="Daily Run Hours — last 14 days">
            <BarChart data={runHours} height={170} unit="h" labelEvery={2} />
          </Card>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <QuickControl live={live} can={can} />

          <Card title="Pump Details">
            <div className="kv-list">
              <div className="kv-row">
                <span className="k">Status</span>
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
                <span className="k">Rated Power</span>
                <span className="v">1.5 kW / 2 HP</span>
              </div>
              <div className="kv-row">
                <span className="k">Rated Current</span>
                <span className="v">8.9 A</span>
              </div>
              <div className="kv-row">
                <span className="k">Rated Head</span>
                <span className="v">42 m</span>
              </div>
              <div className="kv-row">
                <span className="k">Installation Depth</span>
                <span className="v">28 m</span>
              </div>
              <div className="kv-row">
                <span className="k">Installed</span>
                <span className="v">14 Mar 2024</span>
              </div>
              <div className="kv-row">
                <span className="k">Last Service</span>
                <span className="v">02 Jun 2026</span>
              </div>
            </div>
          </Card>

          <Card title="Protection Status">
            <div className="kv-list">
              <div className="kv-row">
                <span className="k">
                  <Icon.shield size={14} /> Overload Trip
                </span>
                <span className="v">
                  9.50 A · <span style={{ color: 'var(--ok)' }}>Armed</span>
                </span>
              </div>
              <div className="kv-row">
                <span className="k">
                  <Icon.droplet size={14} /> Dry Run
                </span>
                <span className="v">
                  13.5 m cutoff · <span style={{ color: 'var(--ok)' }}>Armed</span>
                </span>
              </div>
              <div className="kv-row">
                <span className="k">
                  <Icon.bolt size={14} /> Under-voltage
                </span>
                <span className="v">
                  195 V · <span style={{ color: 'var(--ok)' }}>Armed</span>
                </span>
              </div>
              <div className="kv-row">
                <span className="k">
                  <Icon.bolt size={14} /> Over-voltage
                </span>
                <span className="v">
                  250 V · <span style={{ color: 'var(--ok)' }}>Armed</span>
                </span>
              </div>
              <div className="kv-row">
                <span className="k">
                  <Icon.thermometer size={14} /> Thermal
                </span>
                <span className="v">
                  68 °C · <span style={{ color: 'var(--ok)' }}>Armed</span>
                </span>
              </div>
            </div>
          </Card>
        </div>
      </div>

      <Card title="Starts per Day — last 14 days" className="mt">
        <BarChart
          data={starts}
          height={160}
          unit="starts"
          color="var(--chart-area-2)"
          labelEvery={2}
        />
      </Card>
    </>
  )
}
