import { Disc3, GraduationCap, Hand, LayoutDashboard, Piano, Settings, Target, SlidersHorizontal, Users, Video, X } from 'lucide-react'
import Logo from './Logo.jsx'

export const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'studio', label: 'Music Studio', icon: SlidersHorizontal },
  { id: 'tracking', label: 'Hand Tracking', icon: Hand },
  { id: 'guide', label: 'Song Guide', icon: GraduationCap },
  { id: 'practice', label: 'Practice', icon: Target },
  { id: 'instruments', label: 'Instruments', icon: Piano },
  { id: 'recording', label: 'Recording Studio', icon: Disc3 },
  { id: 'duet', label: 'Duet', icon: Users },
  { id: 'videos', label: 'My Videos', icon: Video },
  { id: 'settings', label: 'Settings', icon: Settings },
]

export default function Sidebar({ route, open, onNavigate, onClose }) {
  return (
    <>
      {open && <button className="scrim" aria-label="Close menu" onClick={onClose} />}
      <aside className={`sidebar ${open ? 'is-open' : ''}`}>
        <div className="sidebar-head">
          <button className="logo-button" onClick={() => onNavigate('welcome')} title="Back to welcome screen">
            <Logo />
          </button>
          <button className="icon-button sidebar-close" aria-label="Close menu" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <nav aria-label="Main">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              className={`nav-item ${route === id ? 'is-active' : ''}`}
              aria-current={route === id ? 'page' : undefined}
              onClick={() => {
                onNavigate(id)
                onClose()
              }}
            >
              <Icon size={18} />
              {label}
            </button>
          ))}
        </nav>

        <p className="sidebar-note">
          Recordings include camera video. When you are logged in, they are saved to your account.
        </p>
      </aside>
    </>
  )
}
