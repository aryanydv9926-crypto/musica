import { Circle, Square } from 'lucide-react'
import CameraStage from './CameraStage.jsx'
import ControlPanel from './ControlPanel.jsx'
import Visualizer from './Visualizer.jsx'
import Panel from './Panel.jsx'
import { useStudio } from './StudioContext.jsx'
import { formatTime } from './sampleData.js'

const WHITE = ['C', 'D', 'E', 'F', 'G', 'A', 'B']
const HAS_SHARP = ['C', 'D', 'F', 'G', 'A']

export default function Studio() {
  const { activeNotes, octave, recording, recordSeconds, toggleRecording } = useStudio()
  const keys = [octave, octave + 1].flatMap((o) => WHITE.map((n) => ({ name: n, id: `${n}${o}` })))
  const lit = new Set(activeNotes.map((n) => n.slice(0, -1)))

  return (
    <div className="studio-layout">
      <CameraStage />
      <ControlPanel />
      <Panel
        title="Keyboard view"
        className="keyboard-panel"
        action={
          <button className={`button ${recording ? 'button-record' : ''}`} onClick={toggleRecording}>
            {recording ? <Square size={14} /> : <Circle size={14} />}
            {recording ? `Stop recording ${formatTime(recordSeconds)}` : 'Record take'}
          </button>
        }
      >
        <div className="keyboard" role="img" aria-label={`Keyboard, active notes: ${activeNotes.join(', ') || 'none'}`}>
          {keys.map((key) => (
            <div key={key.id} className={`key ${lit.has(key.name) && key.id.endsWith(String(octave)) ? 'is-lit' : ''}`}>
              {HAS_SHARP.includes(key.name) && (
                <i style={lit.has(`${key.name}#`) && key.id.endsWith(String(octave)) ? { background: 'var(--cyan)' } : undefined} />
              )}
              <span>{key.id}</span>
            </div>
          ))}
        </div>
      </Panel>
      <Visualizer />
    </div>
  )
}
