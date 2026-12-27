import { useTracking } from './trackingStore.js'

export default function HandStatus({ side }) {
  const hand = useTracking()[side]

  return (
    <div className={`hand-status hand-status-${side} ${hand ? 'is-on' : ''}`}>
      <i aria-hidden="true" />
      <div>
        <strong>{side === 'left' ? 'Left hand' : 'Right hand'}: {hand ? 'detected' : 'not detected'}</strong>
        <small>
          {hand
            ? `${hand.count} ${hand.count === 1 ? 'finger' : 'fingers'}, ${hand.confidence}% confidence`
            : side === 'left' ? 'Will control chords' : 'Will control melody and volume'}
        </small>
        <small>{hand ? `Position x ${hand.x}, y ${hand.y}` : '\u00a0'}</small>
      </div>
    </div>
  )
}
