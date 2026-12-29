import { useEffect, useState } from 'react'
import { Circle, Pause, Play, Square, Trash2 } from 'lucide-react'
import Account from './Account.jsx'
import Panel from './Panel.jsx'
import Visualizer from './Visualizer.jsx'
import { useStudio } from './StudioContext.jsx'
import { formatTime } from './sampleData.js'

export default function Recording() {
  const { recording, recordSeconds, toggleRecording, takes, deleteTake, instrument } = useStudio()
  const [current, setCurrent] = useState(null)
  const [url, setUrl] = useState(null)

  const active = takes.find((t) => t.id === current)

  useEffect(() => {
    if (!active) return
    const next = URL.createObjectURL(active.blob)
    setUrl(next)
    return () => {
      URL.revokeObjectURL(next)
      setUrl(null)
    }
  }, [active])

  const togglePlayback = (id) => setCurrent(current === id ? null : id)

  return (
    <div className="stack">
      <Account />
      <Panel className="recorder">
        <button className={`record-button ${recording ? 'is-recording' : ''}`} onClick={toggleRecording} aria-label={recording ? 'Stop recording' : 'Start recording'}>
          {recording ? <Square size={28} /> : <Circle size={28} />}
        </button>
        <div>
          <strong className="record-time">{formatTime(recordSeconds)}</strong>
          <p>{recording ? `Recording with ${instrument.name}` : 'Press record to save a take.'}</p>
        </div>
      </Panel>

      <Visualizer />

      <Panel title="Takes">
        {takes.length === 0 ? (
          <p className="empty">No takes yet. Press record to make one.</p>
        ) : (
          <ul className="takes">
            {takes.map((take) => {
              const on = current === take.id
              return (
                <li key={take.id}>
                  <button className="icon-button" onClick={() => togglePlayback(take.id)} aria-label={`${on ? 'Stop' : 'Play'} ${take.name}`}>
                    {on ? <Pause size={16} /> : <Play size={16} />}
                  </button>
                  <div className="take-info">
                    <strong>{take.name}</strong>
                    <small>{take.instrument}, {take.date}</small>
                    {on && url && (take.blob.type.startsWith('video') ? (
                      <video src={url} controls autoPlay playsInline style={{ width: '100%', maxWidth: 360 }} />
                    ) : (
                      <audio src={url} controls autoPlay />
                    ))}
                  </div>
                  <span className="take-time">{formatTime(take.seconds)}</span>
                  <button className="icon-button" onClick={() => deleteTake(take.id)} aria-label={`Delete ${take.name}`}>
                    <Trash2 size={16} />
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </Panel>
    </div>
  )
}
