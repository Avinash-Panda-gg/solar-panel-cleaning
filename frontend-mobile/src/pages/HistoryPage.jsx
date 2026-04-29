import { useEffect, useState } from 'react'
import { Clock, Zap, AlertCircle, AlertTriangle, CheckCircle, RefreshCw } from 'lucide-react'
import { getSolarHistory, postForceClean } from '../services/api'
import { RowSkeleton } from '../components/SkeletonCard'

// ── Constants ────────────────────────────────────────────────
const SEVERITY_CONFIG = {
  High:   { Icon: AlertCircle,   color: 'var(--color-danger)',  bg: 'var(--color-danger-subtle)'  },
  Medium: { Icon: AlertTriangle, color: 'var(--color-warning)', bg: 'var(--color-warning-subtle)' },
  Low:    { Icon: CheckCircle,   color: 'var(--color-success)', bg: 'var(--color-success-subtle)' },
}

const MOCK_HISTORY = Array.from({ length: 6 }, (_, i) => ({
  _id: `m${i}`,
  createdAt: new Date(Date.now() - i * 3600000 * 2).toISOString(),
  efficiency: +(65 + Math.random() * 25).toFixed(1),
  dust_detected: i % 2,
  severity: ['High', 'Medium', 'Low'][i % 3],
  climate: ['Sunny', 'Cloudy', 'Windy'][i % 3],
  forceCleaningStatus: i === 1,
}))

function formatDatetime(iso) {
  if (!iso) return '—'
  return new Date(iso).toLocaleString('en-IN', {
    day: 'numeric', month: 'short',
    hour: '2-digit', minute: '2-digit', hour12: true,
  })
}

// ── Styles ───────────────────────────────────────────────────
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
    flexDirection: 'column',
    gap: '2px',
  },
  pageTitle: {
    fontFamily: 'var(--font-head)',
    fontSize: '15px',
    fontWeight: 700,
    color: 'var(--color-text)',
    letterSpacing: '-0.02em',
  },
  pageSubtitle: {
    fontSize: '11px',
    color: 'var(--color-text-muted)',
  },
  iconBtn: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '32px',
    height: '32px',
    borderRadius: '8px',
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
    gap: 'var(--sp-3)',
    padding: 'var(--sp-4)',
    paddingBottom: 'var(--nav-total)',
  },

  // Force clean card
  forceCard: {
    backgroundColor: 'var(--color-surface)',
    borderRadius: 'var(--radius-md)',
    padding: 'var(--sp-4)',
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--sp-3)',
    boxShadow: 'var(--shadow-sm)',
  },
  forceLabel: {
    fontSize: '11px',
    fontWeight: 700,
    letterSpacing: '0.07em',
    textTransform: 'uppercase',
    color: 'var(--color-text-muted)',
    fontFamily: 'var(--font-head)',
  },
  forceDesc: {
    fontSize: '12px',
    color: 'var(--color-text-dim)',
    lineHeight: 1.5,
  },
  forceBtn: (loading, success) => ({
    width: '100%',
    padding: '12px',
    borderRadius: 'var(--radius-sm)',
    fontFamily: 'var(--font-head)',
    fontSize: '13px',
    fontWeight: 700,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '7px',
    backgroundColor: success
      ? 'var(--color-success)'
      : loading
        ? 'var(--color-surface-2)'
        : 'var(--color-danger)',
    color: loading ? 'var(--color-text-muted)' : '#fff',
    border: 'none',
    cursor: loading ? 'not-allowed' : 'pointer',
    transition: 'background-color 0.2s, opacity 0.2s, transform 0.1s',
    opacity: loading ? 0.7 : 1,
  }),
  forceError: {
    fontSize: '12px',
    color: 'var(--color-danger)',
    textAlign: 'center',
  },

  // List card
  listCard: {
    backgroundColor: 'var(--color-surface)',
    borderRadius: 'var(--radius-md)',
    overflow: 'hidden',
    boxShadow: 'var(--shadow-sm)',
  },
  listHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 'var(--sp-4)',
    borderBottom: '1px solid var(--color-border)',
  },
  listLabel: {
    fontSize: '11px',
    fontWeight: 700,
    letterSpacing: '0.07em',
    textTransform: 'uppercase',
    color: 'var(--color-text-muted)',
    fontFamily: 'var(--font-head)',
  },
  listCount: {
    fontSize: '11px',
    color: 'var(--color-text-muted)',
  },

  // Row
  row: (i) => ({
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '12px var(--sp-4)',
    backgroundColor: i % 2 === 0 ? 'var(--color-surface)' : 'var(--color-surface-2)',
    gap: 'var(--sp-3)',
  }),
  rowLeft: {
    display: 'flex',
    flexDirection: 'column',
    gap: '3px',
    flex: 1,
    minWidth: 0,
  },
  rowTime: {
    fontSize: '13px',
    fontWeight: 600,
    color: 'var(--color-text)',
    fontFamily: 'var(--font-head)',
  },
  rowMeta: {
    display: 'flex',
    alignItems: 'center',
    gap: '5px',
    fontSize: '11px',
    color: 'var(--color-text-muted)',
  },
  rowRight: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-end',
    gap: '5px',
    flexShrink: 0,
  },
  effValue: {
    fontSize: '15px',
    fontWeight: 700,
    fontFamily: 'var(--font-head)',
    color: 'var(--color-text)',
    letterSpacing: '-0.02em',
  },
  dustBadge: (dusty) => ({
    fontSize: '10px',
    fontWeight: 700,
    color: dusty ? 'var(--color-warning)' : 'var(--color-success)',
    backgroundColor: dusty ? 'var(--color-warning-subtle)' : 'var(--color-success-subtle)',
    padding: '2px 7px',
    borderRadius: '99px',
  }),
  severityPill: (severity) => ({
    display: 'inline-flex',
    alignItems: 'center',
    gap: '3px',
    fontSize: '10px',
    fontWeight: 700,
    color: SEVERITY_CONFIG[severity]?.color || 'var(--color-text-muted)',
    backgroundColor: SEVERITY_CONFIG[severity]?.bg || 'var(--color-surface-2)',
    padding: '2px 7px',
    borderRadius: '99px',
  }),

  // Empty state
  empty: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 'var(--sp-2)',
    padding: 'var(--sp-10) var(--sp-4)',
    textAlign: 'center',
    color: 'var(--color-text-muted)',
    fontSize: '13px',
    lineHeight: 1.6,
  },
  emptyHint: {
    fontSize: '12px',
    color: 'var(--color-text-muted)',
  },
}

