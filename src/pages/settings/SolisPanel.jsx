import { useEffect, useState } from 'react'
import Icon from '../../components/Icons'
import { Card } from '../../components/ui'
import api from '../../lib/api'

export default function SolisPanel({ canEdit, flash, sites }) {
  const [settings, setSettings] = useState(null)
  const [apiId, setApiId] = useState('')
  const [apiSecret, setApiSecret] = useState('')
  const [pollMinutes, setPollMinutes] = useState('')
  const [devices, setDevices] = useState([])
  const [newSn, setNewSn] = useState('')
  const [assignSite, setAssignSite] = useState('')
  const [busy, setBusy] = useState(false)
  const [testing, setTesting] = useState(false)
  const [testResult, setTestResult] = useState(null)
  const [error, setError] = useState('')

  const load = () => {
    api
      .solisSettings()
      .then((s) => {
        setSettings(s)
        setPollMinutes(s.poll_minutes)
      })
      .catch((e) => setError(e.message))
    api
      .solisDevices()
      .then(({ devices }) => setDevices(devices))
      .catch(() => {})
  }

  useEffect(load, [])

  useEffect(() => {
    if (!assignSite && sites?.length) setAssignSite(sites[0].id)
  }, [sites, assignSite])

  const saveCredentials = async () => {
    if (!apiId.trim() || !apiSecret.trim()) {
      setError('Both API ID and API Secret are required')
      return
    }
    setBusy(true)
    setError('')
    try {
      await api.solisSaveSettings({ api_id: apiId.trim(), api_secret: apiSecret.trim() })
      setApiId('')
      setApiSecret('')
      flash('Solis API credentials saved')
      load()
    } catch (e) {
      setError(e.message)
    }
    setBusy(false)
  }

  const saveInterval = async () => {
    setBusy(true)
    setError('')
    try {
      await api.solisSaveSettings({ poll_minutes: +pollMinutes })
      flash('Poll interval updated')
      load()
    } catch (e) {
      setError(e.message)
    }
    setBusy(false)
  }

  const testConnection = async () => {
    setTesting(true)
    setTestResult(null)
    try {
      setTestResult(await api.solisTest())
    } catch (e) {
      setTestResult({ ok: false, error: e.message })
    }
    setTesting(false)
  }

  const addInverter = async () => {
    if (!newSn.trim()) return
    setBusy(true)
    setError('')
    try {
      await api.solisSaveDevice(newSn.trim(), { site_id: assignSite || null })
      setNewSn('')
      flash('Inverter added')
      load()
    } catch (e) {
      setError(e.message)
    }
    setBusy(false)
  }

  const removeInverter = async (sn) => {
    if (window.confirm(`Remove inverter ${sn}?`)) {
      try {
        await api.solisDeleteDevice(sn)
        flash('Inverter removed')
        load()
      } catch (e) {
        setError(e.message)
      }
    }
  }

  const siteName = (id) => sites?.find((s) => s.id === id)?.name || id

  return (
    <Card title="Solar Inverter (SolisCloud)">
      {error && (
        <div className="form-error" style={{ marginBottom: 10 }}>
          {error}
        </div>
      )}
      {!settings && !error && <div style={{ color: 'var(--text-2)', fontSize: 13 }}>Loading…</div>}

      {settings && (
        <>
          <div style={{ marginBottom: 16 }}>
            <div style={{ fontSize: 12.6, fontWeight: 700, color: 'var(--text-2)', marginBottom: 8 }}>
              API Credentials{' '}
              {settings.configured && (
                <span className="badge ok" style={{ marginLeft: 6 }}>
                  Configured
                </span>
              )}
            </div>

            {settings.configured ? (
              <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                <span style={{ fontSize: 12, color: 'var(--text-3)' }}>API ID: {settings.api_id}</span>
                <button
                  type="button"
                  className="btn-secondary"
                  style={{ padding: '5px 12px', fontSize: 12 }}
                  disabled={testing}
                  onClick={testConnection}
                >
                  {testing ? 'Testing…' : 'Test Connection'}
                </button>
                {testResult && (
                  <span className={`badge ${testResult.ok ? 'ok' : 'crit'}`}>
                    {testResult.ok ? 'Connected' : testResult.error || 'Failed'}
                  </span>
                )}
              </div>
            ) : (
              <>
                <div className="form-grid">
                  <div className="form-field">
                    <label>API ID</label>
                    <input
                      value={apiId}
                      onChange={(e) => setApiId(e.target.value)}
                      placeholder="1300386381676644416"
                      spellCheck={false}
                    />
                  </div>
                  <div className="form-field">
                    <label>API Secret</label>
                    <input
                      type="password"
                      value={apiSecret}
                      onChange={(e) => setApiSecret(e.target.value)}
                      placeholder="••••••••"
                      spellCheck={false}
                    />
                  </div>
                </div>
                <div className="suffix" style={{ marginTop: 2, marginBottom: 10 }}>
                  Get credentials from soliscloud.com → Account → Basic Settings → API Management
                </div>
                <button
                  type="button"
                  className="btn-secondary"
                  disabled={!canEdit || busy}
                  onClick={saveCredentials}
                >
                  <Icon.check size={13} style={{ verticalAlign: '-2px', marginRight: 6 }} />
                  Save Credentials
                </button>
              </>
            )}
          </div>

          <div style={{ borderTop: '1px solid var(--border)', paddingTop: 14 }}>
            <div className="form-field" style={{ maxWidth: 260 }}>
              <label>Poll interval</label>
              <input
                type="number"
                min={settings.min}
                max={settings.max}
                value={pollMinutes}
                onChange={(e) => setPollMinutes(e.target.value)}
              />
              <div className="suffix">
                minutes ({settings.min}–{settings.max})
              </div>
            </div>
            <button
              type="button"
              className="btn-secondary"
              style={{ marginTop: 8 }}
              disabled={!canEdit || busy || !settings.configured}
              onClick={saveInterval}
            >
              <Icon.check size={13} style={{ verticalAlign: '-2px', marginRight: 6 }} />
              Save Interval
            </button>
          </div>

          <div style={{ borderTop: '1px solid var(--border)', paddingTop: 14, marginTop: 14 }}>
            <div style={{ fontSize: 12.6, fontWeight: 700, color: 'var(--text-2)', marginBottom: 10 }}>
              Registered Inverters ({devices.length})
            </div>

            {devices.length > 0 && (
              <div className="table-wrap" style={{ marginBottom: 12 }}>
                <table className="data">
                  <thead>
                    <tr>
                      <th>Inverter SN</th>
                      <th>Site</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {devices.map((d) => (
                      <tr key={d.inverter_sn}>
                        <td style={{ fontFamily: 'monospace', fontSize: 11 }}>{d.inverter_sn}</td>
                        <td>{d.site_id ? siteName(d.site_id) : <span className="td-muted">—</span>}</td>
                        <td>
                          {canEdit && (
                            <button
                              className="tb-icon-btn"
                              style={{ color: 'var(--crit)' }}
                              onClick={() => removeInverter(d.inverter_sn)}
                            >
                              <Icon.trash size={14} />
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {canEdit && (
              <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end', flexWrap: 'wrap' }}>
                <div className="form-field" style={{ minWidth: 180 }}>
                  <label>Inverter SN</label>
                  <input
                    value={newSn}
                    onChange={(e) => setNewSn(e.target.value)}
                    placeholder="380205022C190102"
                    spellCheck={false}
                  />
                </div>
                <div className="form-field" style={{ minWidth: 140 }}>
                  <label>Assign to site</label>
                  <select value={assignSite} onChange={(e) => setAssignSite(e.target.value)}>
                    <option value="">— none —</option>
                    {(sites || []).map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  type="button"
                  className="btn-secondary"
                  style={{ marginBottom: 2 }}
                  disabled={busy || !newSn.trim()}
                  onClick={addInverter}
                >
                  <Icon.plus size={13} style={{ verticalAlign: '-2px', marginRight: 4 }} />
                  Add Inverter
                </button>
              </div>
            )}
          </div>
        </>
      )}
    </Card>
  )
}
