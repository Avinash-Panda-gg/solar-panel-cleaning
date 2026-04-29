import { AlertCircle, AlertTriangle, CheckCircle, Clock, Wind } from 'lucide-react'

const SEVERITY_CONFIG = {
  High:   { color: 'var(--color-danger)',  Icon: AlertCircle,   bg: 'var(--color-danger-subtle)',  text: '#E53E3E' },
  Medium: { color: 'var(--color-warning)', Icon: AlertTriangle, bg: 'var(--color-warning-subtle)', text: '#D97706' },
  Low:    { color: 'var(--color-success)', Icon: CheckCircle,   bg: 'var(--color-success-subtle)', text: '#38A169' },
}

function formatDatetime(isoString) {
  if (!isoString) return '—'
  const d = new Date(isoString)
  return d.toLocaleString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit', hour12: true,
  })
}

const styles = {
  card: {
    backgroundColor: 'var(--color-surface)',
    borderRadius: 'var(--radius-md)',
    padding: '20px',
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
    boxShadow: 'var(--shadow-sm)',
  },
  header: {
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
  badge: (cfg) => ({
    display: 'inline-flex',
    alignItems: 'center',
    gap: '5px',
    fontSize: '12px',
    fontWeight: 700,
    color: cfg.text,
    backgroundColor: cfg.bg,
    padding: '4px 10px',
    borderRadius: '99px',
    fontFamily: 'var(--font-head)',
  }),
  dateSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  dateLabel: {
    fontSize: '12px',
    color: 'var(--color-text-muted)',
  },
  dateValue: {
    fontFamily: 'var(--font-head)',
    fontSize: '22px',
    fontWeight: 700,
    color: 'var(--color-text)',
    letterSpacing: '-0.02em',
    lineHeight: 1.2,
  },
  daysChip: (cfg) => ({
    display: 'inline-flex',
    alignItems: 'center',
    gap: '5px',
    fontSize: '12px',
    color: cfg.text,
    fontWeight: 600,
    marginTop: '2px',
  }),
  divider: {
    height: '1px',
    backgroundColor: 'var(--color-border)',
  },
  dustRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dustLabel: {
    fontSize: '13px',
    color: 'var(--color-text-dim)',
  },
  dustBadge: (dusty) => ({
    display: 'inline-flex',
    alignItems: 'center',
    gap: '5px',
    fontSize: '12px',
    fontWeight: 700,
    color: dusty ? 'var(--color-warning)' : 'var(--color-success)',
    backgroundColor: dusty ? 'var(--color-warning-subtle)' : 'var(--color-success-subtle)',
    padding: '4px 10px',
    borderRadius: '99px',
  }),
}

export default function PredictionCard({ data }) {
  const severity = data?.severity || 'Medium'
  const cfg = SEVERITY_CONFIG[severity] || SEVERITY_CONFIG.Medium
  const dusty = data?.dust_detected === 1

  return (
    <div style={styles.card}>
      <div style={styles.header}>
        <span style={styles.label}>ML Prediction</span>
        <span style={styles.badge(cfg)}>
          <cfg.Icon size={12} />
          {severity} Priority
        </span>
      </div>

      <div style={styles.dateSection}>
        <span style={styles.dateLabel}>Next Cleaning Scheduled</span>
        <span style={styles.dateValue}>{formatDatetime(data?.next_cleaning_datetime)}</span>
        <span style={styles.daysChip(cfg)}>
          <Clock size={13} />
          {data?.next_cleaning_days != null ? `${data.next_cleaning_days} days away` : '—'}
        </span>
      </div>

      <div style={styles.divider} />

      <div style={styles.dustRow}>
        <span style={styles.dustLabel}>Panel Dust Status</span>
        <span style={styles.dustBadge(dusty)}>
          {dusty
            ? <><Wind size={12} /> Dusty</>
            : <><CheckCircle size={12} /> Clean</>}
        </span>
      </div>
    </div>
  )
}