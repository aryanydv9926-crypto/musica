import { useEffect, useRef, useState } from 'react'
import { Check } from 'lucide-react'
import Segmented from './Segmented.jsx'
import InstrumentArt from './InstrumentArt.jsx'
import { useStudio } from './StudioContext.jsx'
import { unlockAudio, playSound } from './audio.js'
import { INSTRUMENTS } from './sampleData.js'

const FAMILIES = ['All', ...new Set(INSTRUMENTS.map((i) => i.family))]

export default function Instruments({ onNavigate }) {
  const [family, setFamily] = useState('All')
  const { instrument, setInstrumentId, running } = useStudio()
  const timers = useRef([])
  const quiet = () => timers.current.forEach(clearTimeout)
  useEffect(() => quiet, [])

  // Pick an instrument and hear three of its notes
  const choose = (id) => {
    setInstrumentId(id)
    if (running) return // the studio is already making sound
    unlockAudio()
    quiet()
    timers.current = ['C', 'E', 'G', null].map((note, n) =>
      setTimeout(() => playSound({ note, octave: 4, instrument: id, volume: 0.6 }), n === 3 ? 1200 : n * 220),
    )
  }
  const shown = INSTRUMENTS.filter((i) => family === 'All' || i.family === family)

  return (
    <div className="stack">
      <div className="toolbar">
        <Segmented label="Instrument family" options={FAMILIES} value={family} onChange={setFamily} />
        <button className="button" onClick={() => onNavigate('studio')}>Open Music Studio</button>
      </div>

      <p className="hint">Tap a card to choose the instrument and hear it.</p>

      <ul className="sleeves">
        {shown.map(({ id, name, family: group, detail, gesture }) => {
          const selected = instrument.id === id
          return (
            <li key={id}>
              <button className={`sleeve sleeve-${id}`} aria-pressed={selected} onClick={() => choose(id)}>
                <span className="sleeve-face">
                  <InstrumentArt id={id} />
                  <span className="sleeve-family">{group}</span>
                  {selected && <span className="sleeve-check"><Check size={16} /> Selected</span>}
                </span>
                <span className="sleeve-text">
                  <strong>{name}</strong>
                  <span>{detail}</span>
                  <small>{gesture}</small>
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
