/**
 * Animated cross-section of the whole site: overhead tank (with a live wave
 * surface + filling stream), riser pipe, tower, borehole casing with rising
 * bubbles, submersible pump (spins while running) and the aquifer.
 */
export default function PlantDiagram({ live }) {
  const { tankLevel, pumpRunning, waterTable } = live

  const STEEL = 'var(--sidebar-solid)'
  const TANK_BODY = '#122a6b'
  const WATER = '#2f7ff5'
  const WATER_LIGHT = '#9cc3ff'
  const PIPE = 'var(--diagram-pipe)'

  // Water surface Y inside the tank clip (y 40 → 86).
  const surfaceY = 86 - (tankLevel / 100) * 44
  const full = tankLevel >= 96

  const wavePath = (y, amp) => {
    let d = `M72,${y.toFixed(1)}`
    for (let i = 0; i < 13; i++) d += ` q6,${-amp} 12,0`
    return d
  }
  const waterBody = `${wavePath(surfaceY, 2.4)} L228,86 L72,86 Z`

  return (
    <svg
      viewBox="0 0 300 330"
      style={{ width: '100%', maxWidth: 330 }}
      aria-label="Water supply system diagram"
    >
      <defs>
        <clipPath id="tankClip">
          <rect x="96" y="40" width="108" height="46" rx="5" />
        </clipPath>
        <clipPath id="casingClip">
          <rect x="131" y="252" width="38" height="57" rx="3" />
        </clipPath>
        <linearGradient id="streamGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={WATER_LIGHT} stopOpacity="0.9" />
          <stop offset="100%" stopColor={WATER} stopOpacity="0.95" />
        </linearGradient>
      </defs>

      {/* riser pipe from pump to tank */}
      <line x1="150" y1="300" x2="150" y2="88" stroke={PIPE} strokeWidth="8" />
      {pumpRunning && (
        <line
          x1="150"
          y1="300"
          x2="150"
          y2="88"
          stroke={WATER}
          strokeWidth="3.5"
          className="pipe-flow"
        />
      )}

      {/* outlet pipe */}
      <path d="M204 62 h64 v40" fill="none" stroke={PIPE} strokeWidth="7" />
      {tankLevel > 3 && (
        <path
          d="M204 62 h64 v40"
          fill="none"
          stroke={WATER}
          strokeWidth="3"
          className="pipe-flow slow"
          opacity="0.85"
        />
      )}

      {/* tank shell */}
      <path d="M150 6 L110 30 h80 Z" fill={TANK_BODY} />
      <rect x="104" y="30" width="92" height="8" rx="3" fill={STEEL} />
      <rect x="94" y="38" width="112" height="52" rx="6" fill={TANK_BODY} />
      <rect x="96" y="40" width="108" height="46" rx="5" fill="#0b1c4e" />

      {/* tank water */}
      <g clipPath="url(#tankClip)">
        <path d={waterBody} fill={WATER}>
          <animateTransform
            attributeName="transform"
            type="translate"
            from="0 0"
            to="-24 0"
            dur="2.4s"
            repeatCount="indefinite"
          />
        </path>
        <path
          d={wavePath(surfaceY + 1.2, 2)}
          fill="none"
          stroke={WATER_LIGHT}
          strokeWidth="1.4"
          opacity="0.55"
        >
          <animateTransform
            attributeName="transform"
            type="translate"
            from="-24 0"
            to="0 0"
            dur="3.1s"
            repeatCount="indefinite"
          />
        </path>
        {pumpRunning && (
          <g>
            <rect
              x="147.4"
              y="40"
              width="5.2"
              height={Math.max(0, surfaceY - 41)}
              fill="url(#streamGrad)"
              opacity="0.9"
            />
            <line
              x1="150"
              y1="42"
              x2="150"
              y2={surfaceY - 1}
              stroke="#eaf3ff"
              strokeWidth="1.4"
              strokeDasharray="3 5"
              className="pipe-flow"
              opacity="0.9"
            />
            <ellipse cx="150" cy={surfaceY} rx="7" ry="2.2" fill={WATER_LIGHT}>
              <animate attributeName="rx" values="3;12;3" dur="1.5s" repeatCount="indefinite" />
              <animate
                attributeName="opacity"
                values="0.85;0.1;0.85"
                dur="1.5s"
                repeatCount="indefinite"
              />
            </ellipse>
          </g>
        )}
      </g>

      <text x="126" y="68" fill="#fff" fontSize="13" fontWeight="800" fontFamily="var(--font)">
        Tank
      </text>
      <text
        x="126"
        y="81"
        fill="#cfe0ff"
        fontSize="9.5"
        fontWeight="700"
        fontFamily="var(--font)"
      >
        {tankLevel.toFixed(0)}% {full ? '· FULL' : pumpRunning ? '· FILLING' : '· DRAINING'}
      </text>

      {/* tower legs + bracing */}
      <g stroke={STEEL} strokeWidth="7" strokeLinecap="round">
        <line x1="106" y1="92" x2="86" y2="200" />
        <line x1="194" y1="92" x2="214" y2="200" />
      </g>
      <g stroke={STEEL} strokeWidth="4" strokeLinecap="round">
        <line x1="101" y1="122" x2="199" y2="122" />
        <line x1="97" y1="152" x2="203" y2="152" />
        <line x1="101" y1="122" x2="199" y2="152" />
        <line x1="199" y1="122" x2="101" y2="152" />
        <line x1="93" y1="182" x2="207" y2="182" />
      </g>

      {/* motor status beacon */}
      {pumpRunning && (
        <circle cx="150" cy="137" r="13" fill="none" stroke="var(--crit)" strokeWidth="2.5">
          <animate attributeName="r" values="13;20" dur="1.5s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.6;0" dur="1.5s" repeatCount="indefinite" />
        </circle>
      )}
      <circle cx="150" cy="137" r="13" fill={pumpRunning ? 'var(--crit)' : 'var(--text-3)'} />
      <text
        x="150"
        y="141"
        textAnchor="middle"
        fill="#fff"
        fontSize="10"
        fontWeight="800"
        fontFamily="var(--font)"
      >
        M1
      </text>

      {/* ground */}
      <rect x="10" y="200" width="280" height="6" rx="3" fill="var(--border-strong)" />
      <text x="16" y="196" fill="var(--text-3)" fontSize="8.5" fontWeight="700" fontFamily="var(--font)">
        GROUND LEVEL
      </text>

      {/* borehole */}
      <rect
        x="128"
        y="206"
        width="44"
        height="106"
        rx="4"
        fill="var(--card-2)"
        stroke="var(--border-strong)"
        strokeWidth="2.5"
      />
      <line x1="118" y1="252" x2="182" y2="252" stroke={WATER} strokeWidth="1.6" strokeDasharray="4 3" />
      <text x="188" y="255" fill="var(--text-2)" fontSize="8.5" fontWeight="700" fontFamily="var(--font)">
        {waterTable.toFixed(2)} m
      </text>

      <g clipPath="url(#casingClip)">
        <rect x="131" y="252" width="38" height="57" fill={WATER} opacity="0.35" />
        {pumpRunning &&
          [0, 1, 2, 3].map((i) => (
            <circle
              key={i}
              cx={137 + i * 9}
              r={1.3 + (i % 2) * 0.7}
              fill={WATER_LIGHT}
              opacity="0"
            >
              <animate
                attributeName="cy"
                values="306;254"
                dur={`${2 + i * 0.5}s`}
                begin={`${i * 0.6}s`}
                repeatCount="indefinite"
              />
              <animate
                attributeName="opacity"
                values="0;0.9;0.9;0"
                dur={`${2 + i * 0.5}s`}
                begin={`${i * 0.6}s`}
                repeatCount="indefinite"
              />
            </circle>
          ))}
      </g>

      {/* submersible pump */}
      <rect x="139" y="258" width="22" height="44" rx="6" fill="#1b3a8f" stroke="#2f7ff5" strokeWidth="1.6" />
      <rect x="143" y="264" width="14" height="10" rx="2" fill="#2f7ff5" opacity="0.9" />
      <g className={pumpRunning ? 'pump-spin' : ''} style={{ transformBox: 'fill-box' }}>
        <circle cx="150" cy="288" r="7" fill="none" stroke="#8fb8ff" strokeWidth="1.8" />
        <line x1="150" y1="281.5" x2="150" y2="294.5" stroke="#8fb8ff" strokeWidth="1.8" />
        <line x1="143.5" y1="288" x2="156.5" y2="288" stroke="#8fb8ff" strokeWidth="1.8" />
      </g>

      {/* aquifer */}
      <g stroke={WATER} strokeWidth="2" fill="none" opacity="0.8">
        <path d="M40 318 q7 -6 14 0 t14 0 t14 0 t14 0 t14 0 t14 0 t14 0 t14 0 t14 0 t14 0 t14 0 t14 0 t14 0 t14 0 t14 0" />
        <path
          d="M52 328 q7 -5 14 0 t14 0 t14 0 t14 0 t14 0 t14 0 t14 0 t14 0 t14 0 t14 0 t14 0 t14 0 t14 0"
          opacity="0.5"
        />
      </g>
      <text x="238" y="322" fill="var(--text-2)" fontSize="9" fontWeight="800" fontFamily="var(--font)">
        Aquifer
      </text>

      {/* intake arrows while pumping */}
      {pumpRunning && (
        <g stroke={WATER} strokeWidth="1.8" fill="none">
          <path d="M136 306 v6 m0 0 l-2.5 -2.5 m2.5 2.5 l2.5 -2.5">
            <animate attributeName="opacity" values="1;0.3;1" dur="1.2s" repeatCount="indefinite" />
          </path>
          <path d="M164 306 v6 m0 0 l-2.5 -2.5 m2.5 2.5 l2.5 -2.5">
            <animate attributeName="opacity" values="0.3;1;0.3" dur="1.2s" repeatCount="indefinite" />
          </path>
        </g>
      )}

      {/* grid supply badge */}
      <g transform="translate(196 214)">
        <rect
          x="-4"
          y="-4"
          width="30"
          height="34"
          rx="6"
          fill="var(--warn-soft)"
          stroke="var(--warn)"
          strokeWidth="1.4"
        />
        <path
          d="M13 2 5 15h6l-2 11 9 -14h-6l1 -10z"
          fill="var(--warn)"
          transform="scale(0.82) translate(2 1)"
        />
      </g>
    </svg>
  )
}
