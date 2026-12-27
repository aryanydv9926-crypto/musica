import { Contrast, Menu, User } from 'lucide-react'
import { useStudio } from './StudioContext.jsx'

const greeting = () => {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}

export default function TopBar({ title, onMenu, onNavigate }) {
  const { camera, recording, settings, updateSetting } = useStudio()
  const labels = { off: 'Offline', starting: 'Starting camera', live: 'Live', error: 'Camera error' }
  const status = recording ? `${labels[camera.status]}, recording demo` : labels[camera.status]
  const tone = recording ? 'is-recording' : camera.status === 'live' ? 'is-live' : camera.status === 'error' ? 'is-error' : ''
  const nextTheme = settings.theme === 'charcoal' ? 'black' : 'charcoal'

  return (
    <header className="topbar">
      <button className="icon-button menu-button" aria-label="Open menu" onClick={onMenu}>
        <Menu size={20} />
      </button>
      <div className="topbar-title">
        <h1>{title}</h1>
        <p>{greeting()}, welcome back.</p>
      </div>
      <span className={`status ${tone}`} role="status">
        <i aria-hidden="true" />
        <span>{status}</span>
      </span>
      <button
        className="icon-button"
        onClick={() => updateSetting('theme', nextTheme)}
        aria-label={`Switch to ${nextTheme} theme`}
        title={`Switch to ${nextTheme} theme`}
      >
        <Contrast size={18} />
      </button>
      <button className="avatar" aria-label="Profile and settings" onClick={() => onNavigate('settings')}>
        <User size={18} />
      </button>
    </header>
  )
}
