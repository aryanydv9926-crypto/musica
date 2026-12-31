import { useState } from 'react'
import { Check } from 'lucide-react'
import Segmented from './Segmented.jsx'
import InstrumentArt from './InstrumentArt.jsx'
import { useStudio } from './StudioContext.jsx'
import { INSTRUMENTS } from './sampleData.js'

const FAMILIES = ['All', ...new Set(INSTRUMENTS.map((i) => i.family))]

export default function Instruments({ onNavigate }) {
  const [family, setFamily] = useState('All')
  const { instrument, setInstrumentId } = useStudio()
  const shown = INSTRUMENTS.filter((i) => family === 'All' || i.family === family)

  return (
    <div className="stack">
      <div className="toolbar">
        <Segmented label="Instrument family" options={FAMILIES} value={family} onChange={setFamily} />
        <button className="button" onClick={() => onNavigate('studio')}>Open Music Studio</button>
      </div>

      <ul className="instrument-list">
        {shown.map(({ id, name, family: group, detail, gesture }) => {
          const selected = instrument.id === id
          return (
            <li key={id}>
              <button className={`instrument ${selected ? 'is-selected' : ''}`} aria-pressed={selected} onClick={() => setInstrumentId(id)}>
                <InstrumentArt id={id} />
                <span className="instrument-text">
                  <strong>{name}</strong>
                  <span>{detail}</span>
                  <small>{group}. {gesture}</small>
                </span>
                <span className="instrument-check">{selected && <Check size={16} />}</span>
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
