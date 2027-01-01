import { useEffect, useState } from 'react'
import Sidebar, { NAV_ITEMS } from './Sidebar.jsx'
import TopBar from './TopBar.jsx'
import Welcome from './Welcome.jsx'
import Dashboard from './Dashboard.jsx'
import Studio from './Studio.jsx'
import HandTracking from './HandTracking.jsx'
import Instruments from './Instruments.jsx'
import Recording from './Recording.jsx'
import Settings from './Settings.jsx'
import Videos from './Videos.jsx'
import SongGuide from './SongGuide.jsx'
import Login from './Login.jsx'
import Player from './Player.jsx'
import Practice from './Practice.jsx'

const PAGES = {
  dashboard: Dashboard,
  studio: Studio,
  tracking: HandTracking,
  instruments: Instruments,
  recording: Recording,
  videos: Videos,
  guide: SongGuide,
  practice: Practice,
  settings: Settings,
}

const readHash = () => window.location.hash.replace('#/', '')

export default function App() {
  const [route, setRoute] = useState(readHash)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const onChange = () => {
      setRoute(readHash())
      setMenuOpen(false)
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])

  const navigate = (id) => {
    window.location.hash = `/${id}`
  }

  if (route === 'login') return <Login onNavigate={navigate} />

  if (!PAGES[route]) return <Welcome onEnter={navigate} />

  const Page = PAGES[route]
  const title = NAV_ITEMS.find((item) => item.id === route).label

  return (
    <div className="shell">
      <Sidebar route={route} open={menuOpen} onNavigate={navigate} onClose={() => setMenuOpen(false)} />
      <div className="shell-main">
        <TopBar title={title} onMenu={() => setMenuOpen(true)} onNavigate={navigate} />
        <main className="content">
          <Page onNavigate={navigate} />
        </main>
      </div>
      <Player onNavigate={navigate} />
    </div>
  )
}
