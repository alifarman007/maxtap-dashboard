import { useEffect, useState } from 'react'
import Icon from '../components/Icons'
import { Card, PageTitle } from '../components/ui'
import api from '../lib/api'

const AVATAR_GRADIENTS = [
  'linear-gradient(135deg,#2f7ff5,#7c3aed)',
  'linear-gradient(135deg,#22c55e,#0e7490)',
  'linear-gradient(135deg,#f59e0b,#dc2626)',
  'linear-gradient(135deg,#0891b2,#2563eb)',
  'linear-gradient(135deg,#a855f7,#e11d48)',
  'linear-gradient(135deg,#14b8a6,#6366f1)',
]

const ROLE_BADGE = { Admin: 'brand', Operator: 'ok', Viewer: 'neutral' }

const PERMISSIONS = [
  ['dashboard.view', 'View dashboard & reports'],
  ['alarms.ack', 'Acknowledge alarms'],
  ['pump.control', 'Start / stop pump'],
  ['pump.mode', 'Change AUTO / MANUAL mode'],
  ['settings.edit', 'Edit protection thresholds'],
  ['users.manage', 'Manage users & roles'],
  ['device.reboot', 'Reboot controller / firmware'],
  ['reports.export', 'Export CSV / JSON reports'],
]

const lastActive = (v) => {
  if (!v) return 'Never signed in'
  const d = new Date(v)
  return new Date().toDateString() === d.toDateString()
    ? `Today, ${d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })}`
    : d.toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric' })
}

