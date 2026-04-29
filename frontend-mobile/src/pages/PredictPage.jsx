import { TrendingUp } from 'lucide-react'
import PerformanceChart from '../components/PerformanceChart'

const s = {
  page: {
    display: 'flex', flexDirection: 'column', height: '100%',
    backgroundColor: 'var(--color-bg)', color: 'var(--color-text)',
    fontFamily: 'var(--font-body)',
  },
  header: {
    position: 'sticky', top: 0, zIndex: 20,
    backgroundColor: 'var(--color-surface)',
    borderBottom: '1px solid var(--color-border)',
    padding: '0 var(--sp-4)', height: '56px',
    display: 'flex', alignItems: 'center', gap: 'var(--sp-3)', flexShrink: 0,
  },
  headerIcon: {
    width: '30px', height: '30px', borderRadius: '8px',
    backgroundColor: 'var(--color-accent-subtle)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    color: 'var(--color-accent)', flexShrink: 0,
  },
  pageTitle: {
    fontFamily: 'var(--font-head)', fontSize: '15px', fontWeight: 700,
    color: 'var(--color-text)', letterSpacing: '-0.02em',
  },
  scroll: {
    flex: 1, overflowY: 'auto',
    WebkitOverflowScrolling: 'touch', overscrollBehaviorY: 'contain',
  },
  inner: {
    display: 'flex', flexDirection: 'column', gap: 'var(--sp-4)',
    padding: 'var(--sp-4)', paddingBottom: 'var(--nav-total)',
  },
}

export default function PredictPage({ solarData }) {
  const { isMock } = solarData

  return (
    <div style={s.page}>
      <header style={s.header}>
        <div style={s.headerIcon}><TrendingUp size={15} /></div>
        <span style={s.pageTitle}>Performance</span>
      </header>

      <div style={s.scroll}>
        <div style={s.inner}>
          <PerformanceChart />
        </div>
      </div>
    </div>
  )
}