import { getMetrics, monthName } from '../utils/calculations.js'

function MetricCard({ icon, iconClass, label, value, sublabel }) {
  return (
    <div className="metric-card" role="region" aria-label={label}>
      <div className={`metric-icon ${iconClass}`} aria-hidden="true">
        <i className={`fas ${icon}`}></i>
      </div>
      <div className="metric-body">
        <div className="metric-value">{value}</div>
        <div className="metric-label">{label}</div>
        <div className="metric-sub">{sublabel}</div>
      </div>
    </div>
  )
}

export default function Dashboard({ trips, settings }) {
  const m = getMetrics(trips, settings)

  return (
    <section className="dashboard" aria-label="Dashboard metrics">
      <MetricCard
        icon="fa-car"
        iconClass="icon-blue"
        label="Total Trips"
        value={m.totalTrips}
        sublabel={`This year (${m.currentYear})`}
      />
      <MetricCard
        icon="fa-location-dot"
        iconClass="icon-teal"
        label="Total Miles"
        value={`${m.totalMiles.toFixed(1)}`}
        sublabel="All tracked trips"
      />
      <MetricCard
        icon="fa-calendar"
        iconClass="icon-purple"
        label="This Month"
        value={`${m.monthMiles.toFixed(1)}`}
        sublabel={`Miles — ${monthName(m.currentMonth)}`}
      />
      <MetricCard
        icon="fa-arrow-trend-up"
        iconClass="icon-green"
        label="Est. Deduction"
        value={`$${m.estDeduction.toFixed(2)}`}
        sublabel={`@ $${settings.mileageRate.toFixed(2)}/mile (${m.currentYear})`}
      />
    </section>
  )
}
