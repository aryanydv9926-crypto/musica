import { Pause, Play } from 'lucide-react'
import Panel from './Panel.jsx'
import Slider from './Slider.jsx'
import Segmented from './Segmented.jsx'
import { useStudio } from './StudioContext.jsx'
import { INSTRUMENTS } from './sampleData.js'

export default function ControlPanel() {
  const s = useStudio()

  return (
    <Panel title="Music controls" className="controls">
      <div className="readout">
        <div>
          <span>Note</span>
          <strong>{s.note}</strong>
        </div>
        <div>
          <span>Chord</span>
          <strong>{s.chord}</strong>
        </div>
      </div>

      <div className="field">
        <span>Octave</span>
        <Segmented label="Octave" options={[2, 3, 4, 5, 6]} value={s.octave} onChange={s.setOctave} />
      </div>

      <Slider label="Volume" value={s.volume} onChange={s.setVolume} />

      <label className="field">
        <span>Instrument</span>
        <select value={s.instrument.id} onChange={(e) => s.setInstrumentId(e.target.value)}>
          {INSTRUMENTS.map((i) => (
            <option key={i.id} value={i.id}>{i.name}</option>
          ))}
        </select>
      </label>

      <button className="button button-wide" onClick={s.togglePlay} aria-pressed={s.playing}>
        {s.playing ? <Pause size={16} /> : <Play size={16} />}
        {s.playing ? 'Pause preview' : 'Play preview'}
      </button>
      <p className="hint">Visual preview only. Sound arrives in a later phase.</p>
    </Panel>
  )
}
