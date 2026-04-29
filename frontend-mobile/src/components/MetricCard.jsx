import { useState } from 'react'

export default function MetricCard({ label, value, unit, icon: Icon }) {
  const [pressed, setPressed] = useState(false)

  return (
    <div
      style={{
        backgroundColor: 'var(--color-surface)',
        borderRadius: 'var(--radius-md)',
        padding: '16px',
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
        boxShadow: 'var(--shadow-sm)',
        transform: pressed ? 'scale(0.97)' : 'scale(1)',
        transition: 'transform 0.1s ease, box-shadow 0.1s ease',
        boxShadow: pressed ? 'none' : 'var(--shadow-sm)',
        userSelect: 'none',
      }}
      onPointerDown={() => setPressed(true)}
      onPointerUp={() => setPressed(false)}
      onPointerLeave={() => setPressed(false)}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{
          fontSize: '11px',
          fontWeight: 700,
          letterSpacing: '0.07em',
          textTransform: 'uppercase',
          color: 'var(--color-text-muted)',
          fontFamily: 'var(--font-head)',
        }}>{label}</span>
        {Icon && (
          <div style={{
            width: '28px', height: '28px',
            borderRadius: '7px',
            backgroundColor: 'var(--color-accent-subtle)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'var(--color-accent)',
          }}>
            <Icon size={14} />
          </div>
        )}
      </div>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: '3px' }}>
        <span style={{
          fontFamily: 'var(--font-head)',
          fontSize: '26px',
          fontWeight: 700,
          color: 'var(--color-text)',
          letterSpacing: '-0.03em',
          lineHeight: 1,
        }}>{value ?? '—'}</span>
        {unit && (
          <span style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>{unit}</span>
        )}
      </div>
    </div>
  )
}