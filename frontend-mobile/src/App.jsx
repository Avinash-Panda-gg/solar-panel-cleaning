import { useState, useEffect } from 'react'
import { useSolarData } from './hooks/useSolarData'
import BottomNav from './components/BottomNav'
import DashboardPage from './pages/DashboardPage'
import HistoryPage from './pages/HistoryPage'
import PredictPage from './pages/PredictPage'
import SettingsPage from './pages/SettingsPage'

const TABS = ['dashboard', 'history', 'predict', 'settings']

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard')
  const solarData = useSolarData()
  const [installPrompt, setInstallPrompt] = useState(null)
  const [installed, setInstalled]         = useState(false)

  useEffect(() => {
    const handler = (e) => {
      e.preventDefault()
      setInstallPrompt(e)
    }
    window.addEventListener('beforeinstallprompt', handler)
    window.addEventListener('appinstalled', () => {
      setInstalled(true)
      setInstallPrompt(null)
    })
    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])

  const renderPage = () => {
    switch (activeTab) {
      case 'dashboard': return <DashboardPage solarData={solarData} />
      case 'history':   return <HistoryPage   solarData={solarData} />
      case 'predict':   return <PredictPage   solarData={solarData} />
      case 'settings':  return <SettingsPage  solarData={solarData} installPrompt={installPrompt} installed={installed} onInstalled={() => { setInstalled(true); setInstallPrompt(null) }} />
      default:          return <DashboardPage solarData={solarData} />
    }
  }

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100dvh',
      width: '100%',
      backgroundColor: 'var(--color-bg)',
      overflow: 'hidden',
      position: 'relative',
    }}>
      {/* ── Active page ── */}
      <div style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        {renderPage()}
      </div>

      {/* ── Bottom navigation ── */}
      <BottomNav activeTab={activeTab} onChange={setActiveTab} />
    </div>
  )
}