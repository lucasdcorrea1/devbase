import type { Page } from '../types'

const NAV: { id: Page; icon: string; label: string }[] = [
  { id: 'repos',    icon: '⬡',  label: 'Repositórios' },
  { id: 'docker',   icon: '🐳', label: 'Docker' },
  { id: 'expo',     icon: '📱', label: 'Expo' },
  { id: 'settings', icon: '⚙', label: 'Configurações' },
]

interface Props {
  page: Page
  onNavigate: (p: Page) => void
}

export default function Sidebar({ page, onNavigate }: Props) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <span className="brand-icon">◈</span>
        <div>
          <div className="brand-name">DevBase</div>
          <div className="brand-tag">command center</div>
        </div>
      </div>

      <nav>
        {NAV.map(n => (
          <button
            key={n.id}
            className={`nav-item ${page === n.id ? 'active' : ''}`}
            onClick={() => onNavigate(n.id)}
          >
            <span className="nav-icon">{n.icon}</span>
            {n.label}
          </button>
        ))}
      </nav>

      <div className="sidebar-footer">
        <span className="sidebar-version">v1.0.0</span>
      </div>
    </aside>
  )
}
