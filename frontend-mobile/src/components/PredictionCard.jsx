import { AlertCircle, AlertTriangle, CheckCircle, Clock, Wind } from 'lucide-react'

const SEVERITY_CONFIG = {
  High:   { Icon: AlertCircle,   bg: 'var(--color-danger-subtle)',  text: '#E53E3E' },
  Medium: { Icon: AlertTriangle, bg: 'var(--color-warning-subtle)', text: '#D97706' },
  Low:    { Icon: CheckCircle,   bg: 'var(--color-success-subtle)', text: '#38A169' },
}

function formatDatetime(iso) {
  if (!iso) return '—'
  return new Date(iso).toLocaleString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit', hour12: true,
  })
}

export default function PredictionCard({ data }) {
  const severity = data?.severity || 'Medium'
  const cfg = SEVERITY_CONFIG[severity] || SEVERITY_CONFIG.Medium
  const dusty = data?.dust_detected === 1

  return (
    <div style={{
      backgroundColor: 'var(--color-surface)',
      borderRadius: 'var(--radius-md)',
      padding: '16px',
      display: 'flex',
      flexDirection: 'column',
      gap: '16px',
      boxShadow: 'var(--shadow-sm)',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '0.07em', textTransform: 'uppercase', color: 'var(--color-text-muted)', fontFamily: 'var(--font-head)' }}>
          ML Prediction
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '11px', fontWeight: 700, color: cfg.text, backgroundColor: cfg.bg, padding: '3px 9px', borderRadius: '99px', fontFamily: 'var(--font-head)' }}>
          <cfg.Icon size={11} />{severity} Priority
        </span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
        <span style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>Next Cleaning Scheduled</span>
        <span style={{ fontFamily: 'var(--font-head)', fontSize: '18px', fontWeight: 700, color: 'var(--color-text)', letterSpacing: '-0.02em', lineHeight: 1.2 }}>
          {formatDatetime(data?.next_cleaning_datetime)}
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: cfg.text, fontWeight: 700, marginTop: '2px' }}>
          <Clock size={12} />
          {data?.next_cleaning_days != null ? `${data.next_cleaning_days} days away` : '—'}
        </span>
      </div>

      <div style={{ height: '1px', backgroundColor: 'var(--color-border)' }} />

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontSize: '13px', color: 'var(--color-text-dim)' }}>Panel Dust Status</span>
        <span style={{
          display: 'inline-flex', alignItems: 'center', gap: '4px',
          fontSize: '11px', fontWeight: 700,
          color: dusty ? 'var(--color-warning)' : 'var(--color-success)',
          backgroundColor: dusty ? 'var(--color-warning-subtle)' : 'var(--color-success-subtle)',
          padding: '3px 9px', borderRadius: '99px',
        }}>
          {dusty ? <><Wind size={11} /> Dusty</> : <><CheckCircle size={11} /> Clean</>}
        </span>
      </div>
    </div>
  )
}