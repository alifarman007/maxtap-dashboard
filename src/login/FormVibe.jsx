const VIBES = [
  { kind: 'drop', left: '10%', delay: '0s', dur: '14s', size: 18 },
  { kind: 'bolt', left: '26%', delay: '3s', dur: '18s', size: 16 },
  { kind: 'drop', left: '44%', delay: '7s', dur: '16s', size: 14 },
  { kind: 'bolt', left: '60%', delay: '1.5s', dur: '20s', size: 20 },
  { kind: 'drop', left: '77%', delay: '9s', dur: '15s', size: 20 },
  { kind: 'bolt', left: '88%', delay: '5s', dur: '17s', size: 14 },
]

export default function FormVibe() {
  return (
    <div className="form-vibe" aria-hidden="true">
      <span className="vibe-blob b1" />
      <span className="vibe-blob b2" />
      {VIBES.map((v, i) => (
        <span
          key={i}
          className="vibe-item"
          style={{ left: v.left, animationDelay: v.delay, animationDuration: v.dur }}
        >
          {v.kind === 'drop' ? (
            <svg width={v.size} height={v.size} viewBox="0 0 24 24">
              <path
                d="M12 2 C12 2 5 10 5 15 a7 7 0 0 0 14 0 C19 10 12 2 12 2 Z"
                fill="rgba(56,189,248,0.4)"
              />
            </svg>
          ) : (
            <svg width={v.size} height={v.size} viewBox="0 0 24 24">
              <path d="M13 2 L3 14 h7 l-1 8 L19 10 h-7 l1 -8 Z" fill="rgba(251,191,36,0.45)" />
            </svg>
          )}
        </span>
      ))}
    </div>
  )
}
