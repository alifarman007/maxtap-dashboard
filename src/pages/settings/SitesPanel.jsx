import { useState } from 'react'
import Icon from '../../components/Icons'
import { Card } from '../../components/ui'
import api from '../../lib/api'
import store from '../../lib/store'

/** The serial chips for one meter type on one site row. */
function DeviceChips({ site, type, canEdit, onAdd, onEdit, onDelete }) {
  const devices = (site.devices || []).filter((d) => d.type === type)
  return (
    <div>
      {devices.map((d, i) => (
        <div key={d.id} style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 5 }}>
          <span className={`badge ${type === 'energy' ? 'brand' : 'info'}`}>{d.serial}</span>
          {i === 0 && devices.length > 1 && (
            <span style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-3)', letterSpacing: 0.5 }}>
              PRIMARY
            </span>
          )}
          {canEdit && (
            <>
              <button className="tb-icon-btn" title="Edit serial" onClick={() => onEdit(d)}>
                <Icon.edit size={13} />
              </button>
              <button
                className="tb-icon-btn"
                title="Delete serial"
                style={{ color: 'var(--crit)' }}
                onClick={() => onDelete(d)}
              >
                <Icon.trash size={13} />
              </button>
            </>
          )}
        </div>
      ))}
      {devices.length === 0 && (
        <span className="td-muted" style={{ display: 'block', marginBottom: 5 }}>
          not assigned
        </span>
      )}
      {canEdit && (
        <button className="chip" style={{ padding: '3px 10px', fontSize: 11.5 }} onClick={onAdd}>
          <Icon.plus size={11} style={{ verticalAlign: '-1px', marginRight: 3 }} />
          Add
        </button>
      )}
    </div>
  )
}

function DeviceModal({ ctx, onCancel, onSave }) {
  const { site, type, device } = ctx
  const isNew = !device
  const typeLabel = type === 'energy' ? 'Energy Meter' : 'Water Meter'
  const [serial, setSerial] = useState(device?.serial || '')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      await onSave(serial.trim())
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <div className="modal-overlay" onMouseDown={(e) => e.target === e.currentTarget && onCancel()}>
      <form className="modal small" onSubmit={submit}>
        <div className="modal-head">
          <h3>
            {isNew ? `Add ${typeLabel}` : `Edit ${typeLabel}`} — {site.name}
          </h3>
          <button type="button" className="modal-close" onClick={onCancel}>
            <Icon.plus size={17} style={{ transform: 'rotate(45deg)' }} />
          </button>
        </div>
        <div className="modal-body">
          {error && <div className="form-error">{error}</div>}
          <div className="form-field">
            <label>{typeLabel} Device Serial</label>
            <input
              value={serial}
              required
              autoFocus
              onChange={(e) => setSerial(e.target.value)}
              placeholder={type === 'energy' ? 'e.g. EM-230-0147' : 'e.g. WM-25-0092'}
            />
            <div className="suffix">
              The serial this device sends in{' '}
              <code>{type === 'energy' ? 'energy_meter_publish' : 'water_meter_publish'}</code>. The
              site's first {type} meter is its primary — the one shown on the dashboard.
            </div>
          </div>
        </div>
        <div className="modal-foot">
          <button type="button" className="btn-secondary" onClick={onCancel}>
            Cancel
          </button>
          <button type="submit" className="btn-solid" disabled={busy}>
            {busy ? 'Saving…' : isNew ? 'Add Device' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  )
}

