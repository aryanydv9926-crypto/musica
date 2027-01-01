import { useStudio } from './StudioContext.jsx'
import './finger-guide.css'


function Side({ side, title, names, current, footer }) {
  return (
    <div className={`finger-panel finger-${side}`}>
      <h3>{title}</h3>
      <ol>
        {names.map((name, i) => (
          <li key={i} className={name === current ? 'is-on' : ''}>
            <strong>{name}</strong>
            <span>{i + 1} {i ? "fingers" : "finger"}</span>
          </li>
        ))}
      </ol>
      {footer}
    </div>
  )
}

// Side panels over the camera: how many fingers to raise for each chord and note
export default function FingerGuide() {
  const { tune, chord, note, high, playing, settings, updateSetting } = useStudio()
  const on = settings.fingerMode

  const toggle = (
    <button className="finger-toggle" aria-pressed={on} onClick={() => updateSetting('fingerMode', !on)}>
      {on ? 'Close guide' : 'Finger guide'}
    </button>
  )
  if (!on) return toggle

  const shift = high ? Math.max(0, tune.scale.length - 5) : 0
  const played = note.slice(0, -1)
  return (
    <>
      {toggle}
      <Side side="left" title="Left: chords" names={tune.chords.map((c) => c.chord).slice(0, 5)} current={playing ? chord : null} />
      <Side
        side="right"
        title="Right: notes"
        names={tune.scale.slice(shift, shift + 5)}
        current={playing ? played : null}
        footer={tune.scale.length > 5 && <p>{high ? 'High notes' : 'Raise hand for high notes'}</p>}
      />
      {playing && (played || chord !== '-') && <p className="finger-now">{played || chord}</p>}
    </>
  )
}
