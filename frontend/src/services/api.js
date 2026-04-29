const BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8001'

// ── GET /api/solar-data ──────────────────────────────────────
// Returns the latest entry from MongoDB
export const getLatestSolarData = async () => {
  const res = await fetch(`${BASE_URL}/api/solar-data`)
  if (!res.ok) throw new Error(`API error: ${res.status}`)
  return res.json()
}

// ── POST /api/force-clean ────────────────────────────────────
// Triggers force clean — no fake sensor data saved
export const postForceClean = async () => {
  const res = await fetch(`${BASE_URL}/api/force-clean`, {
    method: 'POST',
  })
  if (!res.ok) throw new Error(`Force clean failed: ${res.status}`)
  return res.json()
}

// ── GET /api/force-clean/status ──────────────────────────────
// Check if force clean is pending (for RPi to poll)
export const getForceCleanStatus = async () => {
  const res = await fetch(`${BASE_URL}/api/force-clean/status`)
  if (!res.ok) throw new Error(`Status check failed: ${res.status}`)
  return res.json()
}

// ── GET /api/solar-data/history ─────────────────────────────
export const getSolarHistory = async (limit = 10) => {
  const res = await fetch(`${BASE_URL}/api/solar-data/history?limit=${limit}`)
  if (!res.ok) throw new Error(`History error: ${res.status}`)
  return res.json()
}

// ── POST /api/predict (standalone) ──────────────────────────
export const postPredict = async (payload) => {
  const res = await fetch(`${BASE_URL}/api/predict`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  if (!res.ok) throw new Error(`Predict error: ${res.status}`)
  return res.json()
}