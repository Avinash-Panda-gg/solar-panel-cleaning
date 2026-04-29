import { useEffect, useState } from 'react'
import { Zap, Clock } from 'lucide-react'
import { getSolarHistory, postForceClean } from '../services/api'

const SEVERITY_COLOR = {
  High:   { dot: 'var(--color-danger)',  bg: 'var(--color-danger-subtle)' },
  Medium: { dot: 'var(--color-warning)', bg: 'var(--color-warning-subtle)' },
  Low:    { dot: 'var(--color-success)', bg: 'var(--color-success-subtle)' },
}

function formatDatetime(isoString) {
  if (!isoString) return '—'
  const d = new Date(isoString)
  return d.toLocaleString('en-IN', {
    day: 'numeric', month: 'short',
    hour: '2-digit', minute: '2-digit', hour12: true,
  })
}

const MOCK_HISTORY = [
  { _id: 'm1', createdAt: new Date(Date.now() - 2 * 3600000).toISOString(), efficiency: 72.5, dust_detected: 1, severity: 'High',   climate: 'Sunny',  forceCleaningStatus: false },
  { _id: 'm2', createdAt: new Date(Date.now() - 5 * 3600000).toISOString(), efficiency: 80.1, dust_detected: 0, severity: 'Low',    climate: 'Cloudy', forceCleaningStatus: false },
]

const styles = {
  card: {
    backgroundColor: 'var(--color-surface)',
    borderRadius: 'var(--radius-md)',
    padding: '20px',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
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
  count: {
    fontSize: '12px',
    color: 'var(--color-text-muted)',
  },
  list: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
    maxHeight: '260px',
    overflowY: 'auto',
    paddingRight: '2px',
  },
  row: (i) => ({
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '10px 12px',
    backgroundColor: i % 2 === 0 ? 'var(--color-surface)' : 'var(--color-surface-2)',
    borderRadius: 'var(--radius-sm)',
    gap: '12px',
  }),
  rowLeft: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2px',
    minWidth: 0,
  },
  rowTime: {
    fontSize: '13px',
    fontWeight: 600,
    color: 'var(--color-text)',
    fontFamily: 'var(--font-head)',
  },
  rowMeta: {
    fontSize: '11px',
    color: 'var(--color-text-muted)',
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
  },
  rowRight: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-end',
    gap: '4px',
    flexShrink: 0,
  },
  effValue: {
    fontSize: '14px',
    fontWeight: 700,
    fontFamily: 'var(--font-head)',
    color: 'var(--color-text)',
  },
  severityDot: (severity) => ({
    width: '7px',
    height: '7px',
    borderRadius: '50%',
    backgroundColor: SEVERITY_COLOR[severity]?.dot || 'var(--color-text-muted)',
    flexShrink: 0,
  }),
  dustBadge: (dusty) => ({
    fontSize: '10px',
    fontWeight: 700,
    color: dusty ? 'var(--color-warning)' : 'var(--color-success)',
    backgroundColor: dusty ? 'var(--color-warning-subtle)' : 'var(--color-success-subtle)',
    padding: '2px 7px',
    borderRadius: '99px',
  }),
  empty: {
    padding: '32px 0',
    textAlign: 'center',
    color: 'var(--color-text-muted)',
    fontSize: '13px',
    lineHeight: 1.6,
  },
  divider: {
    height: '1px',
    backgroundColor: 'var(--color-border)',
  },
  forceBtn: (loading, success) => ({
    width: '100%',
    padding: '11px',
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
    transition: 'background-color 0.2s, opacity 0.2s',
    opacity: loading ? 0.7 : 1,
  }),
  errorMsg: {
    fontSize: '12px',
    color: 'var(--color-danger)',
    textAlign: 'center',
  },
}

export default function CleaningHistory({ isMock, onForceClean, refreshKey }) {
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [offline, setOffline] = useState(false)
  const [forceBtnLoading, setForceBtnLoading] = useState(false)
  const [forceSuccess, setForceSuccess] = useState(false)
  const [forceError, setForceError] = useState(null)

  const handleForceClean = async () => {
    if (forceBtnLoading) return
    setForceBtnLoading(true)
    setForceError(null)
    setForceSuccess(false)
    try {
      await postForceClean()
      setForceSuccess(true)
      setTimeout(() => setForceSuccess(false), 3000)
      if (onForceClean) onForceClean()
    } catch {
      setForceError('Failed — is backend running?')
    } finally {
      setForceBtnLoading(false)
    }
  }

  useEffect(() => {
    const load = async () => {
      if (isMock) {
        setHistory(MOCK_HISTORY)
        setOffline(true)
        setLoading(false)
        return
      }
      try {
        const res = await getSolarHistory(10)
        setHistory(res?.data || [])
        setOffline(false)
      } catch {
        setHistory(MOCK_HISTORY)
        setOffline(true)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [isMock, refreshKey])

  return (
    <div style={styles.card}>
      <div style={styles.header}>
        <span style={styles.label}>Reading History</span>
        <span style={styles.count}>
          {offline ? 'mock' : `${history.length} records`}
        </span>
      </div>

      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          {[1, 2, 3].map(i => (
            <div key={i} className="skeleton" style={{ height: '44px', borderRadius: 'var(--radius-sm)' }} />
          ))}
        </div>
      ) : history.length === 0 ? (
        <div style={styles.empty}>
          <Clock size={24} style={{ margin: '0 auto 8px', color: 'var(--color-text-muted)', display: 'block' }} />
          No readings yet.<br />Send data from RPi to see history.
        </div>
      ) : (
        <div style={styles.list}>
          {history.map((entry, i) => (
            <div key={entry._id} style={styles.row(i)}>
              <div style={styles.rowLeft}>
                <span style={styles.rowTime}>{formatDatetime(entry.createdAt)}</span>
                <span style={styles.rowMeta}>
                  {entry.climate}
                  {entry.forceCleaningStatus && (
                    <><Zap size={10} style={{ color: 'var(--color-warning)' }} /> Force Clean</>
                  )}
                </span>
              </div>
              <div style={styles.rowRight}>
                <span style={styles.effValue}>{entry.efficiency}%</span>
                <span style={styles.dustBadge(entry.dust_detected === 1)}>
                  {entry.dust_detected === 1 ? 'Dusty' : 'Clean'}
                </span>
              </div>
              <span style={styles.severityDot(entry.severity)} title={`${entry.severity} severity`} />
            </div>
          ))}
        </div>
      )}

      <div style={styles.divider} />

      <button
        className="btn-force"
        style={styles.forceBtn(forceBtnLoading, forceSuccess)}
        onClick={handleForceClean}
        disabled={forceBtnLoading}
        aria-label="Trigger force clean"
      >
        <Zap size={14} />
        {forceBtnLoading ? 'Sending…' : forceSuccess ? 'Clean Triggered!' : 'Force Clean Now'}
      </button>

      {forceError && <p style={styles.errorMsg}>{forceError}</p>}
    </div>
  )
}