import { useMemo, useRef, useState } from 'react'

/** "Nice" axis ticks — same algorithm as the original. */
export function niceScale(min, max, steps = 4) {
  if (min === max) max = min + 1
  const raw = (max - min) / steps
  const mag = Math.pow(10, Math.floor(Math.log10(raw)))
  const norm = raw / mag
  const step = (norm >= 5 ? 5 : norm >= 2 ? 2 : 1) * mag
  const lo = Math.floor(min / step) * step
  const hi = Math.ceil(max / step) * step
  const ticks = []
  for (let v = lo; v <= hi + 1e-9; v += step) ticks.push(+v.toFixed(6))
  return { lo, hi, ticks }
}

export function LineChart({
  data,
  height = 180,
  unit = '',
  color = 'var(--chart-line)',
  fill = true,
  yMin,
  yMax,
  labelEvery,
  formatX,
  formatV,
  showDots = false,
  gridX = true,
}) {
  const ref = useRef(null)
  const [hover, setHover] = useState(null)
  const W = 600
  const H = height
  const pad = { l: 40, r: 10, t: 12, b: 22 }

  const { pts, ticks, lo, hi } = useMemo(() => {
    const vals = data.map((d) => d.v)
    const dataMin = yMin ?? Math.min(...vals)
    const dataMax = yMax ?? Math.max(...vals)
    const scale = niceScale(dataMin, dataMax, 4)
    const lo = yMin ?? scale.lo
    const hi = yMax ?? scale.hi
    return {
      pts: data.map((d, i) => ({
        x: pad.l + (i / Math.max(1, data.length - 1)) * (W - pad.l - pad.r),
        y: pad.t + (1 - (d.v - lo) / (hi - lo || 1)) * (H - pad.t - pad.b),
        d,
      })),
      ticks: scale.ticks.filter((t) => t >= lo - 1e-9 && t <= hi + 1e-9),
      lo,
      hi,
    }
  }, [data, yMin, yMax, H])

  const line = pts.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join('')
  const area = `${line}L${pts[pts.length - 1].x.toFixed(1)},${H - pad.b}L${pts[0].x.toFixed(1)},${
    H - pad.b
  }Z`
  const yOf = (v) => pad.t + (1 - (v - lo) / (hi - lo || 1)) * (H - pad.t - pad.b)
  const every = labelEvery ?? Math.ceil(data.length / 6)

  const onMove = (e) => {
    const box = ref.current.getBoundingClientRect()
    const x = ((e.clientX - box.left) / box.width) * W
    let best = 0
    let dist = Infinity
    pts.forEach((p, i) => {
      const d = Math.abs(p.x - x)
      if (d < dist) {
        dist = d
        best = i
      }
    })
    setHover(best)
  }

  const active = hover != null ? pts[hover] : null

  return (
    <div className="chart-wrap" ref={ref} onMouseMove={onMove} onMouseLeave={() => setHover(null)}>
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="chart-svg" aria-hidden="true">
        {ticks.map((t) => (
          <g key={t}>
            <line x1={pad.l} x2={W - pad.r} y1={yOf(t)} y2={yOf(t)} className="grid-line" />
            <text x={pad.l - 6} y={yOf(t) + 3.5} className="axis-text" textAnchor="end">
              {formatV ? formatV(t) : t}
            </text>
          </g>
        ))}
        {gridX &&
          pts.map((p, i) =>
            i % every === 0 ? (
              <text key={i} x={p.x} y={H - 6} className="axis-text" textAnchor="middle">
                {formatX ? formatX(p.d, i) : (p.d.label ?? '')}
              </text>
            ) : null
          )}
        {fill && <path d={area} fill={color} opacity="0.14" />}
        <path
          d={line}
          fill="none"
          stroke={color}
          strokeWidth="2"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        {showDots &&
          pts.map((p, i) =>
            i % every === 0 ? <circle key={i} cx={p.x} cy={p.y} r="2.6" fill={color} /> : null
          )}
        {active && (
          <>
            <line x1={active.x} x2={active.x} y1={pad.t} y2={H - pad.b} className="crosshair" />
            <circle
              cx={active.x}
              cy={active.y}
              r="4.5"
              fill={color}
              stroke="var(--card)"
              strokeWidth="2"
            />
          </>
        )}
      </svg>
      {active && (
        <div
          className="chart-tip"
          style={{ left: `${(active.x / W) * 100}%`, top: `${(active.y / H) * 100}%` }}
        >
          <span className="tip-label">{formatX ? formatX(active.d, hover) : active.d.label}</span>
          <span className="tip-value">
            {formatV ? formatV(active.d.v) : active.d.v} {unit}
          </span>
        </div>
      )}
    </div>
  )
}

