export default function Header() {
  return (
    <header className="app-header" role="banner">
      <div className="header-inner">
        <div className="header-logo">
          <span className="logo-wave" aria-hidden="true">
            <i className="fas fa-water"></i>
          </span>
          <div className="header-titles">
            <div className="header-brand">
              <span className="brand-wadia">WADIA</span>
              <span className="brand-tracker">MileageTracker</span>
            </div>
            <p className="header-subtitle">Work mileage calculator for tax purposes</p>
          </div>
        </div>
      </div>
    </header>
  )
}
