/** Rounded KPI tile with a circular icon badge and a decorative trend squiggle. */
export function MetricTile({ icon, color, label, value, unit, sub, subColor }) {
  return (
    <div
      style={{
        background: 'var(--card)',
        borderRadius: 12,
        padding: '14px 18px',
        display: 'flex',
        alignItems: 'center',
        gap: 14,
        flex: 1,
        minWidth: 140,
        boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
      }}
    >
      <div
        style={{
          width: 44,
          height: 44,
          borderRadius: '50%',
          background: color,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#fff',
          fontWeight: 700,
          fontSize: 16,
        }}
      >
        {icon}
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 11, color: 'var(--text-3)', marginBottom: 2 }}>{label}</div>
        <div style={{ fontSize: 22, fontWeight: 700, color: 'var(--text-1)' }}>
          {value}
          <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-3)', marginLeft: 2 }}>
            {unit}
          </span>
        </div>
        <div style={{ fontSize: 11, color: subColor || 'var(--ok)', fontWeight: 600 }}>{sub}</div>
      </div>
      <svg width="50" height="24" style={{ opacity: 0.6 }}>
        <path d="M0 18 Q10 12 20 14 T40 10 T50 16" stroke={color} strokeWidth="2" fill="none" />
      </svg>
    </div>
  )
}

/** Icon + label + value line used in the tank page side panels. */
export function InfoRow({ icon, label, value, color }) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        padding: '6px 0',
        borderBottom: '1px solid var(--border)',
      }}
    >
      <span style={{ color: 'var(--text-3)' }}>{icon}</span>
      <span style={{ flex: 1, fontSize: 12, color: 'var(--text-2)' }}>{label}</span>
      <span style={{ fontSize: 12, fontWeight: 700, color: color || 'var(--ok)' }}>{value}</span>
    </div>
  )
}

/** Timeline entry: icon, title, description and a right-aligned timestamp. */
export function ActivityRow({ icon, iconColor, title, desc, time }) {
  return (
    <div style={{ display: 'flex', gap: 10, padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
      <span style={{ color: iconColor || 'var(--ok)', marginTop: 2 }}>{icon}</span>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-1)' }}>{title}</div>
        <div style={{ fontSize: 11, color: 'var(--text-3)' }}>{desc}</div>
      </div>
      <span style={{ fontSize: 11, color: 'var(--text-3)', whiteSpace: 'nowrap' }}>{time}</span>
    </div>
  )
}

/** Minimal CSS bar chart used inside cards where the SVG chart is too heavy. */
export function MiniBars({ data, color = '#3b82f6' }) {
  const max = Math.max(...data.map((d) => d.v), 1)
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 4, height: 60 }}>
      {data.map((d, i) => (
        <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div
            style={{
              width: '100%',
              maxWidth: 24,
              height: (d.v / max) * 50 || 2,
              background: color,
              borderRadius: 3,
            }}
          />
          <span style={{ fontSize: 9, color: 'var(--text-3)', marginTop: 4 }}>{d.label}</span>
        </div>
      ))}
    </div>
  )
}
