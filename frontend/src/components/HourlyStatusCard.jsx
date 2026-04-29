import { Sun, Cloud, CloudRain, Wind, CloudFog, Thermometer } from 'lucide-react'

const CLIMATE_ICON = {
  Sunny:   Sun,
  Cloudy:  Cloud,
  Rainy:   CloudRain,
  Windy:   Wind,
  Foggy:   CloudFog,
  Unknown: Thermometer,
}

function getAqiInfo(aqi) {
  if (aqi <= 50)  return { label: 'Good',          color: 'var(--color-success)', bg: 'var(--color-success-subtle)' }
  if (aqi <= 100) return { label: 'Moderate',       color: '#65A30D',             bg: '#F7FEE7' }
  if (aqi <= 150) return { label: 'Unhealthy',      color: 'var(--color-warning)', bg: 'var(--color-warning-subtle)' }
  if (aqi <= 200) return { label: 'Very Unhealthy', color: '#DC2626',             bg: 'var(--color-danger-subtle)' }
  return               { label: 'Hazardous',        color: 'var(--color-danger)',  bg: 'var(--color-danger-subtle)' }
}

const styles = {
  card: {
    backgroundColor: 'var(--color-surface)',
    borderRadius: 'var(--radius-md)',
    padding: '20px',
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
    boxShadow: 'var(--shadow-sm)',
  },
  label: {
    fontSize: '11px',
    fontWeight: 700,
    letterSpacing: '0.07em',
    textTransform: 'uppercase',
    color: 'var(--color-text-muted)',
    fontFamily: 'var(--font-head)',
  },
  climateRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
  },
  iconBox: {
    width: '56px',
    height: '56px',
    borderRadius: '14px',
    backgroundColor: 'var(--color-accent-subtle)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: 'var(--color-accent)',
    flexShrink: 0,
  },
  climateText: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2px',
  },
  climateName: {
    fontFamily: 'var(--font-head)',
    fontSize: '22px',
    fontWeight: 700,
    color: 'var(--color-text)',
    letterSpacing: '-0.02em',
  },
  tempLine: {
    fontSize: '13px',
    color: 'var(--color-text-muted)',
  },
  divider: {
    height: '1px',
    backgroundColor: 'var(--color-border)',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '16px',
  },
  stat: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
  },
  statLabel: {
    fontSize: '11px',
    color: 'var(--color-text-muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
    fontFamily: 'var(--font-head)',
  },
  statValue: {
    fontFamily: 'var(--font-head)',
    fontSize: '18px',
    fontWeight: 700,
    color: 'var(--color-text)',
    letterSpacing: '-0.02em',
  },
  aqiBadge: (info) => ({
    display: 'inline-flex',
    alignItems: 'center',
    gap: '4px',
    fontSize: '11px',
    fontWeight: 700,
    color: info.color,
    backgroundColor: info.bg,
    padding: '2px 8px',
    borderRadius: '99px',
    marginTop: '2px',
    width: 'fit-content',
  }),
  effColor: (eff) =>
    eff >= 80 ? 'var(--color-success)' :
    eff >= 60 ? 'var(--color-warning)' :
    'var(--color-danger)',
}

export default function HourlyStatusCard({ data }) {
  const climate = data?.climate || 'Unknown'
  const ClimateIcon = CLIMATE_ICON[climate] || CLIMATE_ICON.Unknown
  const aqiInfo = getAqiInfo(data?.aqi ?? 0)

  return (
    <div style={styles.card}>
      <span style={styles.label}>Environment Status</span>

      <div style={styles.climateRow}>
        <div style={styles.iconBox}>
          <ClimateIcon size={28} />
        </div>
        <div style={styles.climateText}>
          <span style={styles.climateName}>{climate}</span>
          <span style={styles.tempLine}>
            {data?.temperature != null ? `${data.temperature}°C` : '—'} · Panel Temp
          </span>
        </div>
      </div>

      <div style={styles.divider} />

      <div style={styles.grid}>
        <div style={styles.stat}>
          <span style={styles.statLabel}>AQI</span>
          <span style={{ ...styles.statValue, color: aqiInfo.color }}>
            {data?.aqi ?? '—'}
          </span>
          <span style={styles.aqiBadge(aqiInfo)}>{aqiInfo.label}</span>
        </div>
        <div style={styles.stat}>
          <span style={styles.statLabel}>Moisture</span>
          <span style={styles.statValue}>
            {data?.moisture != null ? `${data.moisture}%` : '—'}
          </span>
        </div>
        <div style={styles.stat}>
          <span style={styles.statLabel}>Efficiency</span>
          <span style={{ ...styles.statValue, color: styles.effColor(data?.efficiency) }}>
            {data?.efficiency != null ? `${data.efficiency}%` : '—'}
          </span>
        </div>
        <div style={styles.stat}>
          <span style={styles.statLabel}>Avg Voltage</span>
          <span style={styles.statValue}>
            {data?.avgVoltage != null ? `${data.avgVoltage}V` : '—'}
          </span>
        </div>
      </div>
    </div>
  )
}