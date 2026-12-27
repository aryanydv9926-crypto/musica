import CameraStage from './CameraStage.jsx'
import ControlPanel from './ControlPanel.jsx'
import Visualizer from './Visualizer.jsx'
import Stats from './Stats.jsx'

export default function Dashboard() {
  return (
    <div className="dashboard">
      <Stats />
      <CameraStage />
      <ControlPanel />
      <Visualizer />
    </div>
  )
}
