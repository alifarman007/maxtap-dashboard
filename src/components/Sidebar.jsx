import Icon from './Icons'
import NAV from '../lib/nav'

export default function Sidebar({
  page,
  onNavigate,
  sites,
  siteId,
  onSiteChange,
  unackCount,
  collapsed,
  can,
}) {
  if (collapsed) return null

  const items = NAV.filter((n) => n.id !== 'users' || !can || can('users.view'))

  return (
    <aside className="sidebar">
      <div className="side-brand">
        <Icon.logo size={40} />
        <div>
          <h1>MAX TAP</h1>
          <p>WATER &amp; ENERGY METER</p>
        </div>
      </div>

      <nav className="side-nav">
        {items.map((item) => {
          const Ico = Icon[item.icon]
          return (
            <button
              key={item.id}
              className={`nav-item${page === item.id ? ' active' : ''}`}
              style={{ '--c': item.color }}
              onClick={() => onNavigate(item.id)}
            >
              <span className="nav-ico">
                <Ico size={15} />
              </span>
              {item.label}
              {item.id === 'alarms' && unackCount > 0 && (
                <span className="nav-badge">{unackCount}</span>
              )}
            </button>
          )
        })}

        <div className="side-section-label">Select Site</div>
        <div className="side-site-select">
          <select value={siteId} onChange={(e) => onSiteChange(e.target.value)}>
            {sites.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>
      </nav>

      <div className="side-help">
        <div className="help-line">
          <Icon.help size={16} /> Need Help?
        </div>
        <div className="help-line">
          <Icon.phone size={15} /> +880 1742 042031
        </div>
        <div className="help-line">
          <Icon.mail size={15} /> support@maxtap.com
        </div>
      </div>
    </aside>
  )
}