// ── Component ────────────────────────────────────────────────
export default function HistoryPage({ solarData }) {
  const { isMock } = solarData

  const [history, setHistory]         = useState([])
  const [loading, setLoading]         = useState(true)
  const [offline, setOffline]         = useState(false)
  const [fetching, setFetching]       = useState(false)

  const [forceBusy, setForceBusy]     = useState(false)
  const [forceSuccess, setForceSuccess] = useState(false)
  const [forceError, setForceError]   = useState(null)

  const loadHistory = async () => {
    setFetching(true)
    if (isMock) {
      setHistory(MOCK_HISTORY)
      setOffline(true)
      setLoading(false)
      setFetching(false)
      return
    }
    try {
      const res = await getSolarHistory(20)
      setHistory(res?.data || [])
      setOffline(false)
    } catch {
      setHistory(MOCK_HISTORY)
      setOffline(true)
    } finally {
      setLoading(false)
      setFetching(false)
    }
  }

  useEffect(() => { loadHistory() }, [isMock])

  const handleForceClean = async () => {
    if (forceBusy) return
    setForceBusy(true)
    setForceError(null)
    setForceSuccess(false)
    try {
      await postForceClean()
      setForceSuccess(true)
      setTimeout(() => setForceSuccess(false), 3000)
      loadHistory()
    } catch {
      setForceError('Failed — is backend running?')
    } finally {
      setForceBusy(false)
    }
  }

  return (
    <div style={s.page}>

      {/* ── Header ── */}
      <header style={s.header}>
        <div style={s.headerLeft}>
          <span style={s.pageTitle}>History</span>
          <span style={s.pageSubtitle}>
            {offline ? 'Mock data' : `${history.length} readings`}
          </span>
        </div>
        <button
          style={s.iconBtn}
          onClick={loadHistory}
          disabled={fetching}
          aria-label="Reload history"
        >
          <RefreshCw
            size={14}
            style={{
              transition: 'transform 0.4s ease',
              animation: fetching ? 'spin 0.6s linear infinite' : 'none',
            }}
          />
        </button>
      </header>

      {/* ── Scrollable content ── */}
      <div style={s.scroll}>
        <div style={s.inner}>

          {/* ── Force clean card ── */}
          <div style={s.forceCard}>
            <span style={s.forceLabel}>Manual Override</span>
            <p style={s.forceDesc}>
              Trigger an immediate cleaning cycle. RPi will execute on next poll.
            </p>
            <button
              className="btn-force"
              style={s.forceBtn(forceBusy, forceSuccess)}
              onClick={handleForceClean}
              disabled={forceBusy}
              aria-label="Trigger force clean"
            >
              <Zap size={14} />
              {forceBusy ? 'Sending…' : forceSuccess ? 'Clean Triggered!' : 'Force Clean Now'}
            </button>
            {forceError && <p style={s.forceError}>{forceError}</p>}
          </div>

          {/* ── History list ── */}
          <div style={s.listCard}>
            <div style={s.listHeader}>
              <span style={s.listLabel}>Reading Log</span>
              <span style={s.listCount}>
                {offline ? 'mock' : `last ${history.length}`}
              </span>
            </div>

            {loading ? (
              <div style={{ padding: 'var(--sp-3)' }}>
                <RowSkeleton count={5} />
              </div>
            ) : history.length === 0 ? (
              <div style={s.empty}>
                <Clock size={28} strokeWidth={1.5} />
                <span>No readings yet</span>
                <span style={s.emptyHint}>Send data from RPi to see history.</span>
              </div>
            ) : (
              history.map((entry, i) => {
                const cfg = SEVERITY_CONFIG[entry.severity] || SEVERITY_CONFIG.Medium
                const SevIcon = cfg.Icon
                const dusty = entry.dust_detected === 1
                return (
                  <div key={entry._id} style={s.row(i)}>
                    <div style={s.rowLeft}>
                      <span style={s.rowTime}>{formatDatetime(entry.createdAt)}</span>
                      <div style={s.rowMeta}>
                        <span>{entry.climate}</span>
                        {entry.forceCleaningStatus && (
                          <>
                            <Zap size={10} style={{ color: 'var(--color-warning)' }} />
                            <span>Force</span>
                          </>
                        )}
                      </div>
                      <span style={s.severityPill(entry.severity)}>
                        <SevIcon size={9} />
                        {entry.severity}
                      </span>
                    </div>
                    <div style={s.rowRight}>
                      <span style={s.effValue}>{entry.efficiency}%</span>
                      <span style={s.dustBadge(dusty)}>
                        {dusty ? 'Dusty' : 'Clean'}
                      </span>
                    </div>
                  </div>
                )
              })
            )}
          </div>

        </div>
      </div>
    </div>
  )
}