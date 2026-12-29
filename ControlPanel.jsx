import { Pause, Play } from 'lucide-react'
import Panel from './Panel.jsx'
import Slider from './Slider.jsx'
import Segmented from './Segmented.jsx'
import { useStudio } from './StudioContext.jsx'
import { INSTRUMENTS, TUNES } from './sampleData.js'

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

      <label className="field">
        <span>Tune</span>
        <select value={s.tune.id} onChange={(e) => s.setTuneId(e.target.value)}>
          {TUNES.map((t) => (
            <option key={t.id} value={t.id}>{t.name}</option>
          ))}
        </select>
      </label>

      <button className="button button-wide" onClick={s.togglePlay} aria-pressed={s.playing}>
        {s.playing ? <Pause size={16} /> : <Play size={16} />}
        {s.playing ? 'Pause sound' : 'Play sound'}
      </button>
      <p className="hint">Start the studio, then raise your hands to play.</p>
    </Panel>
  )
}
