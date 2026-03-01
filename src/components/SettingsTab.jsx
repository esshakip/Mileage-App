import { useState, useEffect } from 'react'

export default function SettingsTab({ settings, onSave }) {
  const [form, setForm] = useState({ ...settings })
  const [errors, setErrors] = useState({})
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    setForm({ ...settings })
  }, [settings])

  function validate() {
    const e = {}
    if (!form.officeLocation.trim()) e.officeLocation = 'Office location is required.'
    const rate = parseFloat(form.mileageRate)
    if (!form.mileageRate || isNaN(rate) || rate <= 0) e.mileageRate = 'Rate must be a positive number.'
    return e
  }

  function handleSubmit(e) {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) {
      setErrors(errs)
      return
    }
    onSave({
      officeLocation: form.officeLocation.trim(),
      mileageRate: parseFloat(parseFloat(form.mileageRate).toFixed(4)),
    })
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  function handleChange(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: null }))
  }

  return (
    <section className="tab-panel" id="tab-panel-settings" role="tabpanel" aria-label="Settings">
      <div className="panel-header">
        <div>
          <h2 className="panel-title">
            <i className="fas fa-gear" aria-hidden="true"></i> App Settings
          </h2>
          <p className="panel-desc">Configure your office location and mileage rate.</p>
        </div>
      </div>

      {saved && (
        <div className="alert alert-success" role="status">
          <i className="fas fa-circle-check" aria-hidden="true"></i> Settings saved. All deductions recalculated.
        </div>
      )}

      <form className="trip-form settings-form" onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label htmlFor="office-loc">
            <i className="fas fa-building" aria-hidden="true"></i> Office Location
          </label>
          <input
            id="office-loc"
            type="text"
            className={`form-input ${errors.officeLocation ? 'input-error' : ''}`}
            value={form.officeLocation}
            onChange={(e) => handleChange('officeLocation', e.target.value)}
            placeholder="123 Office Plaza, San Francisco, CA"
            aria-describedby={errors.officeLocation ? 'office-error' : 'office-hint'}
            autoComplete="street-address"
          />
          <span id="office-hint" className="field-hint">
            Default start location for calendar meetings and manual trips.
          </span>
          {errors.officeLocation && (
            <span id="office-error" className="field-error">{errors.officeLocation}</span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="mileage-rate">
            <i className="fas fa-dollar-sign" aria-hidden="true"></i> Mileage Rate ($/mile)
          </label>
          <input
            id="mileage-rate"
            type="number"
            step="0.01"
            min="0.01"
            max="10"
            className={`form-input form-input--narrow ${errors.mileageRate ? 'input-error' : ''}`}
            value={form.mileageRate}
            onChange={(e) => handleChange('mileageRate', e.target.value)}
            aria-describedby={errors.mileageRate ? 'rate-error' : 'rate-hint'}
          />
          <span id="rate-hint" className="field-hint">
            IRS standard rate for 2026 is $0.70/mile.
          </span>
          {errors.mileageRate && (
            <span id="rate-error" className="field-error">{errors.mileageRate}</span>
          )}
        </div>

        <div className="settings-info-box">
          <i className="fas fa-circle-info" aria-hidden="true"></i>
          <div>
            <strong>Note:</strong> Saving settings will recalculate deductions for all existing trips
            in your log using the new rate.
          </div>
        </div>

        <button type="submit" className="btn btn-primary">
          <i className="fas fa-floppy-disk" aria-hidden="true"></i> Save Settings
        </button>
      </form>
    </section>
  )
}
