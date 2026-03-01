const TABS = [
  { id: 'triplog', label: 'Trip Log', icon: 'fa-file-lines' },
  { id: 'manual', label: 'Manual', icon: 'fa-car' },
  { id: 'calendar', label: 'Calendar', icon: 'fa-calendar-days' },
  { id: 'settings', label: 'Settings', icon: 'fa-gear' },
]

export default function TabNav({ activeTab, setActiveTab }) {
  return (
    <nav className="tab-nav" role="tablist" aria-label="App sections">
      {TABS.map((tab) => (
        <button
          key={tab.id}
          role="tab"
          aria-selected={activeTab === tab.id}
          aria-controls={`tab-panel-${tab.id}`}
          className={`tab-btn ${activeTab === tab.id ? 'tab-btn--active' : ''}`}
          onClick={() => setActiveTab(tab.id)}
        >
          <i className={`fas ${tab.icon}`} aria-hidden="true"></i>
          <span>{tab.label}</span>
        </button>
      ))}
    </nav>
  )
}
