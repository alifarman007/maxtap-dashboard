import { useEffect, useState } from 'react'
import Icon from '../../components/Icons'
import { Card } from '../../components/ui'
import api from '../../lib/api'

const EMPTY_DEVICES = {
  level_sensor_id: '',
  switch_id: '',
  breaker_id: '',
  discharge_breaker_id: '',
}

export default function TuyaPanel({ canEdit, flash, sites }) {
  const [settings, setSettings] = useState(null)
  const [pollMinutes, setPollMinutes] = useState('')
  const [devicesBySite, setDevicesBySite] = useState({})
  const [siteId, setSiteId] = useState('')
  const [form, setForm] = useState(EMPTY_DEVICES)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    api
      .tuyaSettings()
      .then((s) => {
        setSettings(s)
        setPollMinutes(s.poll_minutes)
      })
      .catch((e) => setError(e.message))
    api
      .tuyaDevices()
      .then(({ devices }) => {
        const bySite = {}
        devices.forEach((d) => {
          bySite[d.site_id] = d
        })
        setDevicesBySite(bySite)
      })
      .catch(() => {})
  }, [])

  useEffect(() => {
    if (!siteId && sites?.length) setSiteId(sites[0].id)
  }, [sites, siteId])

  useEffect(() => {
    const d = devicesBySite[siteId]
    setForm({
      level_sensor_id: d?.level_sensor_id || '',
      switch_id: d?.switch_id || '',
      breaker_id: d?.breaker_id || '',
      discharge_breaker_id: d?.discharge_breaker_id || '',
    })
  }, [siteId, devicesBySite])

  const saveInterval = async () => {
    setBusy(true)
    setError('')
    try {
      const s = await api.saveTuyaSettings({ poll_minutes: +pollMinutes })
      setPollMinutes(s.poll_minutes)
      flash('Data interval updated')
    } catch (e) {
      setError(e.message)
    }
    setBusy(false)
  }

  const saveDevices = async () => {
    setBusy(true)
    setError('')
    try {
      const saved = await api.saveTuyaDevices(siteId, form)
      setDevicesBySite((prev) => ({ ...prev, [siteId]: saved }))
      flash(`Tuya devices saved for ${sites?.find((s) => s.id === siteId)?.name || siteId}`)
    } catch (e) {
      setError(e.message)
    }
    setBusy(false)
  }

  const field = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value.trim() }))

  const mappedCount = Object.values(devicesBySite).filter(
    (d) => d.level_sensor_id || d.switch_id || d.breaker_id || d.discharge_breaker_id
  ).length

  return (
    <Card title="Water Tank System (Tuya Cloud)">
      {error && (
        <div className="form-error" style={{ marginBottom: 10 }}>
          {error}
        </div>
      )}
      {!settings && !error && (
        <div style={{ color: 'var(--text-2)', fontSize: 13 }}>Loading…</div>
      )}

      {settings && (
        <>
          <div className="form-field" style={{ maxWidth: 260 }}>
            <label>Data interval</label>
            <input
              type="number"
              min={settings.min}
              max={settings.max}
              value={pollMinutes}
              onChange={(e) => setPollMinutes(e.target.value)}
            />
            <div className="suffix">
              minutes ({settings.min}–{settings.max}) — applies to all sites' Tuya devices
            </div>
          </div>

          <button
            type="button"
            className="btn-secondary"
            style={{ margin: '10px 0 16px' }}
            disabled={!canEdit || busy || !settings.enabled}
            onClick={saveInterval}
          >
            <Icon.check size={13} style={{ verticalAlign: '-2px', marginRight: 6 }} />
            Save Interval
          </button>

          <div style={{ borderTop: '1px solid var(--border)', paddingTop: 14 }}>
            <div style={{ fontSize: 12.6, fontWeight: 700, color: 'var(--text-2)', marginBottom: 10 }}>
              Per-site devices — {mappedCount} of {(sites || []).length} sites mapped
            </div>

            <div className="form-field" style={{ maxWidth: 260 }}>
              <label>Site</label>
              <select value={siteId} onChange={(e) => setSiteId(e.target.value)}>
                {(sites || []).map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                    {devicesBySite[s.id]?.level_sensor_id ? ' ✓' : ''}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-grid" style={{ marginTop: 8 }}>
              <div className="form-field">
                <label>Level sensor ID (ME201W)</label>
                <input
                  value={form.level_sensor_id}
                  onChange={field('level_sensor_id')}
                  placeholder="bf257ad91f…"
                  spellCheck={false}
                />
              </div>
              <div className="form-field">
                <label>Pump relay ID (1-433)</label>
                <input
                  value={form.switch_id}
                  onChange={field('switch_id')}
                  placeholder="bfb9839d6b…"
                  spellCheck={false}
                />
              </div>
              <div className="form-field">
                <label>Pump Breaker ID</label>
                <input
                  value={form.breaker_id}
                  onChange={field('breaker_id')}
                  placeholder="bf87f663be…"
                  spellCheck={false}
                />
              </div>
              <div className="form-field">
                <label>Discharge Breaker ID</label>
                <input
                  value={form.discharge_breaker_id}
                  onChange={field('discharge_breaker_id')}
                  placeholder="bfa1d771f4…"
                  spellCheck={false}
                />
              </div>
            </div>

            <div className="suffix" style={{ marginTop: 2 }}>
              Device IDs from iot.tuya.com → your project → Devices. Leave a field empty if the site
              doesn't have that device.
            </div>

            <button
              type="button"
              className="btn-secondary"
              style={{ marginTop: 12 }}
              disabled={!canEdit || busy || !siteId}
              onClick={saveDevices}
            >
              <Icon.check size={13} style={{ verticalAlign: '-2px', marginRight: 6 }} />
              {busy ? 'Saving…' : 'Save Site Devices'}
            </button>
          </div>

          {!settings.enabled && (
            <div className="form-error" style={{ marginTop: 12 }}>
              Poller disabled — TUYA_ACCESS_ID/SECRET missing in the server .env
            </div>
          )}
        </>
      )}
    </Card>
  )
}
