export default function HeroAnim() {
  return (
    <div className="hero-anim" aria-hidden="true">
      <svg viewBox="0 0 520 210" fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* --- energy node: pulsing rings + bolt + sparks --- */}
        <circle
          className="hero-ring"
          cx="66"
          cy="74"
          r="26"
          stroke="rgba(251,191,36,0.55)"
          strokeWidth="1.5"
        />
        <circle
          className="hero-ring r2"
          cx="66"
          cy="74"
          r="26"
          stroke="rgba(251,191,36,0.55)"
          strokeWidth="1.5"
        />
        <circle
          cx="66"
          cy="74"
          r="26"
          fill="rgba(251,191,36,0.10)"
          stroke="rgba(251,191,36,0.4)"
          strokeWidth="1.5"
        />
        <path className="hero-bolt" d="M70 56 L54 80 H64 L60 96 L80 70 H68 Z" fill="#fbbf24" />
        <circle className="hero-spark" cx="30" cy="46" r="2.2" fill="#fde68a" />
        <circle
          className="hero-spark"
          cx="102"
          cy="40"
          r="2.6"
          fill="#fde68a"
          style={{ animationDelay: '0.7s' }}
        />
        <circle
          className="hero-spark"
          cx="38"
          cy="106"
          r="1.8"
          fill="#fde68a"
          style={{ animationDelay: '1.3s' }}
        />
        <text
          x="66"
          y="136"
          textAnchor="middle"
          fontSize="9"
          fontWeight="700"
          letterSpacing="3"
          fill="rgba(255,255,255,0.45)"
        >
          ENERGY
        </text>

        {/* --- power wire with running dash --- */}
        <path
          d="M94 74 C 142 74, 162 110, 216 110"
          stroke="rgba(96,165,250,0.25)"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          className="hero-wire"
          d="M94 74 C 142 74, 162 110, 216 110"
          stroke="#60a5fa"
          strokeWidth="3"
          strokeLinecap="round"
        />

        {/* --- pump with spinning impeller --- */}
        <rect x="226" y="132" width="10" height="7" rx="2" fill="rgba(255,255,255,0.18)" />
        <rect x="264" y="132" width="10" height="7" rx="2" fill="rgba(255,255,255,0.18)" />
        <rect
          x="218"
          y="88"
          width="64"
          height="44"
          rx="10"
          fill="rgba(255,255,255,0.08)"
          stroke="rgba(255,255,255,0.25)"
          strokeWidth="1.5"
        />
        <circle cx="250" cy="110" r="15" fill="rgba(8,145,178,0.35)" stroke="#38bdf8" strokeWidth="1.5" />
        <g className="hero-impeller">
          <path
            d="M250 110 L250 97 M250 110 L261 116 M250 110 L239 116"
            stroke="#a5f3fc"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </g>
        <circle cx="250" cy="110" r="3" fill="#e0f2fe" />
        <text
          x="250"
          y="152"
          textAnchor="middle"
          fontSize="9"
          fontWeight="700"
          letterSpacing="3"
          fill="rgba(255,255,255,0.45)"
        >
          PUMP
        </text>

        {/* --- pipe + falling droplets --- */}
        <rect x="282" y="100" width="104" height="9" rx="4" fill="rgba(148,163,184,0.4)" />
        <rect x="378" y="100" width="9" height="16" rx="3" fill="rgba(148,163,184,0.4)" />
        <ellipse className="hero-drop" cx="382.5" cy="122" rx="2.4" ry="3.8" fill="#7dd3fc" />
        <ellipse
          className="hero-drop"
          cx="382.5"
          cy="122"
          rx="2.4"
          ry="3.8"
          fill="#7dd3fc"
          style={{ animationDelay: '0.35s' }}
        />
        <ellipse
          className="hero-drop"
          cx="382.5"
          cy="122"
          rx="2.4"
          ry="3.8"
          fill="#38bdf8"
          style={{ animationDelay: '0.7s' }}
        />
        <text
          x="452"
          y="160"
          textAnchor="middle"
          fontSize="9"
          fontWeight="700"
          letterSpacing="3"
          fill="rgba(255,255,255,0.45)"
        >
          WATER
        </text>

        {/* --- two scrolling wave layers --- */}
        <path
          className="hero-wave1"
          fill="rgba(56,189,248,0.22)"
          d="M0 168 Q20 158 40 168 T80 168 T120 168 T160 168 T200 168 T240 168 T280 168 T320 168 T360 168 T400 168 T440 168 T480 168 T520 168 T560 168 T600 168 T640 168 T680 168 V210 H0 Z"
        />
        <path
          className="hero-wave2"
          fill="rgba(34,211,238,0.30)"
          d="M0 176 Q20 184 40 176 T80 176 T120 176 T160 176 T200 176 T240 176 T280 176 T320 176 T360 176 T400 176 T440 176 T480 176 T520 176 T560 176 T600 176 T640 176 T680 176 V210 H0 Z"
        />

        {/* --- rising bubbles --- */}
        <circle className="hero-bubble" cx="352" cy="196" r="2.4" fill="rgba(224,242,254,0.7)" />
        <circle
          className="hero-bubble"
          cx="398"
          cy="200"
          r="3"
          fill="rgba(224,242,254,0.6)"
          style={{ animationDelay: '1s' }}
        />
        <circle
          className="hero-bubble"
          cx="442"
          cy="198"
          r="2"
          fill="rgba(224,242,254,0.7)"
          style={{ animationDelay: '1.8s' }}
        />
        <circle
          className="hero-bubble"
          cx="486"
          cy="201"
          r="2.6"
          fill="rgba(224,242,254,0.6)"
          style={{ animationDelay: '2.4s' }}
        />
      </svg>
    </div>
  )
}
