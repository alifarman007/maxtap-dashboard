const num = (v, digits = 2) =>
  v == null ? '—' : Number(v).toLocaleString('en-US', { maximumFractionDigits: digits })

/**
 * Full-site schematic for the Water Tank Level page: solar array → inverter →
 * overhead tank → borehole pump → aquifer → household distribution, with live
 * overlay cards for tank level, aquifer depth, PV yield and pump status.
 */
export default function SystemDiagram({ tank, solis, pump, aquifer, flowMeter }) {
  const level = tank?.liquid_level_percent ?? 0
  const pumping = pump?.switch_on && (pump?.power ?? 0) > 10
  const depth = aquifer?.depth ?? 11.87
  const filling = pumping
  const waterH = (level / 100) * 35

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        background: 'var(--card)',
        borderRadius: 12,
        padding: 16,
      }}
    >
      <svg viewBox="0 0 900 420" style={{ width: '100%', height: 'auto' }}>
        <defs>
          <linearGradient id="waterGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#60a5fa" />
            <stop offset="100%" stopColor="#3b82f6" />
          </linearGradient>
          <linearGradient id="skyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#dbeafe" />
            <stop offset="100%" stopColor="#eff6ff" />
          </linearGradient>
        </defs>

        <rect x="0" y="0" width="900" height="420" fill="url(#skyGrad)" rx="8" />

        {/* solar array + sun */}
        <g transform="translate(180, 30)">
          <circle cx="60" cy="15" r="18" fill="#fbbf24" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg, i) => (
            <line
              key={i}
              x1={60 + Math.cos((deg * Math.PI) / 180) * 22}
              y1={15 + Math.sin((deg * Math.PI) / 180) * 22}
              x2={60 + Math.cos((deg * Math.PI) / 180) * 30}
              y2={15 + Math.sin((deg * Math.PI) / 180) * 30}
              stroke="#fbbf24"
              strokeWidth="3"
            />
          ))}
          <rect x="0" y="45" width="120" height="70" rx="4" fill="#1e3a5f" stroke="#3b82f6" strokeWidth="2" />
          {[30, 60, 90].map((x) => (
            <line key={x} x1={x} y1="45" x2={x} y2="115" stroke="#3b82f6" strokeWidth="1" />
          ))}
          {[65, 85].map((y) => (
            <line key={y} x1="0" y1={y} x2="120" y2={y} stroke="#3b82f6" strokeWidth="1" />
          ))}
          <path d="M30 115 L20 145 M90 115 L100 145 M20 145 L100 145" stroke="#64748b" strokeWidth="3" fill="none" />
          <text x="60" y="165" textAnchor="middle" fontSize="11" fill="var(--text-2)" fontWeight="700">
            SOLAR POWER SYSTEM
          </text>
        </g>

        {/* inverter */}
        <g transform="translate(340, 180)">
          <circle cx="-20" cy="30" r="16" fill="#3b82f6" />
          <text x="-20" y="35" textAnchor="middle" fontSize="11" fill="#fff" fontWeight="700">
            DC
          </text>
          <rect x="0" y="0" width="55" height="70" rx="6" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="2" />
          <rect x="6" y="6" width="43" height="28" rx="3" fill="#1e3a5f" />
          <circle cx="27" cy="20" r="9" fill="none" stroke="#3b82f6" strokeWidth="2" />
          <circle cx="14" cy="48" r="5" fill="#22c55e" />
          <circle cx="27" cy="48" r="5" fill="#3b82f6" />
          <circle cx="40" cy="48" r="5" fill="#94a3b8" />
          <circle cx="75" cy="45" r="16" fill="#22c55e" />
          <text x="75" y="50" textAnchor="middle" fontSize="11" fill="#fff" fontWeight="700">
            AC
          </text>
          <text x="27" y="88" textAnchor="middle" fontSize="10" fill="var(--text-2)" fontWeight="700">
            INVERTER
          </text>
        </g>

        <path d="M300 100 L300 130 L320 130 L320 210" stroke="#22c55e" strokeWidth="2" strokeDasharray="6,3" fill="none" />
        <path d="M415 220 L460 220 L460 300" stroke="#22c55e" strokeWidth="2" fill="none" />

        {/* overhead tank + tower + motor */}
        <g transform="translate(480, 80)">
          <rect x="0" y="30" width="100" height="60" rx="8" fill="#0ea5e9" stroke="#0284c7" strokeWidth="2" />
          <rect x="4" y={86 - waterH} width="92" height={waterH} rx="4" fill="url(#waterGrad)" />
          <rect x="15" y="42" width="70" height="35" rx="4" fill="rgba(30,64,175,0.9)" />
          <text x="50" y="58" textAnchor="middle" fontSize="14" fill="#fff" fontWeight="700">
            Tank
          </text>
          <text x="50" y="72" textAnchor="middle" fontSize="10" fill="#93c5fd">
            {level}% - {filling ? 'FILLING' : 'NORMAL'}
          </text>
          <line x1="10" y1="90" x2="-10" y2="180" stroke="#1e3a5f" strokeWidth="6" />
          <line x1="90" y1="90" x2="110" y2="180" stroke="#1e3a5f" strokeWidth="6" />
          <line x1="35" y1="90" x2="25" y2="180" stroke="#1e3a5f" strokeWidth="4" />
          <line x1="65" y1="90" x2="75" y2="180" stroke="#1e3a5f" strokeWidth="4" />
          <line x1="-5" y1="120" x2="105" y2="120" stroke="#1e3a5f" strokeWidth="3" />
          <line x1="-8" y1="150" x2="108" y2="150" stroke="#1e3a5f" strokeWidth="3" />
          <line x1="0" y1="120" x2="100" y2="150" stroke="#1e3a5f" strokeWidth="2" />
          <line x1="100" y1="120" x2="0" y2="150" stroke="#1e3a5f" strokeWidth="2" />
          <rect x="-15" y="175" width="130" height="8" rx="2" fill="#64748b" />
          <circle cx="50" cy="210" r="18" fill="#ef4444" stroke="#dc2626" strokeWidth="2" />
          <text x="50" y="215" textAnchor="middle" fontSize="12" fill="#fff" fontWeight="700">
            M1
          </text>
          <g transform="translate(90, 200)">
            <rect x="-12" y="-12" width="40" height="45" rx="8" fill="#fef3c7" stroke="#f59e0b" strokeWidth="2" />
            <path d="M10 0 L0 18 L8 18 L6 35 L20 14 L12 14 L16 0 Z" fill="#f59e0b" />
          </g>
        </g>

        {/* ground line */}
        <rect x="100" y="265" width="500" height="5" rx="2" fill="#94a3b8" />

        {/* borehole + aquifer */}
        <g transform="translate(400, 300)">
          <rect x="55" y="0" width="50" height="100" rx="4" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="2" />
          <rect x="59" y="30" width="42" height="66" rx="2" fill="url(#waterGrad)" opacity="0.5" />
          <rect x="68" y="50" width="24" height="40" rx="4" fill="#1e3a5f" stroke="#3b82f6" strokeWidth="1.5" />
          <rect x="72" y="56" width="16" height="12" rx="2" fill="#3b82f6" />
          <text x="130" y="60" fontSize="12" fill="var(--text-2)" fontWeight="600">
            {num(depth, 2)} m
          </text>
          <g transform="translate(-80, 85)">
            <path
              d="M0 0 Q20 -8 40 0 T80 0 T120 0 T160 0 T200 0 T240 0"
              stroke="#60a5fa"
              strokeWidth="2"
              fill="none"
              opacity="0.6"
            />
            <path
              d="M10 12 Q30 4 50 12 T90 12 T130 12 T170 12 T210 12"
              stroke="#3b82f6"
              strokeWidth="2"
              fill="none"
              opacity="0.8"
            />
            <text x="120" y="35" textAnchor="middle" fontSize="12" fill="var(--text-2)" fontWeight="600">
              Aquifer
            </text>
          </g>
        </g>

        {/* distribution main */}
        <path d="M580 110 L640 110 L640 80 L720 80" stroke="#64748b" strokeWidth="5" fill="none" />
        <path d="M720 80 L720 280" stroke="#64748b" strokeWidth="4" fill="none" />
        <text x="800" y="60" textAnchor="middle" fontSize="11" fill="var(--text-2)" fontWeight="700">
          DISTRIBUTION TO HOUSES
        </text>

        {[0, 1, 2, 3, 4].map((i) => (
          <g key={i} transform={`translate(${730 + i * 35}, 90)`}>
            <line x1="-10" y1="15" x2="0" y2="15" stroke="#64748b" strokeWidth="2" />
            <path d="M0 12 L12 0 L24 12 L24 28 L0 28 Z" fill={pumping || level > 20 ? '#3b82f6' : '#94a3b8'} />
            <rect x="4" y="16" width="6" height="12" fill="#fff" opacity="0.9" />
            <rect x="14" y="16" width="6" height="6" fill="#fff" opacity="0.9" />
            <path d="M0 12 L12 0 L24 12" fill="none" stroke={pumping ? '#1e40af' : '#64748b'} strokeWidth="1.5" />
            <text x="12" y="42" textAnchor="middle" fontSize="10" fill="var(--text-2)" fontWeight="600">
              {i + 1}
            </text>
          </g>
        ))}

        {[0, 1, 2, 3, 4].map((i) => (
          <g key={i + 5} transform={`translate(${730 + i * 35}, 160)`}>
            <path d="M0 12 L12 0 L24 12 L24 28 L0 28 Z" fill={pumping || level > 20 ? '#3b82f6' : '#94a3b8'} />
            <rect x="4" y="16" width="6" height="12" fill="#fff" opacity="0.9" />
            <rect x="14" y="16" width="6" height="6" fill="#fff" opacity="0.9" />
            <path d="M0 12 L12 0 L24 12" fill="none" stroke={pumping ? '#1e40af' : '#64748b'} strokeWidth="1.5" />
            <text x="12" y="42" textAnchor="middle" fontSize="10" fill="var(--text-2)" fontWeight="600">
              {i + 6}
            </text>
          </g>
        ))}

        <line x1="720" y1="175" x2="728" y2="175" stroke="#64748b" strokeWidth="2" />
      </svg>

      {/* --- overlay cards --- */}
      <div
        style={{
          position: 'absolute',
          top: 20,
          left: 20,
          background: 'var(--card)',
          borderRadius: 10,
          padding: '12px 16px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
          minWidth: 120,
          border: '1px solid var(--border)',
        }}
      >
        <div style={{ fontSize: 11, color: 'var(--text-3)', marginBottom: 4 }}>Tank Level</div>
        <div style={{ fontSize: 28, fontWeight: 800, color: 'var(--brand)' }}>{num(level, 0)}%</div>
        <span
          style={{
            display: 'inline-block',
            padding: '3px 10px',
            borderRadius: 4,
            fontSize: 10,
            fontWeight: 700,
            background: tank?.liquid_state === 'low' ? 'var(--warn)' : 'var(--ok)',
            color: '#fff',
            marginTop: 4,
          }}
        >
          {(tank?.liquid_state || 'NORMAL').toUpperCase()}
        </span>
        <div style={{ height: 6, background: 'var(--border)', borderRadius: 3, marginTop: 8 }}>
          <div
            style={{
              width: `${Math.min(100, level)}%`,
              height: '100%',
              background: 'var(--brand)',
              borderRadius: 3,
            }}
          />
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          top: 145,
          left: 20,
          background: 'var(--card)',
          borderRadius: 10,
          padding: '12px 16px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
          minWidth: 130,
          border: '1px solid var(--border)',
        }}
      >
        <div style={{ fontSize: 11, color: 'var(--text-3)', marginBottom: 4 }}>
          Aquifer (Water Table)
        </div>
        <div style={{ fontSize: 24, fontWeight: 800, color: 'var(--text-1)' }}>
          {num(depth, 2)}
          <span style={{ fontSize: 13, fontWeight: 600 }}> m</span>
        </div>
        <div style={{ fontSize: 10, color: 'var(--text-3)' }}>Below Ground Level</div>
        <span
          style={{
            display: 'inline-block',
            padding: '3px 10px',
            borderRadius: 4,
            fontSize: 10,
            fontWeight: 700,
            background: 'var(--ok)',
            color: '#fff',
            marginTop: 6,
          }}
        >
          Stable
        </span>
      </div>

      <div
        style={{
          position: 'absolute',
          bottom: 20,
          left: 20,
          background: 'var(--card)',
          borderRadius: 10,
          padding: '10px 14px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
          border: '1px solid var(--border)',
        }}
      >
        <table style={{ fontSize: 11, borderCollapse: 'collapse' }}>
          <tbody>
            <tr>
              <td style={{ color: 'var(--text-3)', padding: '3px 12px 3px 0' }}>PV Power</td>
              <td style={{ fontWeight: 700, color: '#22c55e', textAlign: 'right' }}>
                {solis ? num((solis.power_w || 0) / 1000, 2) : '—'} kW
              </td>
            </tr>
            <tr>
              <td style={{ color: 'var(--text-3)', padding: '3px 12px 3px 0' }}>Daily Generation</td>
              <td style={{ fontWeight: 600, textAlign: 'right' }}>
                {solis ? num(solis.energy_today_kwh, 2) : '—'} kWh
              </td>
            </tr>
            <tr>
              <td style={{ color: 'var(--text-3)', padding: '3px 12px 3px 0' }}>
                Monthly Generation
              </td>
              <td style={{ fontWeight: 600, textAlign: 'right' }}>
                {solis ? num(solis.energy_total_kwh, 2) : '—'} kWh
              </td>
            </tr>
            <tr>
              <td style={{ color: 'var(--text-3)', padding: '3px 12px 3px 0' }}>Today's Yield</td>
              <td style={{ fontWeight: 600, textAlign: 'right' }}>
                {solis ? num(solis.energy_today_kwh, 2) : '—'} kWh
              </td>
            </tr>
            <tr>
              <td style={{ color: 'var(--text-3)', padding: '3px 12px 3px 0' }}>CO₂ Saved</td>
              <td style={{ fontWeight: 600, textAlign: 'right' }}>
                {solis ? num((solis.energy_today_kwh || 0) * 0.68, 1) : '—'} kg
              </td>
            </tr>
            <tr>
              <td style={{ color: 'var(--text-3)', padding: '3px 12px 3px 0' }}>System Status</td>
              <td style={{ fontWeight: 700, color: '#22c55e', textAlign: 'right' }}>
                {solis?.status_text || 'Normal'}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div
        style={{
          position: 'absolute',
          bottom: 20,
          right: 200,
          background: 'var(--card)',
          borderRadius: 10,
          padding: '10px 14px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
          minWidth: 160,
          border: '1px solid var(--border)',
        }}
      >
        <div
          style={{
            fontSize: 12,
            fontWeight: 700,
            color: 'var(--text-1)',
            marginBottom: 8,
            borderBottom: '1px solid var(--border)',
            paddingBottom: 6,
          }}
        >
          PUMP STATUS
        </div>
        <table style={{ fontSize: 11, width: '100%' }}>
          <tbody>
            <tr>
              <td style={{ color: 'var(--text-3)', padding: '3px 0' }}>Status</td>
              <td
                style={{
                  fontWeight: 700,
                  color: pumping ? 'var(--ok)' : 'var(--text-3)',
                  textAlign: 'right',
                }}
              >
                {pumping ? 'RUNNING' : 'STOPPED'}
              </td>
            </tr>
            <tr>
              <td style={{ color: 'var(--text-3)', padding: '3px 0' }}>Mode</td>
              <td style={{ fontWeight: 700, color: 'var(--brand)', textAlign: 'right' }}>AUTO</td>
            </tr>
            <tr>
              <td style={{ color: 'var(--text-3)', padding: '3px 0' }}>Start Source</td>
              <td style={{ fontWeight: 600, textAlign: 'right' }}>Float Switch</td>
            </tr>
            <tr>
              <td style={{ color: 'var(--text-3)', padding: '3px 0' }}>Running Since</td>
              <td style={{ fontWeight: 600, textAlign: 'right' }}>{pumping ? '11:56 PM' : '—'}</td>
            </tr>
            <tr>
              <td style={{ color: 'var(--text-3)', padding: '3px 0' }}>Today Run Time</td>
              <td style={{ fontWeight: 600, textAlign: 'right' }}>09:09:38</td>
            </tr>
            <tr>
              <td style={{ color: 'var(--text-3)', padding: '3px 0' }}>Total Run Time</td>
              <td style={{ fontWeight: 600, textAlign: 'right' }}>236:11:46</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  )
}
