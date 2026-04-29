import { useState } from 'react'
import { Zap, Activity, Sun, Battery, BarChart2, Gauge, RefreshCw } from 'lucide-react'
import MetricCard      from '../components/MetricCard'
import EnvironmentCard from '../components/EnvironmentCard'
import PredictionCard  from '../components/PredictionCard'
import { MetricSkeleton, CardSkeleton } from '../components/SkeletonCard'

const s = {
  page: {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    backgroundColor: 'var(--color-bg)',
    color: 'var(--color-text)',
    fontFamily: 'var(--font-body)',
  },

  header: {
    position: 'sticky',
    top: 0,
    zIndex: 20,
    backgroundColor: 'var(--color-surface)',
    borderBottom: '1px solid var(--color-border)',
    padding: '0 var(--sp-4)',
    height: '56px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexShrink: 0,
  },
  headerLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--sp-2)',
  },
  logoIcon: {
    width: '30px',
    height: '30px',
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
    fontSize: '14px',
    fontWeight: 700,
    color: 'var(--color-text)',
    letterSpacing: '-0.01em',
  },
  mockBadge: {
    fontSize: '9px',
    fontWeight: 700,
    letterSpacing: '0.06em',
    color: '#fff',
    backgroundColor: 'var(--color-warning)',
    padding: '2px 6px',
    borderRadius: '99px',
  },
  headerRight: {
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--sp-2)',
  },
  statusPill: (live) => ({
    display: 'flex',
    alignItems: 'center',
    gap: '5px',
    fontSize: '11px',
    fontWeight: 600,
    color: live ? 'var(--color-success)' : 'var(--color-text-muted)',
    backgroundColor: live ? 'var(--color-success-subtle)' : 'var(--color-surface-2)',
    padding: '3px 10px',
    borderRadius: '99px',
  }),
  dot: (live) => ({
    width: '5px',
    height: '5px',
    borderRadius: '50%',
    backgroundColor: live ? 'var(--color-success)' : 'var(--color-text-muted)',
    flexShrink: 0,
  }),
  iconBtn: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '44px',
    height: '44px',
    borderRadius: '10px',
    backgroundColor: 'var(--color-surface-2)',
    border: '1px solid var(--color-border-mid)',
    color: 'var(--color-text-dim)',
    cursor: 'pointer',
    transition: 'background-color 0.15s, transform 0.1s',
    flexShrink: 0,
  },

  scroll: {
    flex: 1,
    overflowY: 'auto',
    WebkitOverflowScrolling: 'touch',
    overscrollBehaviorY: 'contain',
  },

  inner: {
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--sp-4)',
    padding: 'var(--sp-4) 0',
    paddingBottom: 'var(--nav-total)',
  },

  sectionLabel: {
    fontSize: '11px',
    fontWeight: 700,
    letterSpacing: '0.07em',
    textTransform: 'uppercase',
    color: 'var(--color-text-muted)',
    fontFamily: 'var(--font-head)',
    padding: '0 var(--sp-4)',
  },

  metricsStrip: {
    display: 'flex',
    gap: '10px',
    overflowX: 'auto',
    padding: '2px var(--sp-4) 4px',
    scrollbarWidth: 'none',
    msOverflowStyle: 'none',
    WebkitOverflowScrolling: 'touch',
  },

  metricItem: {
    minWidth: '130px',
    flexShrink: 0,
  },

  cardPair: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
    padding: '0 var(--sp-4)',
  },

  fullCard: {
    padding: '0 var(--sp-4)',
  },

  updatedRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '4px',
    fontSize: '11px',
    color: 'var(--color-text-muted)',
    paddingBottom: 'var(--sp-2)',
  },
}

export default function DashboardPage({ solarData }) {
  const { data, loading, isMock, lastUpdated, refetch } = solarData
  const [refreshing, setRefreshing] = useState(false)

  const handleRefresh = async () => {
    if (refreshing) return
    setRefreshing(true)
    await refetch()
    setTimeout(() => setRefreshing(false), 600)
  }

  const isLive = !isMock

  return (
    <div style={s.page}>

      {/* ── Header ── */}
      <header style={s.header}>
        <div style={s.headerLeft}>
          <div style={s.logoIcon}><Sun size={15} /></div>
          <span style={s.title}>SolarClean</span>
          {isMock && <span style={s.mockBadge}>MOCK</span>}
        </div>

        <div style={s.headerRight}>
          <div style={s.statusPill(isLive)}>
            <span style={s.dot(isLive)} />
            {isLive ? 'Live' : 'Offline'}
          </div>
          <button
            style={s.iconBtn}
            onClick={handleRefresh}
            disabled={refreshing}
            aria-label="Refresh dashboard"
          >
            <RefreshCw
              size={16}
              style={{
                transition: 'transform 0.4s ease',
                animation: refreshing ? 'spin 0.6s linear infinite' : 'none',
              }}
            />
          </button>
        </div>
      </header>

      {/* ── Scrollable content ── */}
      <div style={s.scroll}>
        <div style={s.inner}>

          {loading ? (
            <>
              <div style={s.metricsStrip}>
                {[1,2,3,4,5,6].map(i => (
                  <div key={i} style={s.metricItem}><MetricSkeleton /></div>
                ))}
              </div>
              <div style={{ padding: '0 var(--sp-4)', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <CardSkeleton height={180} />
                <CardSkeleton height={200} />
              </div>
            </>
          ) : (
            <>
              {/* ── Live metrics strip ── */}
              <span style={s.sectionLabel}>Live Readings</span>
              <div style={s.metricsStrip}>
                {[
                  { label: 'Voltage',      value: data?.voltage,     unit: 'V',  icon: Zap      },
                  { label: 'Current',      value: data?.current,     unit: 'A',  icon: Activity  },
                  { label: 'Power',        value: data?.power,       unit: 'W',  icon: Sun       },
                  { label: 'Energy Today', value: data?.energyToday, unit: 'Wh', icon: Battery   },
                  { label: 'Avg Power',    value: data?.avgPower,    unit: 'kW', icon: BarChart2  },
                  { label: 'Avg Voltage',  value: data?.avgVoltage,  unit: 'V',  icon: Gauge     },
                ].map(m => (
                  <div key={m.label} style={s.metricItem}>
                    <MetricCard label={m.label} value={m.value} unit={m.unit} icon={m.icon} />
                  </div>
                ))}
              </div>

              {/* ── Environment + Prediction ── */}
              <span style={s.sectionLabel}>Status</span>
              <div style={s.cardPair}>
                <EnvironmentCard data={data} />
                <PredictionCard  data={data} />
              </div>

              {/* ── Last updated ── */}
              {lastUpdated && (
                <div style={s.updatedRow}>
                  <Sun size={11} />
                  Updated {lastUpdated.toLocaleTimeString('en-IN', {
                    hour: '2-digit', minute: '2-digit', hour12: true,
                  })}
                </div>
              )}
            </>
          )}

        </div>
      </div>
    </div>
  )
}