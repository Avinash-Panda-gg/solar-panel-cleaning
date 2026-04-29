import { useEffect, useState, useMemo } from 'react'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer,
} from 'recharts'
import { TrendingUp } from 'lucide-react'
import { getSolarHistory } from '../services/api'

const RANGES = [
  { label: '1D', hours: 24 },
  { label: '1W', hours: 24 * 7 },
  { label: '1M', hours: 24 * 30 },
  { label: 'ALL', hours: null },
]

function getTime(isoString) {
  if (!isoString) return ''
  const d = new Date(isoString)
  return d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false })
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{
      backgroundColor: 'var(--color-surface-2)',
      border: '1px solid var(--color-border-mid)',
      borderRadius: '8px',
      padding: '10px 14px',
      fontSize: '12px',
      color: 'var(--color-text)',
      boxShadow: 'var(--shadow-sm)',
    }}>
      <p style={{ color: 'var(--color-text-muted)', marginBottom: '6px', fontSize: '11px' }}>{label}</p>
      {payload.map((p) => (
        <p key={p.name} style={{ color: p.color, marginBottom: '2px' }}>
          {p.name}: <strong>{p.value ?? '—'}</strong>
        </p>
      ))}
    </div>
  )
}

const styles = {
  card: {
    backgroundColor: 'var(--color-surface)',
    border: '1px solid var(--color-border)',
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
    letterSpacing: '0.08em',
    textTransform: 'uppercase',
    color: 'var(--color-text-muted)',
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
  },
  row: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  empty: {
    height: '200px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    color: 'var(--color-text-muted)',
    fontSize: '13px',
    backgroundColor: 'var(--color-surface-2)',
    borderRadius: 'var(--radius-sm)',
  },
}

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

  const history = useMemo(() => {
    const selected = RANGES.find(r => r.label === range)
    if (!selected?.hours) return allHistory
    const cutoff = Date.now() - selected.hours * 3600 * 1000
    return allHistory.filter(d => new Date(d.createdAt).getTime() >= cutoff)
  }, [allHistory, range])

  return (
    <div style={styles.card}>

      {/* Row 1 — title + count */}
      <div style={styles.header}>
        <span style={styles.label}>
          <TrendingUp size={13} strokeWidth={2} />
          Performance Over Time
        </span>
        <span style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>
          {history.length} readings
        </span>
      </div>

      {/* Row 2 — legend + range selector */}
      <div style={styles.row}>
        <div style={{ display: 'flex', gap: '16px' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: 'var(--color-text-muted)' }}>
            <span style={{ width: '16px', height: '2px', backgroundColor: 'var(--color-accent)', display: 'inline-block', borderRadius: '2px' }} />
            Efficiency %
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: 'var(--color-text-muted)' }}>
            <span style={{ width: '16px', height: '2px', backgroundColor: '#f59e0b', display: 'inline-block', borderRadius: '2px' }} />
            Power W
          </span>
        </div>
        <div style={{ display: 'flex', gap: '4px' }}>
          {RANGES.map(r => (
            <button
              key={r.label}
              onClick={() => setRange(r.label)}
              style={{
                padding: '3px 10px',
                borderRadius: '6px',
                fontSize: '11px',
                fontWeight: 700,
                fontFamily: 'var(--font-head)',
                border: 'none',
                cursor: 'pointer',
                transition: 'background-color 0.15s, color 0.15s',
                backgroundColor: range === r.label ? 'var(--color-accent)' : 'var(--color-surface-2)',
                color: range === r.label ? '#fff' : 'var(--color-text-muted)',
              }}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {/* Chart */}
      {loading ? (
        <div style={styles.empty}>
          <TrendingUp size={28} strokeWidth={1.5} />
          <span>Loading…</span>
        </div>
      ) : error ? (
        <div style={styles.empty}>
          <TrendingUp size={28} strokeWidth={1.5} />
          <span>Failed to load chart</span>
          <span style={{ fontSize: '12px' }}>Check your connection</span>
        </div>
      ) : history.length < 2 ? (
        <div style={styles.empty}>
          <TrendingUp size={28} strokeWidth={1.5} />
          <span>No data for this range</span>
          <span style={{ fontSize: '12px' }}>Try a wider range</span>
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={260}>
          <LineChart data={history} margin={{ top: 4, right: 48, left: -8, bottom: 0 }}>
            <CartesianGrid stroke="var(--color-border)" strokeDasharray="4 4" vertical={false} />
            <XAxis
              dataKey="time"
              tick={{ fill: 'var(--color-text-muted)', fontSize: 11 }}
              tickLine={false}
              axisLine={false}
              interval="preserveStartEnd"
            />
            <YAxis
              yAxisId="left"
              domain={[0, 100]}
              ticks={[0, 25, 50, 75, 100]}
              tick={{ fill: 'var(--color-text-muted)', fontSize: 11 }}
              tickLine={false}
              axisLine={false}
              unit="%"
              width={40}
            />
            <YAxis
              yAxisId="right"
              orientation="right"
              domain={[0, 'auto']}
              tick={{ fill: 'var(--color-text-muted)', fontSize: 11 }}
              tickLine={false}
              axisLine={false}
              unit="W"
              width={48}
            />
            <Tooltip content={<CustomTooltip />} />
            <Line
              yAxisId="left"
              type="natural"
              dataKey="efficiency"
              name="Efficiency %"
              stroke="var(--color-accent)"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4, fill: 'var(--color-accent)' }}
              connectNulls={false}
            />
            <Line
              yAxisId="right"
              type="natural"
              dataKey="power"
              name="Power W"
              stroke="#f59e0b"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4, fill: '#f59e0b' }}
              connectNulls={false}
            />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}