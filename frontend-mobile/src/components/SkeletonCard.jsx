// ── Reusable skeleton loaders ────────────────────────────────

// Full card skeleton with configurable height
export function CardSkeleton({ height = 120 }) {
  return (
    <div style={{
      backgroundColor: 'var(--color-surface)',
      borderRadius: 'var(--radius-md)',
      boxShadow: 'var(--shadow-sm)',
      overflow: 'hidden',
    }}>
      <div className="skeleton" style={{ height }} />
    </div>
  )
}

// Metric card skeleton — label line + value line
export function MetricSkeleton() {
  return (
    <div style={{
      backgroundColor: 'var(--color-surface)',
      borderRadius: 'var(--radius-md)',
      padding: 'var(--sp-5)',
      display: 'flex',
      flexDirection: 'column',
      gap: 'var(--sp-3)',
      boxShadow: 'var(--shadow-sm)',
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div className="skeleton" style={{ height: '10px', width: '45%', borderRadius: '4px' }} />
        <div className="skeleton" style={{ height: '28px', width: '28px', borderRadius: '7px' }} />
      </div>
      <div className="skeleton" style={{ height: '28px', width: '60%', borderRadius: '6px' }} />
    </div>
  )
}

// Row skeleton — for history list items
export function RowSkeleton({ count = 4 }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-2)' }}>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '12px var(--sp-4)',
          backgroundColor: 'var(--color-surface)',
          borderRadius: 'var(--radius-sm)',
          gap: 'var(--sp-3)',
        }}>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <div className="skeleton" style={{ height: '12px', width: '55%', borderRadius: '4px' }} />
            <div className="skeleton" style={{ height: '10px', width: '35%', borderRadius: '4px' }} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', alignItems: 'flex-end' }}>
            <div className="skeleton" style={{ height: '12px', width: '40px', borderRadius: '4px' }} />
            <div className="skeleton" style={{ height: '18px', width: '48px', borderRadius: '99px' }} />
          </div>
        </div>
      ))}
    </div>
  )
}

// Chart skeleton — header + chart area
export function ChartSkeleton() {
  return (
    <div style={{
      backgroundColor: 'var(--color-surface)',
      borderRadius: 'var(--radius-md)',
      padding: 'var(--sp-5)',
      display: 'flex',
      flexDirection: 'column',
      gap: 'var(--sp-4)',
      boxShadow: 'var(--shadow-sm)',
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div className="skeleton" style={{ height: '11px', width: '50%', borderRadius: '4px' }} />
        <div className="skeleton" style={{ height: '11px', width: '20%', borderRadius: '4px' }} />
      </div>
      <div className="skeleton" style={{ height: '200px', borderRadius: 'var(--radius-sm)' }} />
    </div>
  )
}