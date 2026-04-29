import { useState } from 'react'
import { Settings, Server, Wifi, WifiOff, Clock, Info, CheckCircle, Download, Share } from 'lucide-react'

const BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8001'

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
    gap: 'var(--sp-3)',
    flexShrink: 0,
  },
  headerIcon: {
    width: '30px',
    height: '30px',
    borderRadius: '8px',
    backgroundColor: 'var(--color-surface-2)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: 'var(--color-text-dim)',
    flexShrink: 0,
  },
  pageTitle: {
    fontFamily: 'var(--font-head)',
    fontSize: '15px',
    fontWeight: 700,
    color: 'var(--color-text)',
    letterSpacing: '-0.02em',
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
    padding: 'var(--sp-4)',
    paddingBottom: 'var(--nav-total)',
  },

  // Section header above a group
  groupLabel: {
    fontSize: '11px',
    fontWeight: 700,
    letterSpacing: '0.07em',
    textTransform: 'uppercase',
    color: 'var(--color-text-muted)',
    fontFamily: 'var(--font-head)',
    paddingLeft: 'var(--sp-1)',
  },

  // Card wrapper
  card: {
    backgroundColor: 'var(--color-surface)',
    borderRadius: 'var(--radius-md)',
    boxShadow: 'var(--shadow-sm)',
    overflow: 'hidden',
  },

  // Row inside card
  row: {
    display: 'flex',
    alignItems: 'center',
    padding: '14px var(--sp-4)',
    gap: 'var(--sp-3)',
    borderBottom: '1px solid var(--color-border)',
  },
  rowLast: {
    display: 'flex',
    alignItems: 'center',
    padding: '14px var(--sp-4)',
    gap: 'var(--sp-3)',
  },
  rowIcon: (accent) => ({
    width: '32px',
    height: '32px',
    borderRadius: '8px',
    backgroundColor: accent ? 'var(--color-accent-subtle)' : 'var(--color-surface-2)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: accent ? 'var(--color-accent)' : 'var(--color-text-dim)',
    flexShrink: 0,
  }),
  rowBody: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: '2px',
    minWidth: 0,
  },
  rowLabel: {
    fontSize: '13px',
    fontWeight: 600,
    color: 'var(--color-text)',
    fontFamily: 'var(--font-head)',
  },
  rowValue: {
    fontSize: '12px',
    color: 'var(--color-text-muted)',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  rowRight: {
    flexShrink: 0,
    color: 'var(--color-text-muted)',
  },

  // Status badge
  badge: (color, bg) => ({
    fontSize: '10px',
    fontWeight: 700,
    letterSpacing: '0.04em',
    color,
    backgroundColor: bg,
    padding: '2px 8px',
    borderRadius: '99px',
  }),

  // About card bottom
  aboutCard: {
    backgroundColor: 'var(--color-surface)',
    borderRadius: 'var(--radius-md)',
    padding: 'var(--sp-4)',
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--sp-3)',
    boxShadow: 'var(--shadow-sm)',
    alignItems: 'center',
    textAlign: 'center',
  },
  aboutLogo: {
    width: '48px',
    height: '48px',
    borderRadius: '12px',
    backgroundColor: 'var(--color-accent)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#fff',
  },
  aboutName: {
    fontFamily: 'var(--font-head)',
    fontSize: '16px',
    fontWeight: 700,
    color: 'var(--color-text)',
    letterSpacing: '-0.02em',
  },
  aboutDesc: {
    fontSize: '12px',
    color: 'var(--color-text-muted)',
    lineHeight: 1.6,
    maxWidth: '240px',
  },
  aboutVersion: {
    fontSize: '11px',
    color: 'var(--color-text-muted)',
    fontFamily: 'var(--font-head)',
  },

  // Install button
  installBtn: {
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
    backgroundColor: 'var(--color-accent)',
    color: '#fff',
    border: 'none',
    cursor: 'pointer',
    transition: 'opacity 0.15s',
  },

  // iOS install tip card
  iosTip: {
    backgroundColor: 'var(--color-surface)',
    borderRadius: 'var(--radius-md)',
    padding: 'var(--sp-4)',
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
    boxShadow: 'var(--shadow-sm)',
  },

  // Connection test button
  testBtn: (loading) => ({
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
    backgroundColor: loading ? 'var(--color-surface-2)' : 'var(--color-accent-subtle)',
    color: loading ? 'var(--color-text-muted)' : 'var(--color-accent)',
    border: '1px solid var(--color-border-mid)',
    cursor: loading ? 'not-allowed' : 'pointer',
    transition: 'background-color 0.2s, opacity 0.15s',
    opacity: loading ? 0.7 : 1,
  }),
}

