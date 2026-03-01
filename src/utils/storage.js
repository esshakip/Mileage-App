const TRIPS_KEY = 'wadia_trips'
const SETTINGS_KEY = 'wadia_settings'
const CALENDAR_EVENTS_KEY = 'wadia_calendar_events'

export function loadTrips() {
  try {
    const data = localStorage.getItem(TRIPS_KEY)
    return data ? JSON.parse(data) : []
  } catch {
    return []
  }
}

export function saveTrips(trips) {
  try {
    localStorage.setItem(TRIPS_KEY, JSON.stringify(trips))
  } catch (e) {
    console.error('Failed to save trips:', e)
  }
}

export function loadSettings() {
  try {
    const data = localStorage.getItem(SETTINGS_KEY)
    return data ? JSON.parse(data) : null
  } catch {
    return null
  }
}

export function saveSettings(settings) {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings))
  } catch (e) {
    console.error('Failed to save settings:', e)
  }
}

export function loadCalendarEvents() {
  try {
    const data = localStorage.getItem(CALENDAR_EVENTS_KEY)
    return data ? JSON.parse(data) : null
  } catch {
    return null
  }
}

export function saveCalendarEvents(events) {
  try {
    localStorage.setItem(CALENDAR_EVENTS_KEY, JSON.stringify(events))
  } catch (e) {
    console.error('Failed to save calendar events:', e)
  }
}
