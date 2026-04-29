import { Sun, Cloud, CloudRain, Wind, CloudFog, Thermometer } from 'lucide-react'

const CLIMATE_ICON = {
  Sunny: Sun, Cloudy: Cloud, Rainy: CloudRain,
  Windy: Wind, Foggy: CloudFog, Unknown: Thermometer,
}

function getAqiInfo(aqi) {
  if (aqi <= 50)  return { label: 'Good',         color: 'var(--color-success)', bg: 'var(--color-success-subtle)' }
  if (aqi <= 100) return { label: 'Moderate',      color: '#65A30D',              bg: '#F7FEE7' }
  if (aqi <= 150) return { label: 'Unhealthy',     color: 'var(--color-warning)', bg: 'var(--color-warning-subtle)' }
  if (aqi <= 200) return { label: 'Very Unhealthy',color: '#DC2626',              bg: 'var(--color-danger-subtle)' }
  return               { label: 'Hazardous',       color: 'var(--color-danger)',  bg: 'var(--color-danger-subtle)' }
}

const effColor = (e) =>
  e >= 80 ? 'var(--color-success)' : e >= 60 ? 'var(--color-warning)' : 'var(--color-danger)'

export default function EnvironmentCard({ data }) {
  const climate = data?.climate || 'Unknown'
  const ClimateIcon = CLIMATE_ICON[climate] || CLIMATE_ICON.Unknown
  const aqiInfo = getAqiInfo(data?.aqi ?? 0)

  return (
    <div style={{
      backgroundColor: 'var(--color-surface)',
      borderRadius: 'var(--radius-md)',
      padding: '16px',
      display: 'flex',
      flexDirection: 'column',
      gap: '16px',
      boxShadow: 'var(--shadow-sm)',
    }}>
      <span style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '0.07em', textTransform: 'uppercase', color: 'var(--color-text-muted)', fontFamily: 'var(--font-head)' }}>
        Environment
      </span>

      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div style={{
          width: '48px', height: '48px', borderRadius: '12px',
          backgroundColor: 'var(--color-accent-subtle)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: 'var(--color-accent)', flexShrink: 0,
        }}>
          <ClimateIcon size={24} />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
          <span style={{ fontFamily: 'var(--font-head)', fontSize: '20px', fontWeight: 700, color: 'var(--color-text)', letterSpacing: '-0.02em' }}>
            {climate}
          </span>
          <span style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>
            {data?.temperature != null ? `${data.temperature}°C` : '—'} · Panel Temp
          </span>
        </div>
      </div>

      <div style={{ height: '1px', backgroundColor: 'var(--color-border)' }} />

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
        {[
          { label: 'AQI', value: data?.aqi ?? '—', color: aqiInfo.color, badge: aqiInfo.label, badgeBg: aqiInfo.bg, badgeColor: aqiInfo.color },
          { label: 'Moisture', value: data?.moisture != null ? `${data.moisture}%` : '—' },
          { label: 'Efficiency', value: data?.efficiency != null ? `${data.efficiency}%` : '—', color: effColor(data?.efficiency) },
          { label: 'Avg Voltage', value: data?.avgVoltage != null ? `${data.avgVoltage}V` : '—' },
        ].map(({ label, value, color, badge, badgeBg, badgeColor }) => (
          <div key={label} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <span style={{ fontSize: '10px', color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', fontFamily: 'var(--font-head)', fontWeight: 700 }}>
              {label}
            </span>
            <span style={{ fontFamily: 'var(--font-head)', fontSize: '17px', fontWeight: 700, color: color || 'var(--color-text)', letterSpacing: '-0.02em' }}>
              {value}
            </span>
            {badge && (
              <span style={{ fontSize: '10px', fontWeight: 700, color: badgeColor, backgroundColor: badgeBg, padding: '2px 7px', borderRadius: '99px', width: 'fit-content' }}>
                {badge}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}