export default function SettingsPage({ solarData, installPrompt, installed, onInstalled }) {
  const { data, isMock, lastUpdated } = solarData

  const [testing, setTesting]       = useState(false)
  const [testResult, setTestResult] = useState(null)
  const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) && !window.navigator.standalone

  const handleInstall = async () => {
    if (!installPrompt) return
    await installPrompt.prompt()
    const { outcome } = await installPrompt.userChoice
    if (outcome === 'accepted') onInstalled()
  }

  const handleTestConnection = async () => {
    if (testing) return
    setTesting(true)
    setTestResult(null)
    try {
      const res = await fetch(`${BASE_URL}/api/solar-data`)
      setTestResult(res.ok ? 'ok' : 'fail')
    } catch {
      setTestResult('fail')
    } finally {
      setTesting(false)
    }
  }

  const isLive = !isMock

  return (
    <div style={s.page}>

      {/* ── Header ── */}
      <header style={s.header}>
        <div style={s.headerIcon}><Settings size={15} /></div>
        <span style={s.pageTitle}>Settings</span>
      </header>

      {/* ── Scrollable content ── */}
      <div style={s.scroll}>
        <div style={s.inner}>

          {/* ── Connection ── */}
          <span style={s.groupLabel}>Connection</span>
          <div style={s.card}>
            <div style={s.row}>
              <div style={s.rowIcon(isLive)}>
                {isLive ? <Wifi size={15} /> : <WifiOff size={15} />}
              </div>
              <div style={s.rowBody}>
                <span style={s.rowLabel}>Status</span>
                <span style={s.rowValue}>
                  {isLive ? 'Connected to backend' : 'Using mock data'}
                </span>
              </div>
              <span style={s.badge(
                isLive ? 'var(--color-success)' : 'var(--color-warning)',
                isLive ? 'var(--color-success-subtle)' : 'var(--color-warning-subtle)',
              )}>
                {isLive ? 'LIVE' : 'MOCK'}
              </span>
            </div>

            <div style={s.row}>
              <div style={s.rowIcon(false)}>
                <Server size={15} />
              </div>
              <div style={s.rowBody}>
                <span style={s.rowLabel}>Backend URL</span>
                <span style={s.rowValue}>{BASE_URL}</span>
              </div>
            </div>

            <div style={s.rowLast}>
              <div style={s.rowIcon(false)}>
                <Clock size={15} />
              </div>
              <div style={s.rowBody}>
                <span style={s.rowLabel}>Last Updated</span>
                <span style={s.rowValue}>
                  {lastUpdated
                    ? lastUpdated.toLocaleString('en-IN', {
                        day: 'numeric', month: 'short',
                        hour: '2-digit', minute: '2-digit', hour12: true,
                      })
                    : '—'}
                </span>
              </div>
            </div>
          </div>

          {/* ── Test connection button ── */}
          <button
            style={s.testBtn(testing)}
            onClick={handleTestConnection}
            disabled={testing}
            aria-label="Test backend connection"
          >
            {testing ? (
              <><Server size={14} /> Testing…</>
            ) : testResult === 'ok' ? (
              <><CheckCircle size={14} style={{ color: 'var(--color-success)' }} />
                <span style={{ color: 'var(--color-success)' }}>Connected</span></>
            ) : testResult === 'fail' ? (
              <><WifiOff size={14} style={{ color: 'var(--color-danger)' }} />
                <span style={{ color: 'var(--color-danger)' }}>Unreachable</span></>
            ) : (
              <><Wifi size={14} /> Test Connection</>
            )}
          </button>

          {/* ── Data ── */}
          <span style={s.groupLabel}>Live Data</span>
          <div style={s.card}>
            {[
              { label: 'Poll Interval',  value: 'Every 2 minutes'                                },
              { label: 'Data Source',    value: isMock ? 'Mock fallback' : 'MongoDB via FastAPI'  },
              { label: 'History Limit',  value: '20 records'                                      },
            ].map(({ label, value }, i, arr) => (
              <div key={label} style={i < arr.length - 1 ? s.row : s.rowLast}>
                <div style={s.rowBody}>
                  <span style={s.rowLabel}>{label}</span>
                  <span style={s.rowValue}>{value}</span>
                </div>
              </div>
            ))}
          </div>

          {/* ── Install App ── */}
          {!installed && (installPrompt || isIOS) && (
            <>
              <span style={s.groupLabel}>Install App</span>
              {installPrompt && (
                <button
                  style={s.installBtn}
                  onClick={handleInstall}
                  aria-label="Install SolarClean app"
                >
                  <Download size={14} /> Add to Home Screen
                </button>
              )}
              {isIOS && (
                <div style={s.iosTip}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', fontWeight: 700, color: 'var(--color-text)', fontFamily: 'var(--font-head)' }}>
                    <Share size={14} style={{ color: 'var(--color-accent)' }} /> Install on iOS
                  </span>
                  <span style={{ fontSize: '12px', color: 'var(--color-text-muted)', lineHeight: 1.6 }}>
                    Tap the Share button in Safari, then choose <strong>Add to Home Screen</strong>.
                  </span>
                </div>
              )}
            </>
          )}

          {/* ── About ── */}
          <span style={s.groupLabel}>About</span>
          <div style={s.aboutCard}>
            <div style={s.aboutLogo}>
              <Info size={22} />
            </div>
            <span style={s.aboutName}>SolarClean</span>
            <p style={s.aboutDesc}>
              Automated solar panel cleaning system. Monitors dust, AQI, and efficiency to schedule
              and trigger cleaning cycles via Raspberry Pi.
            </p>
            <span style={s.aboutVersion}>v1.0.0 · React 19 + FastAPI</span>
          </div>

        </div>
      </div>
    </div>
  )
}