function UserModal({ initial, roles, sites, onCancel, onSave }) {
  const isNew = !initial
  const [name, setName] = useState(initial?.name || '')
  const [email, setEmail] = useState(initial?.email || '')
  const [roleId, setRoleId] = useState(
    initial?.roleId || roles.find((r) => r.name === 'Viewer')?.id || 3
  )
  const [active, setActive] = useState(initial ? initial.active : true)
  const [password, setPassword] = useState('')
  const [siteIds, setSiteIds] = useState(
    initial ? [...initial.sites] : [sites[0]?.id].filter(Boolean)
  )
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const role = roles.find((r) => r.id === +roleId)

  const toggleSite = (id) =>
    setSiteIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    if (!siteIds.length) {
      setError('Select at least one site.')
      return
    }
    setBusy(true)
    try {
      const body = {
        name,
        email: email.trim().toLowerCase(),
        roleId: +roleId,
        sites: siteIds,
        active,
      }
      if (password) body.password = password
      await onSave(body)
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <div className="modal-overlay" onMouseDown={(e) => e.target === e.currentTarget && onCancel()}>
      <form className="modal" onSubmit={submit}>
        <div className="modal-head">
          <h3>{isNew ? 'Invite User' : `Edit — ${initial.name}`}</h3>
          <button type="button" className="modal-close" onClick={onCancel}>
            <Icon.plus size={17} style={{ transform: 'rotate(45deg)' }} />
          </button>
        </div>

        <div className="modal-body">
          {error && <div className="form-error">{error}</div>}

          <div className="form-field">
            <label>Full Name</label>
            <input
              value={name}
              required
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Tanvir Ahmed"
              autoFocus
            />
          </div>

          <div className="form-field">
            <label>Email Address</label>
            <input
              type="email"
              value={email}
              required
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@maxtap.com"
            />
            {!isNew && (
              <div className="suffix">Changing the email will update this user's login.</div>
            )}
          </div>

          <div className="form-field">
            <label>{isNew ? 'Temporary Password (optional)' : 'Reset Password (optional)'}</label>
            <input
              type="text"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={
                isNew
                  ? 'Leave blank — user sets it on first sign-in'
                  : 'Leave blank to keep the current password'
              }
            />
            <div className="suffix">
              {isNew
                ? 'With a password set, the user can sign in immediately. Without one, they set their own on first sign-in.'
                : initial.passwordSet
                  ? 'Password is set.'
                  : 'No password yet — user will set one on first sign-in.'}
            </div>
          </div>

          <div className="form-field">
            <label>Role</label>
            <select value={roleId} onChange={(e) => setRoleId(e.target.value)}>
              {roles.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
            {role && <div className="suffix">{role.description}</div>}
          </div>

          <div className="form-field">
            <label>Site Access</label>
            <div className="site-checks">
              {sites.map((s) => (
                <label key={s.id}>
                  <input
                    type="checkbox"
                    checked={siteIds.includes(s.id)}
                    onChange={() => toggleSite(s.id)}
                  />
                  {s.name}
                </label>
              ))}
            </div>
          </div>

          <div className="switch-row" style={{ borderBottom: 'none' }}>
            <div>
              <b>Account active</b>
              <span>Disabled users cannot sign in</span>
            </div>
            <label className="toggle">
              <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} />
              <span className="track" />
            </label>
          </div>
        </div>

        <div className="modal-foot">
          <button type="button" className="btn-secondary" onClick={onCancel}>
            Cancel
          </button>
          <button type="submit" className="btn-solid" disabled={busy}>
            {busy ? 'Saving…' : isNew ? 'Send Invitation' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default function UsersRoles({ snap, user }) {
  const [users, setUsers] = useState(null)
  const [roles, setRoles] = useState([])
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [toast, setToast] = useState('')
  const [error, setError] = useState('')

  const flash = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(''), 2600)
  }

  const load = () =>
    Promise.all([api.users(), api.roles()])
      .then(([u, r]) => {
        setUsers(u.users)
        setRoles(r.roles)
      })
      .catch((e) => setError(e.message))

  useEffect(() => {
    load()
  }, [])

  const save = async (body) => {
    if (editing === 'new') {
      const { user: created } = await api.createUser(body)
      flash(`Invitation sent to ${created.email}${body.password ? ' (temporary password set)' : ''}`)
    } else {
      await api.updateUser(editing.id, body)
      flash('User updated')
    }
    setEditing(null)
    load()
  }

  const confirmDelete = async () => {
    try {
      await api.deleteUser(deleting.id)
      flash(`${deleting.name} removed`)
    } catch (e) {
      flash(e.message)
    }
    setDeleting(null)
    load()
  }

  if (error)
    return (
      <Card>
        <div className="card-body">{error}</div>
      </Card>
    )

  if (!users)
    return (
      <Card>
        <div className="card-body" style={{ color: 'var(--text-2)' }}>
          Loading users…
        </div>
      </Card>
    )

  return (
    <>
      <PageTitle
        title="Users & Roles"
        crumb={`${users.length} users · ${roles.length} roles · access is per-site`}
      >
        <button className="btn-solid" onClick={() => setEditing('new')}>
          <Icon.plus size={14} style={{ verticalAlign: '-2px', marginRight: 6 }} />
          Invite User
        </button>
      </PageTitle>

      <Card title="Team Members">
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th>User</th>
                <th>Role</th>
                <th>Site Access</th>
                <th>Last Active</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u, i) => {
                const isSelf = u.id === user.id
                return (
                  <tr key={u.id}>
                    <td>
                      <div className="user-cell">
                        <span
                          className="ua"
                          style={{ background: AVATAR_GRADIENTS[i % AVATAR_GRADIENTS.length] }}
                        >
                          {u.name
                            .split(' ')
                            .map((w) => w[0])
                            .slice(0, 2)
                            .join('')}
                        </span>
                        <div>
                          <b>
                            {u.name}
                            {isSelf ? ' (you)' : ''}
                          </b>
                          <span>
                            {u.email}
                            {!u.passwordSet && (
                              <em style={{ color: 'var(--warn)', fontStyle: 'normal' }}>
                                {' '}
                                · password not set
                              </em>
                            )}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className={`badge ${ROLE_BADGE[u.role] || 'neutral'}`}>{u.role}</span>
                    </td>
                    <td>
                      {u.sites.length === snap.sites.length
                        ? 'All sites'
                        : u.sites.map((s) => s.replace('site-', 'Site ')).join(', ')}
                    </td>
                    <td className="td-muted">{lastActive(u.lastLoginAt)}</td>
                    <td>
                      {u.active ? (
                        <span className="badge ok">Active</span>
                      ) : (
                        <span className="badge neutral">Disabled</span>
                      )}
                    </td>
                    <td>
                      <button className="tb-icon-btn" title="Edit user" onClick={() => setEditing(u)}>
                        <Icon.edit size={15} />
                      </button>
                      <button
                        className="tb-icon-btn"
                        title={isSelf ? "You can't remove your own account" : 'Remove user'}
                        disabled={isSelf}
                        style={{
                          color: isSelf ? 'var(--text-3)' : 'var(--crit)',
                          opacity: isSelf ? 0.45 : 1,
                          cursor: isSelf ? 'not-allowed' : 'pointer',
                        }}
                        onClick={() => !isSelf && setDeleting(u)}
                      >
                        <Icon.trash size={15} />
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </Card>

      <Card className="mt" title="Role Permissions">
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th>Permission</th>
                {roles.map((r) => (
                  <th key={r.id} style={{ textAlign: 'center' }}>
                    {r.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {PERMISSIONS.map(([key, label]) => (
                <tr key={key}>
                  <td className="td-strong">{label}</td>
                  {roles.map((r) => (
                    <td key={r.id} style={{ textAlign: 'center' }}>
                      {r.permissions.includes(key) ? (
                        <Icon.checkCircle size={17} style={{ color: 'var(--ok)' }} />
                      ) : (
                        <span style={{ color: 'var(--text-3)' }}>—</span>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {editing && (
        <UserModal
          initial={editing === 'new' ? null : editing}
          roles={roles}
          sites={snap.sites}
          onCancel={() => setEditing(null)}
          onSave={save}
        />
      )}

      {deleting && (
        <div
          className="modal-overlay"
          onMouseDown={(e) => e.target === e.currentTarget && setDeleting(null)}
        >
          <div className="modal small">
            <div className="modal-head">
              <h3>Remove User</h3>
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
                  Remove <b>{deleting.name}</b> ({deleting.email})?
                  <br />
                  They immediately lose access and can no longer sign in. This cannot be undone.
                </div>
              </div>
            </div>
            <div className="modal-foot">
              <button className="btn-secondary" onClick={() => setDeleting(null)}>
                Cancel
              </button>
              <button className="btn-danger" onClick={confirmDelete}>
                <Icon.trash size={13} style={{ verticalAlign: '-2px', marginRight: 6 }} />
                Remove User
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="save-toast">
          <Icon.checkCircle size={17} /> {toast}
        </div>
      )}
    </>
  )
}
