export default function HelpModal({ onClose }) {
  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Help"
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      <div className="modal-box modal-box--wide">
        <div className="modal-header">
          <h2 className="modal-title">
            <i className="fas fa-circle-question" aria-hidden="true"></i> Help & IRS Guidelines
          </h2>
          <button className="modal-close-btn" onClick={onClose} aria-label="Close help">
            <i className="fas fa-xmark"></i>
          </button>
        </div>

        <div className="help-content">
          <section className="help-section">
            <h3><i className="fas fa-car" aria-hidden="true"></i> About WADIA MileageTracker</h3>
            <p>
              WADIA MileageTracker helps you track business-related driving for IRS tax deduction
              purposes. Log trips manually, use GPS tracking, or sync with your calendar for
              automatic trip suggestions.
            </p>
          </section>

          <section className="help-section">
            <h3><i className="fas fa-file-invoice-dollar" aria-hidden="true"></i> IRS Mileage Rules (2026)</h3>
            <ul>
              <li>The IRS standard mileage rate for business travel in 2026 is <strong>$0.70 per mile</strong>.</li>
              <li>You may only deduct miles driven for legitimate business purposes (client meetings, site visits, etc.).</li>
              <li>Commuting from home to your regular office is <strong>not deductible</strong>.</li>
              <li>Keep records of date, destination, business purpose, and miles for each trip.</li>
              <li>Use either the standard mileage rate OR actual expenses — not both.</li>
            </ul>
          </section>

          <section className="help-section">
            <h3><i className="fas fa-file-lines" aria-hidden="true"></i> Trip Log</h3>
            <p>View all logged trips. Filter by month/year, sort by date, and export to CSV or QuickBooks format.</p>
          </section>

          <section className="help-section">
            <h3><i className="fas fa-car" aria-hidden="true"></i> Manual Entry</h3>
            <p>
              Log a trip by entering start/end locations, distance (in miles), and purpose. Use the
              <strong> Start GPS</strong> button to automatically track distance as you drive using
              your device's GPS (requires location permission).
            </p>
          </section>

          <section className="help-section">
            <h3><i className="fas fa-calendar-days" aria-hidden="true"></i> Calendar</h3>
            <p>
              View upcoming meetings and log them as trips. Connect Google Calendar or Outlook by
              configuring OAuth credentials. You can also add events manually. When logging a
              calendar trip, enter the distance to complete the log entry.
            </p>
          </section>

          <section className="help-section">
            <h3><i className="fas fa-gear" aria-hidden="true"></i> Settings</h3>
            <p>
              Set your office location (used as the default start for calendar trips) and the
              mileage rate. Changing the rate recalculates all existing trip deductions.
            </p>
          </section>

          <section className="help-section">
            <h3><i className="fas fa-download" aria-hidden="true"></i> Exports</h3>
            <ul>
              <li><strong>CSV:</strong> Downloads a spreadsheet with all trip data and totals.</li>
              <li><strong>QuickBooks:</strong> Downloads an IIF file for import into QuickBooks Desktop, recording trips as vehicle expense transactions.</li>
            </ul>
          </section>
        </div>

        <div className="modal-footer">
          <button className="btn btn-primary" onClick={onClose}>Got it</button>
        </div>
      </div>
    </div>
  )
}
