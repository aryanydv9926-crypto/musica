import CameraStage from './CameraStage.jsx'
import ControlPanel from './ControlPanel.jsx'
import Visualizer from './Visualizer.jsx'
import Stats from './Stats.jsx'
import { useStudio } from './StudioContext.jsx'

export default function Dashboard({ onNavigate }) {
  const { instrument, tune, running, playing } = useStudio()

  return (
    <div className="dashboard">
      <section className="feature">
        <div className={`vinyl ${running && playing ? 'is-spinning' : ''}`} aria-hidden="true" />
        <div>
          <h2>{instrument.name}</h2>
          <p>{instrument.detail} Tune: {tune.name}.</p>
          <button className="button button-primary button-large" onClick={() => onNavigate('studio')}>Open Music Studio</button>
        </div>
      </section>
      <Stats />
      <CameraStage />
      <ControlPanel />
      <Visualizer />
    </div>
  )
}
