import Panel from './Panel.jsx'
import Toggle from './Toggle.jsx'
import Slider from './Slider.jsx'
import Segmented from './Segmented.jsx'
import CameraSelect from './CameraSelect.jsx'
import { useStudio } from './StudioContext.jsx'
import { INSTRUMENTS } from './sampleData.js'

export default function Settings() {
  const { camera, settings, updateSetting, volume, setVolume, instrument, setInstrumentId } = useStudio()

  return (
    <div className="settings">
      <Panel title="Appearance">
        <div className="field">
          <span>Background</span>
          <Segmented label="Background" options={['charcoal', 'black']} value={settings.theme} onChange={(v) => updateSetting('theme', v)} />
        </div>
        <Toggle label="Animations" hint="Waveform, bars and pulsing effects" checked={settings.motion} onChange={(v) => updateSetting('motion', v)} />
      </Panel>

      <Panel title="Sound defaults">
        <Slider label="Volume" value={volume} onChange={setVolume} />
        <label className="field">
          <span>Instrument</span>
          <select value={instrument.id} onChange={(e) => setInstrumentId(e.target.value)}>
            {INSTRUMENTS.map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}
          </select>
        </label>
      </Panel>

      <Panel title="Camera">
        <Toggle label="Mirror preview" hint="Show yourself as in a mirror" checked={settings.mirror} onChange={(v) => updateSetting('mirror', v)} />
        <CameraSelect />
        {camera.error && <p className="camera-error-text" role="alert"><strong>{camera.error.title}.</strong> {camera.error.message}</p>}
        <p className="hint">
          {camera.status === 'live' ? 'Camera is on.' : 'Camera is off.'} Press Start Studio to allow access.
          A camera list appears when more than one is found. Settings reset when you reload.
        </p>
      </Panel>
    </div>
  )
}
