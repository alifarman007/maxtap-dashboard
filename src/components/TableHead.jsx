/** Table header cell with a small "what this column means" caption underneath. */
export default function Th({ label, meaning, right }) {
  return (
    <th style={right ? { textAlign: 'right' } : undefined}>
      {label}
      <span
        style={{
          display: 'block',
          fontSize: 10.3,
          fontWeight: 600,
          color: 'var(--text-3)',
          textTransform: 'none',
          letterSpacing: 0.2,
          marginTop: 2,
        }}
      >
        {meaning}
      </span>
    </th>
  )
}
