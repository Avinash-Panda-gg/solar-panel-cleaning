import { useState } from 'react'

const styles = {
  card: {
    backgroundColor: 'var(--color-surface)',
    borderRadius: 'var(--radius-md)',
    padding: '20px',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    boxShadow: 'var(--shadow-sm)',
    transition: 'box-shadow 0.2s ease, transform 0.2s ease',
    cursor: 'default',
  },
  cardHover: {
    boxShadow: 'var(--shadow-md)',
    transform: 'translateY(-2px)',
  },
  top: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  label: {
    fontSize: '11px',
    fontWeight: 700,
    letterSpacing: '0.07em',
    textTransform: 'uppercase',
    color: 'var(--color-text-muted)',
    fontFamily: 'var(--font-head)',
  },
  iconWrap: {
    width: '32px',
    height: '32px',
    borderRadius: '8px',
    backgroundColor: 'var(--color-accent-subtle)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: 'var(--color-accent)',
  },
  valueRow: {
    display: 'flex',
    alignItems: 'baseline',
    gap: '4px',
  },
  value: {
    fontFamily: 'var(--font-head)',
    fontSize: '32px',
    fontWeight: 700,
    color: 'var(--color-text)',
    letterSpacing: '-0.03em',
    lineHeight: 1,
  },
  unit: {
    fontSize: '13px',
    fontWeight: 400,
    color: 'var(--color-text-muted)',
  },
}

export default function MetricCard({ label, value, unit, icon: Icon }) {
  const [hovered, setHovered] = useState(false)

  return (
    <div
      style={{ ...styles.card, ...(hovered ? styles.cardHover : {}) }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div style={styles.top}>
        <span style={styles.label}>{label}</span>
        {Icon && (
          <div style={styles.iconWrap}>
            <Icon size={15} />
          </div>
        )}
      </div>
      <div style={styles.valueRow}>
        <span style={styles.value}>{value ?? '—'}</span>
        {unit && <span style={styles.unit}>{unit}</span>}
      </div>
    </div>
  )
}