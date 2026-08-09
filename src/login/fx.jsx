import { useState, useRef } from 'react'

/** Blinking LED status chips shown above the login fields. */
export function IotStrip({ labels }) {
  return (
    <div className="iot-strip">
      {labels.map((label, i) => (
        <span className="iot-chip" key={label}>
          <span className="led" style={{ animationDelay: `${i * 0.5}s` }} />
          {label}
        </span>
      ))}
    </div>
  )
}

/** Per-field telemetry flag: AWAITING INPUT / SIGNAL OK / etc. */
export function IoFlag({ state, text }) {
  return (
    <span className={`io-flag ${state}`}>
      <span className={`led ${state === 'ok' ? '' : state}`} />
      {text}
    </span>
  )
}

/**
 * Emits a short-lived particle (water drop or lightning bolt) on each keystroke.
 * Returns [particles, spawn].
 */
export function useTypeFx() {
  const [parts, setParts] = useState([])
  const seq = useRef(0)

  const spawn = (kind) => {
    const id = ++seq.current
    const p = {
      id,
      kind,
      dx: Math.round(Math.random() * 48 - 24),
      dy: -Math.round(16 + Math.random() * 28),
      rot: Math.round(Math.random() * 70 - 35),
    }
    setParts((prev) => [...prev.slice(-7), p])
    setTimeout(() => setParts((prev) => prev.filter((x) => x.id !== id)), 700)
  }

  return [parts, spawn]
}

export function TypeFx({ parts }) {
  return (
    <span className="typefx" aria-hidden="true">
      {parts.map((p) => (
        <span
          key={p.id}
          className="typefx-p"
          style={{ '--dx': `${p.dx}px`, '--dy': `${p.dy}px`, '--rot': `${p.rot}deg` }}
        >
          {p.kind === 'drop' ? (
            <svg width="11" height="11" viewBox="0 0 24 24">
              <path d="M12 2 C12 2 5 10 5 15 a7 7 0 0 0 14 0 C19 10 12 2 12 2 Z" fill="#38bdf8" />
            </svg>
          ) : (
            <svg width="11" height="11" viewBox="0 0 24 24">
              <path d="M13 2 L3 14 h7 l-1 8 L19 10 h-7 l1 -8 Z" fill="#fbbf24" />
            </svg>
          )}
        </span>
      ))}
    </span>
  )
}
