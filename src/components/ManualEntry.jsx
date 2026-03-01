import { useState, useRef, useEffect } from 'react'
import { haversineDistance } from '../utils/calculations.js'

const INITIAL_FORM = {
  start: '',
  end: '',
  distance: '',
  purpose: '',
}

export default function ManualEntry({ onAddTrip, settings }) {
  const [form, setForm] = useState({ ...INITIAL_FORM, start: settings.officeLocation })
  const [errors, setErrors] = useState({})
  const [gpsActive, setGpsActive] = useState(false)
  const [gpsStatus, setGpsStatus] = useState('')
  const [success, setSuccess] = useState(false)

  const watchIdRef = useRef(null)
  const lastPosRef = useRef(null)
  const accDistRef = useRef(0)

  // Update start when settings change
  useEffect(() => {
    setForm((prev) => ({ ...prev, start: settings.officeLocation }))
  }, [settings.officeLocation])

  function validate() {
    const e = {}
    if (!form.start.trim()) e.start = 'Start location is required.'
    if (!form.end.trim()) e.end = 'End location is required.'
    if (!form.purpose.trim()) e.purpose = 'Trip purpose is required.'
    const dist = parseFloat(form.distance)
    if (!form.distance || isNaN(dist) || dist <= 0) e.distance = 'Enter a distance greater than 0.'
    return e
  }

  function handleChange(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: null }))
  }

  function handleSubmit(e) {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) {
      setErrors(errs)
      return
    }
    onAddTrip({
      start: form.start.trim(),
      end: form.end.trim(),
      distance: parseFloat(parseFloat(form.distance).toFixed(1)),
      purpose: form.purpose.trim(),
      type: 'manual',
      date: new Date().toISOString(),
    })
    setForm({ ...INITIAL_FORM, start: settings.officeLocation })
    setErrors({})
    setSuccess(true)
    setTimeout(() => setSuccess(false), 3000)
  }

  function startGPS() {
    if (!navigator.geolocation) {
      setGpsStatus('Geolocation is not supported by your browser.')
      return
    }
    accDistRef.current = 0
    lastPosRef.current = null
    setGpsStatus('Acquiring GPS signal...')
    setGpsActive(true)
    setForm((prev) => ({ ...prev, distance: '0.0' }))

    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords
        if (lastPosRef.current) {
          const delta = haversineDistance(
            lastPosRef.current.lat,
            lastPosRef.current.lon,
            latitude,
            longitude
          )
          // Only accumulate if movement > 10 meters (filter noise)
          if (delta > 0.006) {
            accDistRef.current += delta
            setForm((prev) => ({
              ...prev,
              distance: accDistRef.current.toFixed(1),
            }))
          }
        }
        lastPosRef.current = { lat: latitude, lon: longitude }
        setGpsStatus(`Tracking... ${accDistRef.current.toFixed(1)} mi`)
      },
      (err) => {
        setGpsStatus(`GPS error: ${err.message}`)
        stopGPS()
      },
      { enableHighAccuracy: true, maximumAge: 0 }
    )
  }

  function stopGPS() {
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current)
      watchIdRef.current = null
    }
    setGpsActive(false)
    setGpsStatus(
      accDistRef.current > 0
        ? `Trip ended. Distance: ${accDistRef.current.toFixed(1)} mi`
        : 'GPS stopped.'
    )
    setForm((prev) => ({
      ...prev,
      distance: accDistRef.current > 0 ? accDistRef.current.toFixed(1) : prev.distance,
    }))
  }

  return (
    <section className="tab-panel" id="tab-panel-manual" role="tabpanel" aria-label="Manual Entry">
      <div className="panel-header">
        <div>
          <h2 className="panel-title">
            <i className="fas fa-car" aria-hidden="true"></i> Manual Trip Entry
          </h2>
          <p className="panel-desc">Log a trip manually or use GPS tracking.</p>
        </div>
      </div>

      {success && (
        <div className="alert alert-success" role="status">
          <i className="fas fa-circle-check"></i> Trip added successfully!
        </div>
      )}

      <form className="trip-form" onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label htmlFor="start-loc">
            <i className="fas fa-location-dot" aria-hidden="true"></i> Start Location
          </label>
          <input
            id="start-loc"
            type="text"
            className={`form-input ${errors.start ? 'input-error' : ''}`}
            value={form.start}
            onChange={(e) => handleChange('start', e.target.value)}
            placeholder="123 Office Plaza, San Francisco, CA"
            aria-describedby={errors.start ? 'start-error' : undefined}
            autoComplete="street-address"
          />
          {errors.start && <span id="start-error" className="field-error">{errors.start}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="end-loc">
            <i className="fas fa-location-crosshairs" aria-hidden="true"></i> End Location
          </label>
          <input
            id="end-loc"
            type="text"
            className={`form-input ${errors.end ? 'input-error' : ''}`}
            value={form.end}
            onChange={(e) => handleChange('end', e.target.value)}
            placeholder="456 Business Ave, City, State"
            aria-describedby={errors.end ? 'end-error' : undefined}
            autoComplete="street-address"
          />
          {errors.end && <span id="end-error" className="field-error">{errors.end}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="distance">
            <i className="fas fa-road" aria-hidden="true"></i> Distance (miles)
          </label>
          <div className="distance-row">
            <input
              id="distance"
              type="number"
              step="0.1"
              min="0"
              className={`form-input ${errors.distance ? 'input-error' : ''}`}
              value={form.distance}
              onChange={(e) => handleChange('distance', e.target.value)}
              placeholder="0.0"
              readOnly={gpsActive}
              aria-describedby={errors.distance ? 'dist-error' : 'dist-hint'}
            />
            {!gpsActive ? (
              <button
                type="button"
                className="btn btn-secondary gps-btn"
                onClick={startGPS}
                aria-label="Start GPS tracking"
              >
                <i className="fas fa-satellite-dish" aria-hidden="true"></i> Start GPS
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-danger gps-btn"
                onClick={stopGPS}
                aria-label="End GPS tracking"
              >
                <i className="fas fa-stop-circle" aria-hidden="true"></i> End Trip
              </button>
            )}
          </div>
          <span id="dist-hint" className="field-hint">
            Enter distance manually or use GPS tracking above.
          </span>
          {gpsStatus && (
            <span className={`gps-status ${gpsActive ? 'gps-active' : ''}`} role="status">
              <i className={`fas ${gpsActive ? 'fa-circle-dot' : 'fa-info-circle'}`} aria-hidden="true"></i>
              {' '}{gpsStatus}
            </span>
          )}
          {errors.distance && <span id="dist-error" className="field-error">{errors.distance}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="purpose">
            <i className="fas fa-briefcase" aria-hidden="true"></i> Trip Purpose
          </label>
          <input
            id="purpose"
            type="text"
            className={`form-input ${errors.purpose ? 'input-error' : ''}`}
            value={form.purpose}
            onChange={(e) => handleChange('purpose', e.target.value)}
            placeholder="Client meeting, site visit, etc."
            aria-describedby={errors.purpose ? 'purpose-error' : undefined}
          />
          {errors.purpose && <span id="purpose-error" className="field-error">{errors.purpose}</span>}
        </div>

        {form.distance && parseFloat(form.distance) > 0 && (
          <div className="deduction-preview">
            <i className="fas fa-calculator" aria-hidden="true"></i>
            Estimated deduction:{' '}
            <strong>${(parseFloat(form.distance) * settings.mileageRate).toFixed(2)}</strong>
            {' '}at ${settings.mileageRate.toFixed(2)}/mile
          </div>
        )}

        <button type="submit" className="btn btn-primary btn-full">
          <i className="fas fa-plus-circle" aria-hidden="true"></i> Add Trip
        </button>
      </form>
    </section>
  )
}
