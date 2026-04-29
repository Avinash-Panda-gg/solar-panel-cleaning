import { useState } from 'react'
import { useSolarData } from '../hooks/useSolarData'
import { Zap, Activity, Sun, Battery, BarChart2, Gauge, RefreshCw } from 'lucide-react'
import MetricCard from '../components/MetricCard'
import PredictionCard from '../components/PredictionCard'
import PerformanceChart from '../components/PerformanceChart'
import HourlyStatusCard from '../components/HourlyStatusCard'
import CleaningHistory from '../components/CleaningHistory'

// ── Skeleton for metric cards ────────────────────────────────
function MetricSkeleton() {
  return (
    <div style={{
      backgroundColor: 'var(--color-surface)',
      borderRadius: 'var(--radius-md)',
      padding: '20px',
      display: 'flex',
      flexDirection: 'column',
      gap: '12px',
      boxShadow: 'var(--shadow-sm)',
    }}>
      <div className="skeleton" style={{ height: '11px', width: '60%' }} />
      <div className="skeleton" style={{ height: '32px', width: '80%' }} />
    </div>
  )
}

function CardSkeleton({ height = 200 }) {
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

const styles = {
  page: {
    minHeight: '100dvh',
    backgroundColor: 'var(--color-bg)',
    color: 'var(--color-text)',
    fontFamily: 'var(--font-body)',
    display: 'flex',
    flexDirection: 'column',
  },

  // ── Header ──
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '0 32px',
    height: '60px',
    backgroundColor: 'var(--color-surface)',
    boxShadow: 'var(--shadow-sm)',
    flexShrink: 0,
    position: 'sticky',
    top: 0,
    zIndex: 10,
  },
  headerLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  logoIcon: {
    width: '32px',
    height: '32px',
    borderRadius: '8px',
    backgroundColor: 'var(--color-accent)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#fff',
    flexShrink: 0,
  },
  title: {
    fontFamily: 'var(--font-head)',
    fontSize: '15px',
    fontWeight: 700,
    color: 'var(--color-text)',
    letterSpacing: '-0.01em',
  },
  mockBadge: {
    fontSize: '10px',
    fontWeight: 700,
    letterSpacing: '0.06em',
    color: '#fff',
    backgroundColor: 'var(--color-warning)',
    padding: '2px 8px',
    borderRadius: '99px',
  },
  headerRight: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
  },
  statusPill: (live) => ({
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: '12px',
    fontWeight: 600,
    color: live ? 'var(--color-success)' : 'var(--color-text-muted)',
    backgroundColor: live ? 'var(--color-success-subtle)' : 'var(--color-surface-2)',
    padding: '4px 12px',
    borderRadius: '99px',
  }),
  dot: (live) => ({
    width: '6px',
    height: '6px',
    borderRadius: '50%',
    backgroundColor: live ? 'var(--color-success)' : 'var(--color-text-muted)',
    flexShrink: 0,
  }),
  updatedText: {
    fontSize: '12px',
    color: 'var(--color-text-muted)',
  },
  refreshBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: '13px',
    fontWeight: 600,
    padding: '6px 14px',
    borderRadius: '8px',
    backgroundColor: 'var(--color-surface-2)',
    color: 'var(--color-text-dim)',
    border: '1px solid var(--color-border-mid)',
    cursor: 'pointer',
    transition: 'background-color 0.15s, transform 0.1s, border-color 0.15s',
    fontFamily: 'var(--font-head)',
  },

  // ── Main ──
  main: {
    flex: 1,
    padding: '32px',
    display: 'flex',
    flexDirection: 'column',
    gap: '24px',
    maxWidth: '1440px',
    width: '100%',
    margin: '0 auto',
    boxSizing: 'border-box',
  },
  metricsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(6, 1fr)',
    gap: '16px',
  },
  midRow: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr 1fr',
    gap: '16px',
    alignItems: 'start',
  },
}

export default function Dashboard() {
  const { data, loading, isMock, lastUpdated, refetch } = useSolarData()
  const [refreshing, setRefreshing] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)

  const handleRefresh = async () => {
    if (refreshing) return
    setRefreshing(true)
    await refetch()
    setRefreshKey(k => k + 1)
    setTimeout(() => setRefreshing(false), 600)
  }
  const isLive = !isMock

  return (
    <div style={styles.page}>

      {/* ── Header ── */}
      <header style={styles.header}>
        <div style={styles.headerLeft}>
          <div style={styles.logoIcon}>
            <Sun size={17} />
          </div>
          <span style={styles.title}>Solar Panel Cleaning System</span>
          {isMock && <span style={styles.mockBadge}>MOCK</span>}
        </div>

        <div style={styles.headerRight}>
          {lastUpdated && (
            <span style={styles.updatedText}>
              {lastUpdated.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true })}
            </span>
          )}
          <div style={styles.statusPill(isLive)}>
            <span style={styles.dot(isLive)} />
            {isLive ? 'Live' : 'Offline'}
          </div>
          <button
            className={`btn-refresh${refreshing ? ' spinning' : ''}`}
            onClick={handleRefresh}
            disabled={refreshing}
            aria-label="Refresh dashboard"
          >
            <RefreshCw size={13} className="refresh-icon" />
            {refreshing ? 'Refreshing…' : 'Refresh'}
          </button>
        </div>
      </header>

      {/* ── Main ── */}
      <main style={styles.main}>
        {loading ? (
          <>
            <div style={styles.metricsGrid}>
              {[1,2,3,4,5,6].map(i => <MetricSkeleton key={i} />)}
            </div>
            <div style={styles.midRow}>
              <CardSkeleton height={240} />
              <CardSkeleton height={240} />
              <CardSkeleton height={240} />
            </div>
            <CardSkeleton height={260} />
          </>
        ) : (
          <>
            {/* Row 1 — Metric cards */}
            <div style={styles.metricsGrid}>
              <MetricCard label="Voltage"      value={data?.voltage}     unit="V"   icon={Zap}      />
              <MetricCard label="Current"      value={data?.current}     unit="A"   icon={Activity}  />
              <MetricCard label="Power"        value={data?.power}       unit="W"   icon={Sun}       />
              <MetricCard label="Energy Today" value={data?.energyToday} unit="Wh"  icon={Battery}   />
              <MetricCard label="Avg Power"    value={data?.avgPower}    unit="kW"  icon={BarChart2} />
              <MetricCard label="Avg Voltage"  value={data?.avgVoltage}  unit="V"   icon={Gauge}     />
            </div>

            {/* Row 2 — Environment + Prediction + History */}
            <div style={styles.midRow}>
              <HourlyStatusCard data={data} />
              <PredictionCard   data={data} />
              <CleaningHistory isMock={isMock} onForceClean={() => { refetch(); setRefreshKey(k => k + 1) }} refreshKey={refreshKey} />
            </div>

            {/* Row 3 — Chart */}
            <PerformanceChart />
          </>
        )}
      </main>
    </div>
  )
}