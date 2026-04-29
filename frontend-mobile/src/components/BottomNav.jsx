import { LayoutDashboard, History, TrendingUp, Settings } from 'lucide-react'

const TABS = [
  { id: 'dashboard', label: 'Dashboard',   Icon: LayoutDashboard },
  { id: 'history',   label: 'History',     Icon: History         },
  { id: 'predict',   label: 'Performance', Icon: TrendingUp      },
  { id: 'settings',  label: 'Settings',    Icon: Settings        },
]

export default function BottomNav({ activeTab, onChange }) {
  return (
    <nav
      aria-label="Main navigation"
      style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        height: 'var(--nav-height)',
        paddingBottom: 'var(--safe-bottom)',
        backgroundColor: 'var(--color-surface)',
        borderTop: '1px solid var(--color-border-mid)',
        display: 'flex',
        alignItems: 'stretch',
        zIndex: 100,
        boxShadow: '0 -2px 12px rgba(0,0,0,0.06)',
      }}
    >
      {TABS.map(({ id, label, Icon }) => {
        const isActive = activeTab === id
        return (
          <button
            key={id}
            onClick={() => onChange(id)}
            aria-label={label}
            aria-current={isActive ? 'page' : undefined}
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '4px',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              padding: '8px 4px',
              position: 'relative',
              transition: 'background-color 0.15s',
              WebkitTapHighlightColor: 'transparent',
              outline: 'none',
            }}
          >
            {/* Active indicator bar at top */}
            <span style={{
              position: 'absolute',
              top: 0,
              left: '50%',
              transform: 'translateX(-50%)',
              width: isActive ? '24px' : '0px',
              height: '2px',
              borderRadius: '0 0 2px 2px',
              backgroundColor: 'var(--color-accent)',
              transition: 'width 0.2s ease',
            }} />

            <Icon
              size={20}
              strokeWidth={isActive ? 2.5 : 1.8}
              style={{
                color: isActive ? 'var(--color-accent)' : 'var(--color-text-muted)',
                transition: 'color 0.15s',
              }}
            />
            <span style={{
              fontSize: '10px',
              fontWeight: isActive ? 700 : 400,
              fontFamily: 'var(--font-head)',
              letterSpacing: '0.02em',
              color: isActive ? 'var(--color-accent)' : 'var(--color-text-muted)',
              transition: 'color 0.15s, font-weight 0.15s',
            }}>
              {label}
            </span>
          </button>
        )
      })}
    </nav>
  )
}