export function BarChart({
  data,
  height = 190,
  unit = '',
  color = 'var(--chart-bar)',
  labelEvery = 1,
  formatV,
}) {
  const [hover, setHover] = useState(null)
  const W = 600
  const H = height
  const pad = { l: 38, r: 8, t: 12, b: 22 }

  const { lo, hi, ticks } = useMemo(() => {
    const s = niceScale(0, Math.max(...data.map((d) => d.v)), 4)
    return { lo: 0, hi: s.hi, ticks: s.ticks }
  }, [data])

  const slot = (W - pad.l - pad.r) / data.length
  const bw = Math.min(26, slot * 0.62)
  const yOf = (v) => pad.t + (1 - (v - lo) / (hi - lo || 1)) * (H - pad.t - pad.b)
  const active = hover != null ? data[hover] : null

  return (
    <div className="chart-wrap">
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="chart-svg" aria-hidden="true">
        {ticks.map((t) => (
          <g key={t}>
            <line x1={pad.l} x2={W - pad.r} y1={yOf(t)} y2={yOf(t)} className="grid-line" />
            <text x={pad.l - 6} y={yOf(t) + 3.5} className="axis-text" textAnchor="end">
              {t}
            </text>
          </g>
        ))}
        {data.map((d, i) => {
          const x = pad.l + i * slot + (slot - bw) / 2
          const y = yOf(d.v)
          const h = Math.max(2, H - pad.b - y)
          return (
            <g key={i} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
              <rect
                x={pad.l + i * slot}
                y={pad.t}
                width={slot}
                height={H - pad.t - pad.b}
                fill="transparent"
              />
              <rect
                x={x}
                y={y}
                width={bw}
                height={h}
                rx="4"
                ry="4"
                fill={color}
                opacity={hover === null || hover === i ? 1 : 0.45}
              />
              <rect x={x} y={H - pad.b - 2} width={bw} height="2" fill={color} />
              {i % labelEvery === 0 && (
                <text
                  x={pad.l + i * slot + slot / 2}
                  y={H - 6}
                  className="axis-text"
                  textAnchor="middle"
                >
                  {d.label}
                </text>
              )}
            </g>
          )
        })}
      </svg>
      {active && (
        <div
          className="chart-tip"
          style={{
            left: `${((pad.l + hover * slot + slot / 2) / W) * 100}%`,
            top: `${(yOf(active.v) / H) * 100}%`,
          }}
        >
          <span className="tip-label">{active.full ?? active.label}</span>
          <span className="tip-value">
            {formatV ? formatV(active.v) : active.v} {unit}
          </span>
        </div>
      )}
    </div>
  )
}

export function Sparkline({ data, color = 'var(--ok)', width = 64, height = 22 }) {
  const min = Math.min(...data)
  const max = Math.max(...data)
  const d = data
    .map((v, i) => {
      const x = (i / (data.length - 1)) * (width - 2) + 1
      const y = 1 + (1 - (v - min) / (max - min || 1)) * (height - 4)
      return `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`
    })
    .join('')
  return (
    <svg width={width} height={height} className="sparkline" aria-hidden="true">
      <path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function Gauge({
  value,
  min = 0,
  max = 100,
  unit = '',
  label,
  color = 'var(--brand)',
  size = 150,
  format,
}) {
  const frac = Math.min(1, Math.max(0, (value - min) / (max - min || 1)))
  const R = 56
  const cx = 70
  const cy = 70
  const start = -210
  const sweep = 240

  const pt = (deg) => {
    const r = (deg * Math.PI) / 180
    return [cx + R * Math.cos(r), cy + R * Math.sin(r)]
  }
  const arc = (a, b) => {
    const [x1, y1] = pt(a)
    const [x2, y2] = pt(b)
    const large = b - a > 180 ? 1 : 0
    return `M${x1.toFixed(2)},${y1.toFixed(2)}A${R},${R} 0 ${large} 1 ${x2.toFixed(2)},${y2.toFixed(2)}`
  }

  return (
    <div className="gauge" style={{ width: size }}>
      <svg viewBox="0 0 140 118" width={size} aria-hidden="true">
        <path
          d={arc(start, start + sweep)}
          fill="none"
          stroke="var(--gauge-track)"
          strokeWidth="11"
          strokeLinecap="round"
        />
        <path
          d={arc(start, start + sweep * Math.max(0.02, frac))}
          fill="none"
          stroke={color}
          strokeWidth="11"
          strokeLinecap="round"
        />
        <text x="70" y="72" textAnchor="middle" className="gauge-value">
          {format ? format(value) : value}
        </text>
        <text x="70" y="88" textAnchor="middle" className="gauge-unit">
          {unit}
        </text>
      </svg>
      {label && <div className="gauge-label">{label}</div>}
    </div>
  )
}

export function TankGauge({ level, height = 150, width = 58 }) {
  const fillH = (level / 100) * (height - 8)
  return (
    <div className="tank-gauge-col">
      <div className="tank-scale">
        {[100, 75, 50, 25, 0].map((v) => (
          <span key={v}>{v}%</span>
        ))}
      </div>
      <div className="tank-shell" style={{ height, width }}>
        <div className="tank-fill" style={{ height: fillH }}>
          <div className="tank-wave" />
        </div>
      </div>
    </div>
  )
}
