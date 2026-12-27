import Panel from './Panel.jsx'
import { useTracking } from './trackingStore.js'
import { FINGERS } from './gestures.js'

function Hand({ side, hand }) {
  const rows = [
    ['Raised fingers', hand ? `${hand.count} of 5` : '-'],
    ['Confidence', hand ? `${hand.confidence}%` : '-'],
    ['Position', hand ? `x ${hand.x}, y ${hand.y}` : '-'],
    ['Thumb to index', hand ? `about ${hand.pinch} cm` : '-'],
    ['Rotation', hand ? `${hand.rotation}°` : '-'],
    ['Movement', hand ? hand.movement : '-'],
  ]

  return (
    <div className={`hand-data hand-data-${side}`}>
      <h3>{side === 'left' ? 'Left hand' : 'Right hand'}</h3>
      <ul className="finger-chips">
        {FINGERS.map((name) => (
          <li key={name} className={hand?.fingers[name] ? 'is-up' : ''}>
            {name}
            <span className="sr-only">{hand?.fingers[name] ? ' raised' : ' lowered'}</span>
          </li>
        ))}
      </ul>
      <dl>
        {rows.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

export default function HandData() {
  const { left, right, count } = useTracking()

  return (
    <Panel title="Live hand data" action={<span className="hint">{count} of 2 hands</span>}>
      <div className="hand-data-grid">
        <Hand side="left" hand={left} />
        <Hand side="right" hand={right} />
      </div>
      <p className="hint">Position runs from 0 to 100, starting at the top left of the preview.</p>
    </Panel>
  )
}
