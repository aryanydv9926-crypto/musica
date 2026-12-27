import { useTracking } from './trackingStore.js'
import { useStudio } from './StudioContext.jsx'
import { formatTime } from './sampleData.js'

export default function Stats() {
  const s = useStudio()
  const tracking = useTracking()
  const hands = { loading: 'Loading model', error: 'Unavailable' }[tracking.model] ?? `${tracking.count} of 2`
  const items = [
    ['Detected hands', hands],
    ['Active notes', s.activeNotes.join(' ') || 'None'],
    ['Instrument', s.instrument.name],
    ['Session time', formatTime(s.seconds)],
  ]

  return (
    <dl className="panel stats">
      {items.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  )
}
