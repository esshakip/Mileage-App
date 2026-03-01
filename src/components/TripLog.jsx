import { useState } from 'react'
import { formatDate } from '../utils/calculations.js'
import { exportToCSV, exportToQuickBooks } from '../utils/export.js'

const MONTHS = [
  'All', 'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]

function truncate(str, max = 28) {
  return str.length > max ? str.slice(0, max) + '...' : str
}

export default function TripLog({ trips, onDelete, settings }) {
  const [filterMonth, setFilterMonth] = useState('All')
  const [filterYear, setFilterYear] = useState('All')
  const [confirmId, setConfirmId] = useState(null)
  const [sortAsc, setSortAsc] = useState(false)

  const years = ['All', ...new Set(trips.map((t) => new Date(t.date).getFullYear()))].sort((a, b) =>
    a === 'All' ? -1 : b === 'All' ? 1 : b - a
  )

  const filtered = trips
    .filter((t) => {
      const d = new Date(t.date)
      const monthMatch = filterMonth === 'All' || d.getMonth() === MONTHS.indexOf(filterMonth) - 1
      const yearMatch = filterYear === 'All' || d.getFullYear() === parseInt(filterYear)
      return monthMatch && yearMatch
    })
    .sort((a, b) => {
      const diff = new Date(a.date) - new Date(b.date)
      return sortAsc ? diff : -diff
    })

  const totalMiles = filtered.reduce((s, t) => s + t.distance, 0)
  const totalDeduction = filtered.reduce((s, t) => s + t.deduction, 0)

  function handleDelete(id) {
    if (confirmId === id) {
      onDelete(id)
      setConfirmId(null)
    } else {
      setConfirmId(id)
    }
  }

  return (
    <section className="tab-panel" id="tab-panel-triplog" role="tabpanel" aria-label="Trip Log">
      <div className="panel-header">
        <div>
          <h2 className="panel-title">
            <i className="fas fa-file-lines" aria-hidden="true"></i> Trip Log
          </h2>
          <p className="panel-desc">Recorded trips for tax purposes.</p>
        </div>
        <div className="panel-actions">
          <button
            className="btn btn-secondary"
            onClick={() => exportToCSV(trips, settings)}
            disabled={!trips.length}
            aria-label="Export to CSV"
          >
            <i className="fas fa-download" aria-hidden="true"></i> CSV
          </button>
          <button
            className="btn btn-secondary"
            onClick={() => exportToQuickBooks(trips, settings)}
            disabled={!trips.length}
            aria-label="Export to QuickBooks"
          >
            <i className="fas fa-file-export" aria-hidden="true"></i> QuickBooks
          </button>
        </div>
      </div>

      <div className="filter-bar">
        <label className="filter-label">
          Month:
          <select
            value={filterMonth}
            onChange={(e) => setFilterMonth(e.target.value)}
            className="filter-select"
            aria-label="Filter by month"
          >
            {MONTHS.map((m) => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
        </label>
        <label className="filter-label">
          Year:
          <select
            value={filterYear}
            onChange={(e) => setFilterYear(e.target.value)}
            className="filter-select"
            aria-label="Filter by year"
          >
            {years.map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </label>
        <button
          className="btn btn-ghost"
          onClick={() => setSortAsc((v) => !v)}
          aria-label={`Sort by date ${sortAsc ? 'descending' : 'ascending'}`}
        >
          <i className={`fas fa-sort-${sortAsc ? 'up' : 'down'}`} aria-hidden="true"></i>
          {' '}Date {sortAsc ? '↑' : '↓'}
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <i className="fas fa-road" aria-hidden="true"></i>
          <p>No trips logged yet.</p>
          <span>Use the Manual tab to add your first trip.</span>
        </div>
      ) : (
        <>
          <div className="table-wrap">
            <table className="trip-table" aria-label="Trip log table">
              <thead>
                <tr>
                  <th scope="col">Date</th>
                  <th scope="col">Start</th>
                  <th scope="col">End</th>
                  <th scope="col">Distance</th>
                  <th scope="col">Purpose</th>
                  <th scope="col">Type</th>
                  <th scope="col">Deduction</th>
                  <th scope="col"><span className="sr-only">Delete</span></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((trip) => (
                  <tr key={trip.id} className={confirmId === trip.id ? 'row-confirm' : ''}>
                    <td>{formatDate(trip.date)}</td>
                    <td title={trip.start}>{truncate(trip.start)}</td>
                    <td title={trip.end}>{truncate(trip.end)}</td>
                    <td>{trip.distance.toFixed(1)} mi</td>
                    <td title={trip.purpose}>{truncate(trip.purpose, 32)}</td>
                    <td>
                      <span className={`badge badge--${trip.type}`}>{trip.type}</span>
                    </td>
                    <td className="deduction-cell">${trip.deduction.toFixed(2)}</td>
                    <td>
                      {confirmId === trip.id ? (
                        <div className="confirm-actions">
                          <button
                            className="btn-icon btn-danger"
                            onClick={() => handleDelete(trip.id)}
                            aria-label="Confirm delete"
                          >
                            <i className="fas fa-check"></i>
                          </button>
                          <button
                            className="btn-icon btn-ghost"
                            onClick={() => setConfirmId(null)}
                            aria-label="Cancel delete"
                          >
                            <i className="fas fa-xmark"></i>
                          </button>
                        </div>
                      ) : (
                        <button
                          className="btn-icon btn-danger-ghost"
                          onClick={() => handleDelete(trip.id)}
                          aria-label={`Delete trip on ${formatDate(trip.date)}`}
                        >
                          <i className="fas fa-trash"></i>
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="totals-row">
                  <td colSpan={3}><strong>Totals ({filtered.length} trips)</strong></td>
                  <td><strong>{totalMiles.toFixed(1)} mi</strong></td>
                  <td colSpan={2}></td>
                  <td><strong>${totalDeduction.toFixed(2)}</strong></td>
                  <td></td>
                </tr>
              </tfoot>
            </table>
          </div>
        </>
      )}
    </section>
  )
}
