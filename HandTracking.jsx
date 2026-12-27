import CameraStage from './CameraStage.jsx'
import HandData from './HandData.jsx'
import Panel from './Panel.jsx'
import Toggle from './Toggle.jsx'
import Slider from './Slider.jsx'
import { useStudio } from './StudioContext.jsx'
import { GESTURES } from './sampleData.js'

const HAND_LABEL = { left: 'Left hand', right: 'Right hand', both: 'Both hands' }

export default function HandTracking() {
  const { settings, updateSetting } = useStudio()

  return (
    <div className="two-column">
      <div className="stack">
        <CameraStage />
        <HandData />
        <Panel title="Planned gestures">
          <ul className="gestures">
            {GESTURES.map((g) => (
              <li key={g.hand + g.action}>
                <span className={`tag tag-${g.hand}`}>{HAND_LABEL[g.hand]}</span>
                <strong>{g.action}</strong>
                <span>{g.result}</span>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <Panel title="Tracking display">
        <Toggle label="Mirror preview" hint="Show yourself as in a mirror" checked={settings.mirror} onChange={(v) => updateSetting('mirror', v)} />
        <Toggle label="Hand points" hint="Draw the 21 joints on each hand" checked={settings.landmarks} onChange={(v) => updateSetting('landmarks', v)} />
        <Toggle label="Pitch lanes" hint="Show where each chord and note sits" checked={settings.lanes} onChange={(v) => updateSetting('lanes', v)} />
        <Slider label="Gesture sensitivity" value={settings.sensitivity} onChange={(v) => updateSetting('sensitivity', v)} />
        <Toggle label="Swap left and right" hint="Turn on if your hands are labelled the wrong way round" checked={settings.swapHands} onChange={(v) => updateSetting('swapHands', v)} />
        <p className="hint">Higher sensitivity finds hands more easily but may pick up false ones.</p>
      </Panel>
    </div>
  )
}
