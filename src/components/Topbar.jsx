import { useEffect, useRef, useState } from 'react'
import Icon from './Icons'
import { fmtDate, fmtTimeSec } from '../lib/format'

function useClickOutside(ref, onOutside) {
  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) onOutside()
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [ref, onOutside])
}

export default function Topbar({
  snap,
  user,
  theme,
  onToggleTheme,
  onToggleSidebar,
  onSiteChange,
  onLogout,
  onNavigate,
}) {
  const [now, setNow] = useState(new Date())
  const [userOpen, setUserOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const userRef = useRef(null)
  const notifRef = useRef(null)

  useClickOutside(userRef, () => setUserOpen(false))
  useClickOutside(notifRef, () => setNotifOpen(false))

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(t)
  }, [])

  const unack = snap.events.filter((e) => !e.ack)
  const sevIcon = {
    critical: <Icon.alert size={15} />,
    warning: <Icon.alertTri size={15} />,
    info: <Icon.infoc size={15} />,
    success: <Icon.checkCircle size={15} />,
  }

  return (
    <header className="topbar">
      <button className="tb-burger" onClick={onToggleSidebar} title="Toggle sidebar">
        <Icon.menu size={20} />
      </button>

      <div className="tb-site">
        <Icon.pin size={15} />
        <select value={snap.siteId} onChange={(e) => onSiteChange(e.target.value)}>
          {snap.sites.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      </div>

      <div className="tb-spacer" />

      <span className={`tb-pill ${snap.live.online ? 'online' : 'offline'}`}>
        <Icon.wifi size={14} />
        {snap.live.online ? 'Online' : 'Offline'}
        <span className="dot" />
      </span>

      <div className="tb-user" ref={notifRef}>
        <button
          className="tb-icon-btn"
          onClick={() => setNotifOpen((v) => !v)}
          title="Notifications"
        >
          <Icon.bell size={19} />
          {unack.length > 0 && (
            <span className="bell-badge">{unack.length > 9 ? '9+' : unack.length}</span>
          )}
        </button>
        {notifOpen && (
          <div className="tb-menu notif-menu">
            <div className="menu-head">
              <b>Notifications</b>
              <span>{unack.length} unacknowledged</span>
            </div>
            {unack.slice(0, 6).map((e) => (
              <div className="notif-item" key={e.id}>
                <span className={`sev-icon ${e.sev}`}>{sevIcon[e.sev]}</span>
                <div style={{ flex: 1 }}>
                  <b>{e.title}</b>
                  <span>{e.detail}</span>
                </div>
                <time>
                  {e.time.toLocaleTimeString('en-US', {
                    hour: '2-digit',
                    minute: '2-digit',
                    hour12: true,
                  })}
                </time>
              </div>
            ))}
            {unack.length === 0 && (
              <div className="notif-item">
                <span>All caught up 🎉</span>
              </div>
            )}
            <button
              onClick={() => {
                setNotifOpen(false)
                onNavigate('alarms')
              }}
              style={{ color: 'var(--brand)', fontWeight: 700, justifyContent: 'center' }}
            >
              View all alarms
            </button>
          </div>
        )}
      </div>

      <span className="tb-datetime">
        <Icon.calendar size={15} /> {fmtDate(now)}
      </span>
      <span className="tb-datetime">
        <Icon.clock size={15} /> {fmtTimeSec(now)}
      </span>

      <button
        className="tb-icon-btn"
        onClick={onToggleTheme}
        title={theme === 'light' ? 'Dark mode' : 'Light mode'}
      >
        {theme === 'light' ? <Icon.moon size={18} /> : <Icon.sun size={18} />}
      </button>

      <div className="tb-sep" />

      <div className="tb-user" ref={userRef}>
        <button className="tb-user-btn" onClick={() => setUserOpen((v) => !v)}>
          <span className="tb-avatar">
            {user.name
              .split(' ')
              .map((w) => w[0])
              .slice(0, 2)
              .join('')}
          </span>
          {user.role}
          <Icon.chevDown size={14} />
        </button>
        {userOpen && (
          <div className="tb-menu">
            <div className="menu-head">
              <b>{user.name}</b>
              <span>{user.email}</span>
            </div>
            <button
              onClick={() => {
                setUserOpen(false)
                onNavigate('users')
              }}
            >
              <Icon.user size={15} /> My Profile
            </button>
            <button
              onClick={() => {
                setUserOpen(false)
                onNavigate('settings')
              }}
            >
              <Icon.settings size={15} /> Settings
            </button>
            <button className="danger" onClick={onLogout}>
              <Icon.logout size={15} /> Sign Out
            </button>
          </div>
        )}
      </div>
    </header>
  )
}
