import { useState, useEffect, useCallback } from 'react'
import Header from './components/Header.jsx'
import Dashboard from './components/Dashboard.jsx'
import TabNav from './components/TabNav.jsx'
import TripLog from './components/TripLog.jsx'
import ManualEntry from './components/ManualEntry.jsx'
import CalendarTab from './components/CalendarTab.jsx'
import SettingsTab from './components/SettingsTab.jsx'
import HelpModal from './components/HelpModal.jsx'
import { loadTrips, saveTrips, loadSettings, saveSettings, loadCalendarEvents, saveCalendarEvents } from './utils/storage.js'
import { calcDeduction } from './utils/calculations.js'

const DEFAULT_SETTINGS = {
  officeLocation: '123 Office Plaza, San Francisco, CA',
  mileageRate: 0.70,
}

function App() {
  const [trips, setTrips] = useState(() => loadTrips())
  const [settings, setSettings] = useState(() => loadSettings() || DEFAULT_SETTINGS)
  const [activeTab, setActiveTab] = useState('triplog')
  const [showHelp, setShowHelp] = useState(false)
  const [calendarEvents, setCalendarEvents] = useState(() => {
    return loadCalendarEvents() || []
  })

  useEffect(() => { saveTrips(trips) }, [trips])
  useEffect(() => { saveSettings(settings) }, [settings])
  useEffect(() => { saveCalendarEvents(calendarEvents) }, [calendarEvents])

  const updateSettings = useCallback((newSettings) => {
    setSettings(newSettings)
    setTrips((prev) =>
      prev.map((trip) => ({
        ...trip,
        deduction: calcDeduction(trip.distance, newSettings.mileageRate),
      }))
    )
  }, [])

  const addTrip = useCallback(
    (tripData) => {
      const newTrip = {
        id: `trip-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        date: tripData.date || new Date().toISOString(),
        start: tripData.start,
        end: tripData.end,
        distance: tripData.distance,
        purpose: tripData.purpose,
        type: tripData.type || 'manual',
        deduction: calcDeduction(tripData.distance, settings.mileageRate),
      }
      setTrips((prev) => [newTrip, ...prev])
      return newTrip
    },
    [settings.mileageRate]
  )

  const deleteTrip = useCallback((id) => {
    setTrips((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const logCalendarTrip = useCallback(
    (event, distance) => {
      addTrip({
        date: event.date,
        start: settings.officeLocation,
        end: event.location,
        distance: parseFloat(parseFloat(distance).toFixed(1)),
        purpose: event.title,
        type: 'calendar',
      })
    },
    [addTrip, settings.officeLocation]
  )

  return (
    <div className="app">
      <Header />
      <main className="main-content">
        <Dashboard trips={trips} settings={settings} />
        <TabNav activeTab={activeTab} setActiveTab={setActiveTab} />
        <div className="tab-content">
          {activeTab === 'triplog' && (
            <TripLog trips={trips} onDelete={deleteTrip} settings={settings} />
          )}
          {activeTab === 'manual' && (
            <ManualEntry onAddTrip={addTrip} settings={settings} />
          )}
          {activeTab === 'calendar' && (
            <CalendarTab
              events={calendarEvents}
              setEvents={setCalendarEvents}
              onLogTrip={logCalendarTrip}
              settings={settings}
            />
          )}
          {activeTab === 'settings' && (
            <SettingsTab settings={settings} onSave={updateSettings} />
          )}
        </div>
      </main>

      <button
        className="help-btn"
        onClick={() => setShowHelp(true)}
        aria-label="Open help"
        title="Help"
      >
        <i className="fas fa-question" aria-hidden="true"></i>
      </button>

      {showHelp && <HelpModal onClose={() => setShowHelp(false)} />}
    </div>
  )
}

export default App
