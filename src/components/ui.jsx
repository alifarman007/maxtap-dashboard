import Icon from './Icons'
import { Sparkline } from './charts'

export function Card({ title, action, children, className = '', bodyStyle }) {
  return (
    <section className={`card ${className}`}>
      {(title || action) && (
        <div className="card-head">
          <h3>{title}</h3>
          {action}
        </div>
      )}
      <div className="card-body" style={bodyStyle}>
        {children}
      </div>
    </section>
  )
}

const CHIP_BG = {
  blue: { bg: 'linear-gradient(135deg,#3b82f6,#1d4ed8)' },
  green: { bg: 'linear-gradient(135deg,#22c55e,#15803d)' },
  orange: { bg: 'linear-gradient(135deg,#fbbf24,#ea850c)' },
  purple: { bg: 'linear-gradient(135deg,#a855f7,#7222ce)' },
  red: { bg: 'linear-gradient(135deg,#f87171,#dc2626)' },
  teal: { bg: 'linear-gradient(135deg,#22d3ee,#0e7490)' },
}

export function StatCard({
  chip,
  chipColor = 'blue',
  label,
  value,
  unit,
  status = 'Normal',
  statusTone = 'ok',
  spark,
}) {
  const tone = {
    ok: 'var(--ok)',
    warn: 'var(--warn)',
    crit: 'var(--crit)',
    info: 'var(--info)',
    muted: 'var(--text-3)',
  }[statusTone]

  return (
    <div className="stat-card">
      <span className="stat-icon" style={{ background: CHIP_BG[chipColor].bg }}>
        {chip}
      </span>
      <div className="stat-info">
        <div className="s-label">{label}</div>
        <div className="s-value">
          {value}
          <small>{unit}</small>
        </div>
        <div className="stat-foot">
          <span className="s-status" style={{ color: tone }}>
            {status}
          </span>
          {spark && <Sparkline data={spark} color={tone} />}
        </div>
      </div>
    </div>
  )
}

const TONES = {
  ok: { bg: 'var(--ok-soft)', fg: 'var(--ok)' },
  warn: { bg: 'var(--warn-soft)', fg: 'var(--warn)' },
  crit: { bg: 'var(--crit-soft)', fg: 'var(--crit)' },
  info: { bg: 'var(--info-soft)', fg: 'var(--info)' },
  brand: { bg: 'var(--brand-soft)', fg: 'var(--brand)' },
}

export function StatusRow({ icon, tone = 'ok', name, value, valueTone }) {
  const t = TONES[tone]
  const vc = valueTone ? TONES[valueTone].fg : t.fg
  return (
    <div className="status-row">
      <span className="st-icon" style={{ background: t.bg, color: t.fg }}>
        {icon}
      </span>
      <span className="st-name">{name}</span>
      <span className="st-value" style={{ color: vc }}>
        {value}
      </span>
    </div>
  )
}

export function SevIcon({ sev, size = 15 }) {
  const map = {
    critical: <Icon.alert size={size} />,
    warning: <Icon.alertTri size={size} />,
    info: <Icon.infoc size={size} />,
    success: <Icon.checkCircle size={size} />,
  }
  return <span className={`sev-icon ${sev}`}>{map[sev]}</span>
}

export function HBar({ value, max = 100, color = 'var(--brand)' }) {
  return (
    <div className="hbar">
      <i style={{ width: `${Math.min(100, (value / max) * 100)}%`, background: color }} />
    </div>
  )
}

export function PageTitle({ title, crumb, children }) {
  return (
    <div className="page-title-row">
      <div>
        <h2>{title}</h2>
        {crumb && <div className="crumb">{crumb}</div>}
      </div>
      {children}
    </div>
  )
}
