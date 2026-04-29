import { useState, useEffect, useCallback } from 'react'
import { getLatestSolarData } from '../services/api'

const POLL_INTERVAL_MS = 2 * 60 * 1000 // 2 minutes

// ── Mock data — used when backend is unreachable ─────────────
const MOCK_DATA = {
  _id: 'mock-001',
  voltage: 48.0,
  current: 11.6,
  power: 556.8,
  energyToday: 28.0,
  avgPower: 4.1,
  avgVoltage: 47.8,
  efficiency: 72.5,
  temperature: 38.0,
  aqi: 95,
  moisture: 22.0,
  climate: 'Sunny',
  dust_detected: 1,
  forceCleaningStatus: false,
  next_cleaning_datetime: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
  next_cleaning_days: 5,
  severity: 'Medium',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  mock: true,
}

export const useSolarData = () => {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [isMock, setIsMock] = useState(false)
  const [lastUpdated, setLastUpdated] = useState(null)

  const fetchData = useCallback(async () => {
    try {
      setError(null)
      const response = await getLatestSolarData()
      const payload = response?.data ?? response
      setData(payload)
      setIsMock(payload?.mock === true)
      setLastUpdated(new Date())
    } catch (err) {
      console.warn('Backend unreachable — using mock data:', err.message)
      setData(MOCK_DATA)
      setIsMock(true)
      setError(null) // Don't show error UI if we have mock fallback
      setLastUpdated(new Date())
    } finally {
      setLoading(false)
    }
  }, [])

  // Initial fetch
  useEffect(() => {
    fetchData()
  }, [fetchData])

  // Poll every 2 minutes
  useEffect(() => {
    const timer = setInterval(fetchData, POLL_INTERVAL_MS)
    return () => clearInterval(timer)
  }, [fetchData])

  return { data, loading, error, isMock, lastUpdated, refetch: fetchData }
}