function SiteModal({ initial, onCancel, onSave }) {
  const isNew = !initial
  const [name, setName] = useState(initial?.name || '')
  const [location, setLocation] = useState(initial?.location || '')
  const [energySerial, setEnergySerial] = useState(initial?.energy_meter_serial || '')
  const [waterSerial, setWaterSerial] = useState(initial?.water_meter_serial || '')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      await onSave(
        isNew
          ? {
              name,
              location,
              energyMeterSerial: energySerial.trim(),
              waterMeterSerial: waterSerial.trim(),
            }
          : { name, location }
      )
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <div className="modal-overlay" onMouseDown={(e) => e.target === e.currentTarget && onCancel()}>
      <form className="modal" onSubmit={submit}>
        <div className="modal-head">
          <h3>{isNew ? 'Add Max Tap Site' : `Edit — ${initial.name}`}</h3>
          <button type="button" className="modal-close" onClick={onCancel}>
            <Icon.plus size={17} style={{ transform: 'rotate(45deg)' }} />
          </button>
        </div>
        <div className="modal-body">
          {error && <div className="form-error">{error}</div>}
          <div className="form-field">
            <label>Site Name</label>
            <input
              value={name}
              required
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Max Tap Site 06"
              autoFocus
            />
          </div>
          <div className="form-field">
            <label>Location</label>
            <input
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Tongi, Gazipur"
            />
          </div>
          {isNew ? (
            <>
              <div className="form-field">
                <label>Energy Meter Device Serial</label>
                <input
                  value={energySerial}
                  onChange={(e) => setEnergySerial(e.target.value)}
                  placeholder="e.g. EM-230-0147"
                />
                <div className="suffix">
                  The serial this site's energy meter sends in <code>energy_meter_publish</code>.
                  More meters can be added from the site list afterwards.
                </div>
              </div>
              <div className="form-field">
                <label>Water Meter Device Serial</label>
                <input
                  value={waterSerial}
                  onChange={(e) => setWaterSerial(e.target.value)}
                  placeholder="e.g. WM-25-0092"
                />
                <div className="suffix">The serial printed on the site's water flow meter.</div>
              </div>
              <div className="suffix" style={{ marginTop: 4 }}>
                The site ID is assigned automatically and live monitoring starts immediately with
                default thresholds (editable below after selecting the site).
              </div>
            </>
          ) : (
            <div className="suffix" style={{ marginTop: 4 }}>
              Meter serials are managed with the Add / edit / delete buttons in the site list.
            </div>
          )}
        </div>
        <div className="modal-foot">
          <button type="button" className="btn-secondary" onClick={onCancel}>
            Cancel
          </button>
          <button type="submit" className="btn-solid" disabled={busy}>
            {busy ? 'Saving…' : isNew ? 'Create Site' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default function SitesPanel({ snap, canEdit, flash }) {
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [deviceCtx, setDeviceCtx] = useState(null)

  const saveSite = async (body) => {
    if (editing === 'new') {
      const { site } = await api.createSite(body)
      flash(`${site.name} created (${site.id})`)
    } else {
      await api.updateSite(editing.id, body)
      flash('Site updated')
    }
    setEditing(null)
    store.reloadSites()
  }

  const confirmDelete = async () => {
    try {
      await api.deleteSite(deleting.id)
      flash(`${deleting.name} deleted`)
    } catch (e) {
      flash(e.message)
    }
    setDeleting(null)
    store.reloadSites()
  }

  const saveDevice = async (serial) => {
    const { site, type, device } = deviceCtx
    if (device) {
      await api.updateSiteDevice(site.id, device.id, { serial })
      flash('Device serial updated')
    } else {
      await api.addSiteDevice(site.id, { type, serial })
      flash(`${type === 'energy' ? 'Energy' : 'Water'} meter added to ${site.name}`)
    }
    setDeviceCtx(null)
    store.reloadSites()
  }

  const deleteDevice = async (site, device) => {
    if (window.confirm(`Remove ${device.type} meter ${device.serial} from ${site.name}?`)) {
      try {
        await api.deleteSiteDevice(site.id, device.id)
        flash(`${device.serial} removed`)
      } catch (e) {
        flash(e.message)
      }
      store.reloadSites()
    }
  }

  return (
    <Card
      title="Max Tap Sites"
      action={
        canEdit && (
          <button
            className="btn-solid"
            style={{ padding: '7px 14px', fontSize: 12.6 }}
            onClick={() => setEditing('new')}
          >
            <Icon.plus size={13} style={{ verticalAlign: '-2px', marginRight: 5 }} />
            Add Site
          </button>
        )
      }
    >
      <div className="table-wrap">
        <table className="data">
          <thead>
            <tr>
              <th>Site</th>
              <th>Location</th>
              <th>Energy Meters</th>
              <th>Water Meters</th>
              {canEdit && <th>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {snap.sites.map((site) => (
              <tr key={site.id}>
                <td style={{ verticalAlign: 'top' }}>
                  <b>{site.name}</b>
                  <span style={{ display: 'block', fontSize: 11.5, color: 'var(--text-3)' }}>
                    {site.id}
                  </span>
                </td>
                <td style={{ verticalAlign: 'top' }}>
                  {site.location || <span className="td-muted">—</span>}
                </td>
                <td style={{ verticalAlign: 'top' }}>
                  <DeviceChips
                    site={site}
                    type="energy"
                    canEdit={canEdit}
                    onAdd={() => setDeviceCtx({ site, type: 'energy', device: null })}
                    onEdit={(d) => setDeviceCtx({ site, type: 'energy', device: d })}
                    onDelete={(d) => deleteDevice(site, d)}
                  />
                </td>
                <td style={{ verticalAlign: 'top' }}>
                  <DeviceChips
                    site={site}
                    type="water"
                    canEdit={canEdit}
                    onAdd={() => setDeviceCtx({ site, type: 'water', device: null })}
                    onEdit={(d) => setDeviceCtx({ site, type: 'water', device: d })}
                    onDelete={(d) => deleteDevice(site, d)}
                  />
                </td>
                {canEdit && (
                  <td style={{ verticalAlign: 'top' }}>
                    <button className="tb-icon-btn" title="Edit site" onClick={() => setEditing(site)}>
                      <Icon.edit size={15} />
                    </button>
                    <button
                      className="tb-icon-btn"
                      title="Delete site"
                      style={{ color: 'var(--crit)' }}
                      onClick={() => setDeleting(site)}
                    >
                      <Icon.trash size={15} />
                    </button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editing && (
        <SiteModal
          initial={editing === 'new' ? null : editing}
          onCancel={() => setEditing(null)}
          onSave={saveSite}
        />
      )}

      {deviceCtx && (
        <DeviceModal ctx={deviceCtx} onCancel={() => setDeviceCtx(null)} onSave={saveDevice} />
      )}

      {deleting && (
        <div
          className="modal-overlay"
          onMouseDown={(e) => e.target === e.currentTarget && setDeleting(null)}
        >
          <div className="modal small">
            <div className="modal-head">
              <h3>Delete Site</h3>
              <button className="modal-close" onClick={() => setDeleting(null)}>
                <Icon.plus size={17} style={{ transform: 'rotate(45deg)' }} />
              </button>
            </div>
            <div className="modal-body">
              <div className="delete-warn">
                <span className="sev-icon critical">
                  <Icon.alertTri size={15} />
                </span>
                <div>
                  Delete <b>{deleting.name}</b> ({deleting.id})?
                  <br />
                  Its settings, alarm history, meter state and user access are removed permanently.
                  This cannot be undone.
                </div>
              </div>
            </div>
            <div className="modal-foot">
              <button className="btn-secondary" onClick={() => setDeleting(null)}>
                Cancel
              </button>
              <button className="btn-danger" onClick={confirmDelete}>
                <Icon.trash size={13} style={{ verticalAlign: '-2px', marginRight: 6 }} />
                Delete Site
              </button>
            </div>
          </div>
        </div>
      )}
    </Card>
  )
}
