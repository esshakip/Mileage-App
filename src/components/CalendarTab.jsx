import { useState } from 'react'

const DEMO_EVENTS = [
  {
    id: 'demo-1',
    title: 'Client Presentation',
    date: '2026-03-05T10:00:00',
    location: '456 Business Ave, San Francisco, CA',
    source: 'demo',
  },
  {
    id: 'demo-2',
    title: 'Site Visit - Downtown Office',
    date: '2026-03-08T14:00:00',
    location: '789 Market St, San Francisco, CA',
    source: 'demo',
  },
  {
    id: 'demo-3',
    title: 'Q1 Review Meeting',
    date: '2026-03-12T09:30:00',
    location: '100 Main St, Oakland, CA',
    source: 'demo',
  },
]

function formatEventDate(dateStr) {
  const d = new Date(dateStr)
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }) + ' at ' + d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
}

function LogTripModal({ event, onConfirm, onCancel }) {
  const [distance, setDistance] = useState('')
  const [error, setError] = useState('')

  function handleSubmit(e) {
    e.preventDefault()
    const d = parseFloat(distance)
    if (!distance || isNaN(d) || d <= 0) {
      setError('Enter a valid distance greater than 0.')
      return
    }
    onConfirm(event, d)
  }

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" aria-label="Log calendar trip">
      <div className="modal-box">
        <h3 className="modal-title">Log Trip from Calendar</h3>
        <p className="modal-event-title">{event.title}</p>
        <p className="modal-event-detail">
          <i className="fas fa-location-dot" aria-hidden="true"></i> {event.location}
        </p>
        <p className="modal-event-detail">
          <i className="fas fa-clock" aria-hidden="true"></i> {formatEventDate(event.date)}
        </p>
        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-group">
            <label htmlFor="cal-distance">
              Distance (miles)
            </label>
            <input
              id="cal-distance"
              type="number"
              step="0.1"
              min="0"
              className={`form-input ${error ? 'input-error' : ''}`}
              value={distance}
              onChange={(e) => { setDistance(e.target.value); setError('') }}
              placeholder="Enter miles"
              autoFocus
            />
            {error && <span className="field-error">{error}</span>}
          </div>
          <div className="modal-actions">
            <button type="submit" className="btn btn-primary">
              <i className="fas fa-plus-circle" aria-hidden="true"></i> Log Trip
            </button>
            <button type="button" className="btn btn-secondary" onClick={onCancel}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function CalendarTab({ events, setEvents, onLogTrip, settings }) {
  const [showDemoInfo, setShowDemoInfo] = useState(false)
  const [logModal, setLogModal] = useState(null)
  const [loggedIds, setLoggedIds] = useState(new Set())
  const [syncing, setSyncing] = useState(false)
  const [newEvent, setNewEvent] = useState({ title: '', date: '', time: '', location: '' })
  const [showAddForm, setShowAddForm] = useState(false)
  const [addError, setAddError] = useState({})

  const allEvents = [...DEMO_EVENTS, ...events].filter(
    (e) => new Date(e.date) >= new Date()
  ).sort((a, b) => new Date(a.date) - new Date(b.date))

  function handleSync() {
    setSyncing(true)
    setTimeout(() => {
      setSyncing(false)
      setShowDemoInfo(true)
    }, 1200)
  }

  function handleLogTrip(event, distance) {
    onLogTrip(event, distance)
    setLoggedIds((prev) => new Set([...prev, event.id]))
    setLogModal(null)
  }

  function handleAddEvent(e) {
    e.preventDefault()
    const errs = {}
    if (!newEvent.title.trim()) errs.title = 'Title is required.'
    if (!newEvent.date) errs.date = 'Date is required.'
    if (!newEvent.location.trim()) errs.location = 'Location is required.'
    if (Object.keys(errs).length) { setAddError(errs); return }

    const dateTime = newEvent.time
      ? `${newEvent.date}T${newEvent.time}:00`
      : `${newEvent.date}T09:00:00`

    setEvents((prev) => [
      ...prev,
      {
        id: `manual-${Date.now()}`,
        title: newEvent.title.trim(),
        date: dateTime,
        location: newEvent.location.trim(),
        source: 'manual',
      },
    ])
    setNewEvent({ title: '', date: '', time: '', location: '' })
    setAddError({})
    setShowAddForm(false)
  }

  return (
    <section className="tab-panel" id="tab-panel-calendar" role="tabpanel" aria-label="Calendar">
      <div className="panel-header">
        <div>
          <h2 className="panel-title">
            <i className="fas fa-calendar-days" aria-hidden="true"></i> Calendar Meetings
          </h2>
          <p className="panel-desc">Upcoming meetings from your calendar.</p>
        </div>
        <div className="panel-actions">
          <button
            className="btn btn-secondary"
            onClick={() => setShowAddForm((v) => !v)}
            aria-expanded={showAddForm}
          >
            <i className="fas fa-plus" aria-hidden="true"></i> Add Event
          </button>
          <button
            className="btn btn-primary"
            onClick={handleSync}
            disabled={syncing}
            aria-label="Sync calendar"
          >
            <i className={`fas fa-rotate${syncing ? ' fa-spin' : ''}`} aria-hidden="true"></i>
            {' '}{syncing ? 'Syncing...' : 'Sync'}
          </button>
        </div>
      </div>

      {showDemoInfo && (
        <div className="alert alert-info">
          <i className="fas fa-circle-info" aria-hidden="true"></i>
          <span>
            <strong>Calendar Integration:</strong> To connect Google Calendar or Outlook, configure OAuth credentials in Settings.
            Showing demo events below.
          </span>
          <button className="alert-close" onClick={() => setShowDemoInfo(false)} aria-label="Dismiss">
            <i className="fas fa-xmark"></i>
          </button>
        </div>
      )}

      <div className="calendar-connect">
        <div className="connect-providers">
          <button className="btn btn-provider" aria-label="Connect Google Calendar" onClick={() => setShowDemoInfo(true)}>
            <i className="fab fa-google" aria-hidden="true"></i> Google Calendar
          </button>
          <button className="btn btn-provider" aria-label="Connect Microsoft Outlook" onClick={() => setShowDemoInfo(true)}>
            <i className="fab fa-microsoft" aria-hidden="true"></i> Outlook
          </button>
        </div>
      </div>

      {showAddForm && (
        <form className="trip-form add-event-form" onSubmit={handleAddEvent} noValidate>
          <h3 className="form-subtitle">Add Calendar Event</h3>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="evt-title">Event Title</label>
              <input
                id="evt-title"
                type="text"
                className={`form-input ${addError.title ? 'input-error' : ''}`}
                value={newEvent.title}
                onChange={(e) => setNewEvent((p) => ({ ...p, title: e.target.value }))}
                placeholder="Client Meeting"
              />
              {addError.title && <span className="field-error">{addError.title}</span>}
            </div>
            <div className="form-group">
              <label htmlFor="evt-date">Date</label>
              <input
                id="evt-date"
                type="date"
                className={`form-input ${addError.date ? 'input-error' : ''}`}
                value={newEvent.date}
                onChange={(e) => setNewEvent((p) => ({ ...p, date: e.target.value }))}
              />
              {addError.date && <span className="field-error">{addError.date}</span>}
            </div>
            <div className="form-group">
              <label htmlFor="evt-time">Time (optional)</label>
              <input
                id="evt-time"
                type="time"
                className="form-input"
                value={newEvent.time}
                onChange={(e) => setNewEvent((p) => ({ ...p, time: e.target.value }))}
              />
            </div>
          </div>
          <div className="form-group">
            <label htmlFor="evt-location">Location</label>
            <input
              id="evt-location"
              type="text"
              className={`form-input ${addError.location ? 'input-error' : ''}`}
              value={newEvent.location}
              onChange={(e) => setNewEvent((p) => ({ ...p, location: e.target.value }))}
              placeholder="456 Business Ave, City, State"
            />
            {addError.location && <span className="field-error">{addError.location}</span>}
          </div>
          <div className="form-actions">
            <button type="submit" className="btn btn-primary">
              <i className="fas fa-plus-circle" aria-hidden="true"></i> Add Event
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => setShowAddForm(false)}>
              Cancel
            </button>
          </div>
        </form>
      )}

      {allEvents.length === 0 ? (
        <div className="empty-state">
          <i className="fas fa-calendar-xmark" aria-hidden="true"></i>
          <p>No upcoming meetings.</p>
          <span>Add events manually or connect your calendar.</span>
        </div>
      ) : (
        <ul className="event-list" aria-label="Upcoming meetings">
          {allEvents.map((evt) => (
            <li key={evt.id} className="event-card">
              <div className="event-info">
                <div className="event-header">
                  <span className="event-title">{evt.title}</span>
                  {evt.source === 'demo' && (
                    <span className="badge badge--demo">demo</span>
                  )}
                  {evt.source === 'manual' && (
                    <span className="badge badge--manual">manual</span>
                  )}
                  {evt.source === 'google' && (
                    <span className="badge badge--calendar">Google</span>
                  )}
                </div>
                <div className="event-detail">
                  <i className="fas fa-clock" aria-hidden="true"></i>
                  {formatEventDate(evt.date)}
                </div>
                <div className="event-detail">
                  <i className="fas fa-location-dot" aria-hidden="true"></i>
                  {evt.location}
                </div>
                <div className="event-detail event-from">
                  <i className="fas fa-building" aria-hidden="true"></i>
                  From: {settings.officeLocation}
                </div>
              </div>
              <div className="event-actions">
                {loggedIds.has(evt.id) ? (
                  <span className="logged-badge">
                    <i className="fas fa-check-circle" aria-hidden="true"></i> Logged
                  </span>
                ) : (
                  <button
                    className="btn btn-primary btn-sm"
                    onClick={() => setLogModal(evt)}
                    aria-label={`Log trip for ${evt.title}`}
                  >
                    <i className="fas fa-plus-circle" aria-hidden="true"></i> Log Trip
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      {logModal && (
        <LogTripModal
          event={logModal}
          onConfirm={handleLogTrip}
          onCancel={() => setLogModal(null)}
        />
      )}
    </section>
  )
}
