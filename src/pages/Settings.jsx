import { useEffect, useState } from 'react'
import Icon from '../components/Icons'
import { Card, PageTitle } from '../components/ui'
import MeterCheck from './settings/MeterCheck'
import SitesPanel from './settings/SitesPanel'
import TuyaPanel from './settings/TuyaPanel'
import SolisPanel from './settings/SolisPanel'
import api from '../lib/api'

const NUMERIC_FIELDS = [
  'lowStart',
  'highStop',
  'critLow',
  'overloadA',
  'underV',
  'overV',
  'dryRunDepth',
  'thermalC',
  'tariff',
  'reportInterval',
]

export default function Settings({ snap, can }) {
  const canEdit = !can || can('settings.edit')

  const [settings, setSettings] = useState(null)
  const [saved, setSaved] = useState(false)
  const [flashMsg, setFlashMsg] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const flash = (msg) => {
    setFlashMsg(msg)
    setTimeout(() => setFlashMsg(''), 2600)
  }

  useEffect(() => {
    setSettings(null)
    api
      .getSettings(snap.siteId)
      .then((r) => setSettings(r.settings))
      .catch((e) => setError(e.message))
  }, [snap.siteId])

  const bind = (key) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value
    setSettings((s) => ({ ...s, [key]: value }))
  }

  const save = async () => {
    setBusy(true)
    setError('')
    try {
      const body = { ...settings }
      NUMERIC_FIELDS.forEach((k) => {
        body[k] = +body[k]
      })
      const { settings: next } = await api.saveSettings(snap.siteId, body)
      setSettings(next)
      setSaved(true)
      setTimeout(() => setSaved(false), 2400)
    } catch (e) {
      setError(e.message)
    }
    setBusy(false)
  }

  if (error && !settings)
    return (
      <Card>
        <div className="card-body">{error}</div>
      </Card>
    )

  if (!settings)
    return (
      <Card>
        <div className="card-body" style={{ color: 'var(--text-2)' }}>
          Loading settings…
        </div>
      </Card>
    )

  const site = snap.sites.find((s) => s.id === snap.siteId)

  return (
    <>
      <PageTitle
        title="Settings"
        crumb={`Site configuration · ${site?.name || snap.siteId} · saved to the controller database`}
      >
        <button
          className="btn-solid"
          onClick={save}
          disabled={!canEdit || busy}
          title={canEdit ? undefined : 'Your role cannot edit settings'}
        >
          <Icon.check size={14} style={{ verticalAlign: '-2px', marginRight: 6 }} />
          {busy ? 'Saving…' : 'Save Changes'}
        </button>
      </PageTitle>

      {!canEdit && (
        <div className="form-error" style={{ marginBottom: 14 }}>
          Read-only — the {"'settings.edit'"} permission is required to change site settings.
        </div>
      )}
      {error && (
        <div className="form-error" style={{ marginBottom: 14 }}>
          {error}
        </div>
      )}

      <div style={{ marginBottom: 16 }}>
        <SitesPanel snap={snap} canEdit={canEdit} flash={flash} />
      </div>

      <fieldset disabled={!canEdit} style={{ border: 'none', margin: 0, padding: 0 }}>
        <div className="grid-2">
          <Card title="Tank Level Automation">
            <div className="form-grid">
              <div className="form-field">
                <label>Pump start level</label>
                <input type="number" value={settings.lowStart} onChange={bind('lowStart')} />
                <div className="suffix">% — pump starts when tank falls below this</div>
              </div>
              <div className="form-field">
                <label>Pump stop level</label>
                <input type="number" value={settings.highStop} onChange={bind('highStop')} />
                <div className="suffix">% — pump stops when tank reaches this</div>
              </div>
              <div className="form-field">
                <label>Critical low alarm</label>
                <input type="number" value={settings.critLow} onChange={bind('critLow')} />
                <div className="suffix">% — raises a warning alarm</div>
              </div>
              <div className="form-field">
                <label>Default mode</label>
                <select value={settings.defaultMode} onChange={bind('defaultMode')}>
                  <option>AUTO</option>
                  <option>MANUAL</option>
                </select>
                <div className="suffix">Mode applied after power-up</div>
              </div>
            </div>
          </Card>

          <Card title="Protection Thresholds">
            <div className="form-grid">
              <div className="form-field">
                <label>Overload trip current</label>
                <input type="number" step="0.1" value={settings.overloadA} onChange={bind('overloadA')} />
                <div className="suffix">A — rated 8.9 A + 7% margin</div>
              </div>
              <div className="form-field">
                <label>Dry-run cutoff depth</label>
                <input
                  type="number"
                  step="0.1"
                  value={settings.dryRunDepth}
                  onChange={bind('dryRunDepth')}
                />
                <div className="suffix">m below GL — stops pump to protect intake</div>
              </div>
              <div className="form-field">
                <label>Under-voltage cutoff</label>
                <input type="number" value={settings.underV} onChange={bind('underV')} />
                <div className="suffix">V — pump blocked below this</div>
              </div>
              <div className="form-field">
                <label>Over-voltage cutoff</label>
                <input type="number" value={settings.overV} onChange={bind('overV')} />
                <div className="suffix">V — pump blocked above this</div>
              </div>
              <div className="form-field">
                <label>Thermal trip</label>
                <input type="number" value={settings.thermalC} onChange={bind('thermalC')} />
                <div className="suffix">°C — motor winding temperature</div>
              </div>
              <div className="form-field">
                <label>Energy tariff</label>
                <input type="number" step="0.01" value={settings.tariff} onChange={bind('tariff')} />
                <div className="suffix">৳ / kWh — used for cost reports</div>
              </div>
            </div>
          </Card>

          <Card title="Notifications">
            <div className="switch-row">
              <div>
                <b>SMS alerts</b>
                <span>Send alarms to +880 1742 042031</span>
              </div>
              <label className="toggle">
                <input type="checkbox" checked={!!settings.notifSms} onChange={bind('notifSms')} />
                <span className="track" />
              </label>
            </div>
            <div className="switch-row">
              <div>
                <b>Email alerts</b>
                <span>Send alarms to admin@maxtap.com</span>
              </div>
              <label className="toggle">
                <input type="checkbox" checked={!!settings.notifEmail} onChange={bind('notifEmail')} />
                <span className="track" />
              </label>
            </div>
            <div className="switch-row">
              <div>
                <b>Critical only</b>
                <span>Suppress warning &amp; info notifications</span>
              </div>
              <label className="toggle">
                <input
                  type="checkbox"
                  checked={!!settings.notifCritOnly}
                  onChange={bind('notifCritOnly')}
                />
                <span className="track" />
              </label>
            </div>
            <div className="switch-row">
              <div>
                <b>Auto-restart after power failure</b>
                <span>Resume AUTO mode 60 s after power returns</span>
              </div>
              <label className="toggle">
                <input
                  type="checkbox"
                  checked={!!settings.autoRestart}
                  onChange={bind('autoRestart')}
                />
                <span className="track" />
              </label>
            </div>
          </Card>

          <Card title="Data & Telemetry">
            <MeterCheck snap={snap} dataSource={settings.dataSource || 'simulation'} />

            <div className="form-field" style={{ marginBottom: 14 }}>
              <label>Data Source</label>
              <select value={settings.dataSource || 'simulation'} onChange={bind('dataSource')}>
                <option value="simulation">Simulation data (demo)</option>
                <option value="real">Real device data (energy_meter_publish)</option>
              </select>
              <div className="suffix">
                {settings.dataSource === 'real' ? (
                  <>
                    Live values come from readings this site's energy meter (serial{' '}
                    <b>{site?.energy_meter_serial || 'not assigned!'}</b>) POSTs to{' '}
                    <code>/api/energy_meter_publish</code>. Water/tank values remain simulated.
                  </>
                ) : (
                  'Live values are generated by the built-in realistic simulation.'
                )}
              </div>
            </div>

            <div className="form-grid">
              <div className="form-field">
                <label>Stored sample interval</label>
                <select value={settings.reportInterval} onChange={bind('reportInterval')}>
                  <option value={1}>1 minute</option>
                  <option value={5}>5 minutes</option>
                  <option value={15}>15 minutes</option>
                </select>
                <div className="suffix">Interval for logged history</div>
              </div>
              <div className="form-field">
                <label>Timezone</label>
                <select value={settings.timezone} onChange={bind('timezone')}>
                  <option>Asia/Dhaka</option>
                  <option>UTC</option>
                </select>
                <div className="suffix">Used for reports &amp; schedules</div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
              <button
                type="button"
                className="btn-secondary"
                disabled={!can || !can('device.reboot')}
              >
                <Icon.refresh size={13} style={{ verticalAlign: '-2px', marginRight: 6 }} />
                Reboot Controller
              </button>
              <button type="button" className="btn-secondary">
                <Icon.download size={13} style={{ verticalAlign: '-2px', marginRight: 6 }} />
                Backup Config
              </button>
            </div>
          </Card>

          <TuyaPanel canEdit={canEdit} flash={flash} sites={snap.sites} />
          <SolisPanel canEdit={canEdit} flash={flash} sites={snap.sites} />
        </div>
      </fieldset>

      {saved && (
        <div className="save-toast">
          <Icon.checkCircle size={17} /> Settings saved to controller
        </div>
      )}
      {flashMsg && (
        <div className="save-toast">
          <Icon.checkCircle size={17} /> {flashMsg}
        </div>
      )}
    </>
  )
}
