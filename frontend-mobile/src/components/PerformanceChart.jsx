import { useEffect, useState, useMemo } from 'react'
import {
  AreaChart, Area, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts'
import { TrendingUp, TrendingDown, Minus, AlertCircle, Zap } from 'lucide-react'
import { getSolarHistory } from '../services/api'
import { ChartSkeleton } from './SkeletonCard'

// ─── Token (add --color-power: #f59e0b to your CSS vars) ───────────────────
const POWER_COLOR = 'var(--color-power, #f59e0b)'

// ─── Config ────────────────────────────────────────────────────────────────
const RANGES = [
  { label: '1D',  hours: 24,      ariaLabel: 'Last 1 day'   },
  { label: '1W',  hours: 24 * 7,  ariaLabel: 'Last 1 week'  },
  { label: '1M',  hours: 24 * 30, ariaLabel: 'Last 1 month' },
  { label: 'ALL', hours: null,    ariaLabel: 'All time'      },
]

// ─── Helpers ───────────────────────────────────────────────────────────────
function getTime(iso) {
  if (!iso) return ''
  return new Date(iso).toLocaleTimeString('en-IN', {
    hour: '2-digit', minute: '2-digit', hour12: false,
  })
}

/** Absolute delta: last − first. Safe for near-zero starts (avoids 36000% nonsense). */
function getAbsDelta(history, key) {
  if (history.length < 2) return null
  const first = history[0][key]
  const last  = history[history.length - 1][key]
  if (first == null || last == null) return null
  return parseFloat((last - first).toFixed(1))
}

// ─── Range button ──────────────────────────────────────────────────────────
function RangeButton({ label, ariaLabel, active, onClick }) {
  const [focused, setFocused] = useState(false)
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      aria-label={ariaLabel}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={{
        flex: 1,
        padding: '4px 0',
        borderRadius: '6px',
        fontSize: '11px', fontWeight: 700,
        fontFamily: 'var(--font-head)',
        border: 'none', cursor: 'pointer',
        transition: 'background-color 0.15s, color 0.15s, box-shadow 0.15s',
        backgroundColor: active ? 'var(--color-accent)' : 'transparent',
        color:           active ? '#fff'                : 'var(--color-text-muted)',
        outline: 'none',
        boxShadow: focused ? '0 0 0 2px var(--color-accent)' : 'none',
      }}
    >
      {label}
    </button>
  )
}

// ─── Single metric chart panel ─────────────────────────────────────────────
/**
 * Self-contained panel: stat summary row + area chart for one metric.
 * Both panels are fed the same `history` array so they always show
 * the same readings — all points in the selected range.
 */
