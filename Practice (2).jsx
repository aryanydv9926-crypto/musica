import { useEffect, useState } from 'react'
import CameraStage from './CameraStage.jsx'
import Panel from './Panel.jsx'
import Segmented from './Segmented.jsx'
import { useStudio } from './StudioContext.jsx'
import './practice.css'

const HOLD = 700 // milliseconds the right note must be held

export default function Practice() {
  const s = useStudio()
  const [mode, setMode] = useState('notes')
  const [step, setStep] = useState(0)

  const notes = mode === 'notes'
  // Positions from low hand to high hand
  const ladder = notes ? s.tune.scale : s.tune.chords.map((c) => c.chord)
  // Notes go up the scale and back down; chords follow the tune's loop
  const lesson = notes ? [...ladder, ...ladder.slice(1, -1).reverse()] : ladder
  const target = lesson[step % lesson.length]
  const next = lesson[(step + 1) % lesson.length]
  const current = notes ? s.note.slice(0, -1) : s.chord
  const matched = current === target
  const hand = notes ? 'right' : 'left'

  useEffect(() => setStep(0), [mode, s.tune.id])

  // Practice teaches hand height, so switch the finger guide off here
  useEffect(() => {
    if (s.settings.fingerMode) s.updateSetting('fingerMode', false)
  }, [s.settings.fingerMode])

  useEffect(() => {
    if (!matched) return
    const timer = setTimeout(() => setStep((n) => n + 1), HOLD)
    return () => clearTimeout(timer)
  }, [matched, step])

  let message = 'Press Start Studio and allow the camera.'
  if (s.running && !s.playing) message = 'Sound is paused. Open Music Studio and press Play sound.'
  else if (s.running) message = matched ? 'Correct. Hold it there.' : `Move your ${hand} hand to ${target}. Keep at least one finger raised.`

  return (
    <div className="practice">
      <div className="stack">
        <Segmented label="What to practise" options={['notes', 'chords']} value={mode} onChange={setMode} />
        <Panel title={`${s.tune.name} with ${s.instrument.name}`}>
          <p className="practice-label">Play now with your {hand} hand</p>
          <p className={`practice-target ${matched ? 'is-matched' : ''}`}>{target}</p>
          <p role="status">{message}</p>
          <p className="hint">Next: {next}. Correct so far: {step}.</p>
          <button className="button" onClick={() => setStep(0)}>Start again</button>
        </Panel>
        <Panel title="Hand height">
          <ol className="practice-ladder">
            {ladder.map((name, i) => (
              <li key={i} className={`${name === target ? 'is-target' : ''} ${name === current ? 'is-here' : ''}`}>
                <strong>{name}</strong>
                <span>{name === current ? 'Your hand' : name === target ? 'Go here' : ''}</span>
              </li>
            )).reverse()}
          </ol>
          <p className="hint">Top is a high hand, bottom is a low hand.</p>
        </Panel>
      </div>
      <CameraStage />
    </div>
  )
}
