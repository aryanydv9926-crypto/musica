import { useEffect, useState } from 'react'
import { Circle, Pause, Play, Square, Trash2 } from 'lucide-react'
import Account from './Account.jsx'
import Panel from './Panel.jsx'
import Visualizer from './Visualizer.jsx'
import { useStudio } from './StudioContext.jsx'
import { formatTime } from './sampleData.js'
import { setBackingSong, setVoiceDelay } from './audio.js'

export default function Recording() {
  const { recording, recordSeconds, toggleRecording, takes, deleteTake, instrument } = useStudio()
  const [current, setCurrent] = useState(null)
  const [url, setUrl] = useState(null)
  const [songNote, setSongNote] = useState('')
  const [delay, setDelay] = useState(150)

  // Forget the song when leaving this page, so it never plays unexpectedly
  useEffect(() => () => { setBackingSong(null) }, [])

  const chooseSong = async (e) => {
    const file = e.target.files[0]
    setSongNote(file ? 'Loading the song…' : '')
    try {
      await setBackingSong(file)
      if (file) setSongNote('Ready. The song starts when you press record.')
    } catch {
      setSongNote('Could not read this file. Try an MP3 or WAV.')
    }
  }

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

      <Panel title="Sing along">
        <label>Backing song <input type="file" accept="audio/*" onChange={chooseSong} disabled={recording} /></label>
        {songNote && <p className="hint" role="status">{songNote}</p>}
        <label>
          Voice timing: {delay} ms
          <input type="range" min="0" max="500" step="10" value={delay} onChange={(e) => { setDelay(Number(e.target.value)); setVoiceDelay(Number(e.target.value) / 1000) }} />
        </label>
        <p className="hint">Wear headphones. If your voice sounds late in a take, raise the number. If it sounds early, lower it.</p>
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