function MetricPanel({ history, dataKey, label, unit, color, gradientId, domain, ticks }) {
  const lastVal   = history[history.length - 1]?.[dataKey]
  const delta     = getAbsDelta(history, dataKey)
  const positive  = delta > 0
  const neutral   = delta === 0 || delta == null
  const DeltaIcon = positive ? TrendingUp : !neutral ? TrendingDown : Minus
  const deltaColor = positive
    ? 'var(--color-success)'
    : !neutral ? 'var(--color-danger)'
    : 'var(--color-text-muted)'

  const CustomTooltip = ({ active, payload, label: ttLabel }) => {
    if (!active || !payload?.length) return null
    const p = payload[0]
    return (
      <div style={{
        backgroundColor: 'var(--color-surface)',
        border: '1px solid var(--color-border-mid)',
        borderRadius: '8px', padding: '8px 12px',
        boxShadow: 'var(--shadow-sm)', pointerEvents: 'none',
      }}>
        <p style={{ color: 'var(--color-text-muted)', marginBottom: '4px', fontSize: '10px', fontFamily: 'var(--font-head)' }}>
          {ttLabel}
        </p>
        <p style={{ color, fontWeight: 700, fontSize: '13px', fontFamily: 'var(--font-head)' }}>
          {p.value != null ? `${p.value}${unit}` : '— no data'}
        </p>
      </div>
    )
  }

  return (
    <div style={{
      backgroundColor: 'var(--color-surface-2)',
      borderRadius: 'var(--radius-sm, 10px)',
      padding: '12px 12px 8px',
      display: 'flex', flexDirection: 'column', gap: '8px',
    }}>
      {/* ── Stat row ── */}
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
        {/* Left: label + value */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
          <span style={{
            fontSize: '10px', fontWeight: 700,
            letterSpacing: '0.06em', textTransform: 'uppercase',
            color: 'var(--color-text-muted)', fontFamily: 'var(--font-head)',
          }}>
            {label}
          </span>
          {/* Big number — §3: treat as visual element */}
          <span style={{
            fontSize: '26px', fontWeight: 700, lineHeight: 1,
            letterSpacing: '-0.03em',
            color: lastVal != null ? 'var(--color-text)' : 'var(--color-text-muted)',
            fontFamily: 'var(--font-head)',
          }}>
            {lastVal != null
              ? <>{lastVal}<span style={{ fontSize: '14px', fontWeight: 600, color, marginLeft: '1px' }}>{unit}</span></>
              : '—'}
          </span>
        </div>

        {/* Right: delta */}
        {delta != null && (
          <span style={{
            display: 'flex', alignItems: 'center', gap: '3px',
            fontSize: '11px', fontWeight: 600, color: deltaColor,
            paddingBottom: '3px',
          }}>
            <DeltaIcon size={11} strokeWidth={2.5} aria-hidden="true" />
            {positive ? '+' : ''}{delta}{unit}
          </span>
        )}
      </div>

      {/* ── Chart ── */}
      {history.length < 2 ? (
        <div style={{
          height: '100px',
          display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center', gap: '6px',
          color: 'var(--color-text-muted)', fontSize: '12px',
        }}>
          <TrendingUp size={20} strokeWidth={1.5} aria-hidden="true" />
          <span>No data — try a wider range</span>
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={140}>
          <AreaChart data={history} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%"   stopColor={color} stopOpacity={0.18} />
                <stop offset="100%" stopColor={color} stopOpacity={0}    />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="var(--color-border)" strokeDasharray="4 4" vertical={false} />
            <XAxis
              dataKey="time"
              tick={{ fill: 'var(--color-text-muted)', fontSize: 10, fontFamily: 'var(--font-head)' }}
              tickLine={false} axisLine={false}
              interval="preserveStartEnd"
            />
            {/*
              width={48} — on 8pt grid, fits "100%" comfortably.
              No negative margins, no clipping.
            */}
            <YAxis
              domain={domain}
              ticks={ticks}
              tick={{ fill: 'var(--color-text-muted)', fontSize: 10, fontFamily: 'var(--font-head)' }}
              tickLine={false} axisLine={false}
              unit={unit}
              width={48}
              tickCount={4}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="natural"
              dataKey={dataKey}
              stroke={color}
              strokeWidth={2}
              fill={`url(#${gradientId})`}
              dot={false}
              activeDot={{ r: 4, fill: color, strokeWidth: 0 }}
              connectNulls={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}

// ─── Main ──────────────────────────────────────────────────────────────────
export default function PerformanceChart() {
  const [allHistory, setAllHistory] = useState([])
  const [loading, setLoading]       = useState(true)
  const [error, setError]           = useState(false)
  const [range, setRange]           = useState('ALL')

  useEffect(() => {
    const load = async () => {
      try {
        const res = await getSolarHistory(200)
        const raw = res?.data || []
        const mapped = [...raw].reverse()
          .filter(d => d.efficiency != null)
          .map(d => ({
            createdAt: d.createdAt,
            time: getTime(d.createdAt),
            efficiency: parseFloat(d.efficiency.toFixed(1)),
            power: d.power != null ? parseFloat(d.power.toFixed(1)) : null,
          }))
        setAllHistory(mapped)
      } catch {
        setError(true)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  // Same filter applied to both charts — they always show identical point sets
  const history = useMemo(() => {
    const selected = RANGES.find(r => r.label === range)
    if (!selected?.hours) return allHistory
    const cutoff = Date.now() - selected.hours * 3600 * 1000
    return allHistory.filter(d => new Date(d.createdAt).getTime() >= cutoff)
  }, [allHistory, range])

  if (loading) return <ChartSkeleton />

  if (error) return (
    <div style={{
      height: '200px',
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center', gap: '8px',
      backgroundColor: 'var(--color-surface-2)',
      borderRadius: 'var(--radius-md)',
      color: 'var(--color-text-muted)', fontSize: '13px',
    }}>
      <AlertCircle size={28} strokeWidth={1.5} aria-hidden="true" />
      <span>Failed to load chart</span>
      <span style={{ fontSize: '11px' }}>Check your connection</span>
    </div>
  )

  return (
    <div style={{
      backgroundColor: 'var(--color-surface)',
      borderRadius: 'var(--radius-md)',
      padding: '16px',
      display: 'flex', flexDirection: 'column',
      gap: '16px',
      boxShadow: 'var(--shadow-sm)',
    }}>

      {/* ── Header ── */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{
          display: 'flex', alignItems: 'center', gap: '6px',
          fontSize: '11px', fontWeight: 700,
          letterSpacing: '0.07em', textTransform: 'uppercase',
          color: 'var(--color-text-muted)', fontFamily: 'var(--font-head)',
        }}>
          <TrendingUp size={13} strokeWidth={2} aria-hidden="true" />
          Performance
        </span>
        <span style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>
          {history.length} readings
        </span>
      </div>

      {/* ── Range selector — shared by both charts ── */}
      <div
        role="group"
        aria-label="Select time range"
        style={{
          display: 'flex',
          backgroundColor: 'var(--color-surface-2)',
          borderRadius: '8px',
          padding: '3px', gap: '2px',
        }}
      >
        {RANGES.map(r => (
          <RangeButton
            key={r.label}
            label={r.label}
            ariaLabel={r.ariaLabel}
            active={range === r.label}
            onClick={() => setRange(r.label)}
          />
        ))}
      </div>

      {/* ── Efficiency chart ── */}
      <MetricPanel
        history={history}
        dataKey="efficiency"
        label="Efficiency"
        unit="%"
        color="var(--color-accent)"
        gradientId="grad-efficiency"
        domain={[0, 100]}
        ticks={[0, 25, 50, 75, 100]}
      />

      {/* ── Power chart — same points, own scale ── */}
      <MetricPanel
        history={history}
        dataKey="power"
        label="Power"
        unit="W"
        color={POWER_COLOR}
        gradientId="grad-power"
        domain={[0, 'auto']}
        ticks={undefined}
      />

    </div>
  )
}