import Icon from '../components/Icons'
import { Card, PageTitle, HBar } from '../components/ui'
import { fmtTime } from '../lib/format'

const IO_CHANNELS = [
  ['Energy meter (RS-485)', 'OK'],
  ['Water meter (pulse)', 'OK'],
  ['Ultrasonic level sensor', 'OK'],
  ['Float switch', 'OK'],
  ['Water table probe', 'OK'],
  ['Motor relay output', 'OK'],
  ['Motor temp sensor (PT100)', 'OK'],
]

const STORAGE = [
  ['Flash log storage', 34, '34% of 8 GB used'],
  ['RAM usage', 47, '47% of 256 MB'],
  ['Offline buffer', 3, '3% — syncs when connection restores'],
]

export default function DeviceStatus({ snap }) {
  const { live, sites, siteId } = snap
  const site = sites.find((s) => s.id === siteId)
  const bars = Math.round((live.signal / 31) * 5)

  return (
    <>
      <PageTitle title="Device Status" crumb="MAX TAP Controller MT-C200 · GSM/GPRS telemetry">
        <span className={`tb-pill ${live.online ? 'online' : 'offline'}`}>
          <Icon.wifi size={14} /> {live.online ? 'Online' : 'Offline'} <span className="dot" />
        </span>
      </PageTitle>

      <div className="dash-mid">
        <Card title="Controller">
          <div style={{ display: 'flex', gap: 16, alignItems: 'center', marginBottom: 14 }}>
            <div className="dev-logo">
              <Icon.device size={26} />
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: 16 }}>MAX TAP MT-C200</div>
              <div style={{ color: 'var(--text-2)', fontSize: 12.6 }}>
                Serial MTC2-2024-00871 · {site?.name}
              </div>
            </div>
            <span className="badge ok" style={{ marginLeft: 'auto' }}>
              HEALTHY
            </span>
          </div>

          <div className="kv-list">
            <div className="kv-row">
              <span className="k">Firmware</span>
              <span className="v">v3.4.2 (stable)</span>
            </div>
            <div className="kv-row">
              <span className="k">Hardware rev.</span>
              <span className="v">C200-R4</span>
            </div>
            <div className="kv-row">
              <span className="k">Uptime</span>
              <span className="v">18 d 06 h 42 m</span>
            </div>
            <div className="kv-row">
              <span className="k">Last reboot</span>
              <span className="v">05 Jul 2026 · scheduled</span>
            </div>
            <div className="kv-row">
              <span className="k">Last data sync</span>
              <span className="v">{fmtTime(live.lastUpdated)}</span>
            </div>
            <div className="kv-row">
              <span className="k">Config version</span>
              <span className="v">cfg-2026-06-30-a</span>
            </div>
            <div className="kv-row">
              <span className="k">RTC drift</span>
              <span className="v">+0.8 s / month</span>
            </div>
            <div className="kv-row">
              <span className="k">Internal temp</span>
              <span className="v">41.2 °C</span>
            </div>
            <div className="kv-row">
              <span className="k">Supply (12 V rail)</span>
              <span className="v">12.14 V</span>
            </div>
            <div className="kv-row">
              <span className="k">Backup battery</span>
              <span className="v" style={{ color: 'var(--ok)' }}>
                92 % · Good
              </span>
            </div>
          </div>
        </Card>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <Card title="Connectivity">
            <div className="kv-list">
              <div className="kv-row">
                <span className="k">
                  <Icon.wifi size={14} /> GSM Signal
                </span>
                <span className="v" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span className="signal-bars">
                    {[6, 10, 14, 18, 22].map((h, i) => (
                      <i key={i} className={i < bars ? 'on' : ''} style={{ height: h }} />
                    ))}
                  </span>
                  {live.signal}/31
                </span>
              </div>
              <div className="kv-row">
                <span className="k">Network</span>
                <span className="v">Grameenphone · LTE Cat-M1</span>
              </div>
              <div className="kv-row">
                <span className="k">IMEI</span>
                <span className="v">867530041228763</span>
              </div>
              <div className="kv-row">
                <span className="k">SIM / ICCID</span>
                <span className="v">…4471 · Active</span>
              </div>
              <div className="kv-row">
                <span className="k">Data used (month)</span>
                <span className="v">38.2 MB of 100 MB</span>
              </div>
              <div className="kv-row">
                <span className="k">Report interval</span>
                <span className="v">2 s live · 5 min stored</span>
              </div>
              <div className="kv-row">
                <span className="k">Packet loss (24 h)</span>
                <span className="v" style={{ color: 'var(--ok)' }}>
                  0.3 %
                </span>
              </div>
            </div>
          </Card>

          <Card title="I/O & Sensors">
            <div className="kv-list">
              {IO_CHANNELS.map(([name, status]) => (
                <div className="kv-row" key={name}>
                  <span className="k">{name}</span>
                  <span className="v" style={{ color: 'var(--ok)' }}>
                    <Icon.checkCircle size={13} style={{ verticalAlign: '-2px', marginRight: 5 }} />
                    {status}
                  </span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>

      <Card className="mt" title="Storage & Memory">
        <div className="grid-3">
          {STORAGE.map(([name, pct, note]) => (
            <div key={name}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: 12.6,
                  fontWeight: 700,
                  marginBottom: 7,
                }}
              >
                <span>{name}</span>
                <span style={{ color: 'var(--text-2)' }}>{pct}%</span>
              </div>
              <HBar value={pct} color={pct > 80 ? 'var(--warn)' : 'var(--brand)'} />
              <div style={{ fontSize: 11.6, color: 'var(--text-3)', marginTop: 6 }}>{note}</div>
            </div>
          ))}
        </div>
      </Card>
    </>
  )
}
