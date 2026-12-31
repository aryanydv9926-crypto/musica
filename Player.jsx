import { useEffect, useRef, useState } from 'react'
import { Pause, Play, SkipBack, SkipForward } from 'lucide-react'
import { useStudio } from './StudioContext.jsx'
import { formatTime } from './sampleData.js'

// Plays saved takes and stays on screen while you move between pages
export default function Player({ onNavigate }) {
  const { takes, instrument, tune } = useStudio()
  const [id, setId] = useState(null)
  const [url, setUrl] = useState('')
  const [on, setOn] = useState(false)
  const [time, setTime] = useState(0)
  const audio = useRef(null)
  const found = takes.findIndex((t) => t.id === id)
  const index = Math.max(0, found)
  const take = takes[index]
  const blob = take?.blob

  useEffect(() => {
    setTime(0)
    setOn(false)
    if (!blob) return setUrl('')
    const next = URL.createObjectURL(blob)
    setUrl(next)
    return () => URL.revokeObjectURL(next)
  }, [blob])

  useEffect(() => {
    if (!url) return
    if (on) audio.current.play().catch(() => setOn(false))
    else audio.current.pause()
  }, [on, url])

  const skip = (step) => setId(takes[(index + step + takes.length) % takes.length].id)

  return (
    <div className="player" role="region" aria-label="Player">
      <div className="player-now">
        <div className={`vinyl ${on ? 'is-spinning' : ''}`} aria-hidden="true" />
        <div style={{ minWidth: 0 }}>
          <strong>{take ? take.name : instrument.name}</strong>
          <small>{take ? take.instrument : `${tune.name} tune. No takes yet.`}</small>
        </div>
      </div>
      {take ? (
        <>
          <div className="player-buttons">
            <button className="icon-button" aria-label="Previous take" onClick={() => skip(-1)}><SkipBack size={16} /></button>
            <button className="icon-button" aria-label={on ? 'Pause' : 'Play'} onClick={() => setOn(!on)}>{on ? <Pause size={16} /> : <Play size={16} />}</button>
            <button className="icon-button" aria-label="Next take" onClick={() => skip(1)}><SkipForward size={16} /></button>
          </div>
          <div className="player-seek">
            <span>{formatTime(Math.floor(time))}</span>
            <input type="range" aria-label="Seek" min="0" max={take.seconds || 1} step="0.1" value={time} onChange={(e) => { audio.current.currentTime = Number(e.target.value); setTime(Number(e.target.value)) }} />
            <span>{formatTime(take.seconds)}</span>
          </div>
        </>
      ) : (
        <button className="button" onClick={() => onNavigate('recording')}>Record a take</button>
      )}
      <audio ref={audio} src={url || undefined} onTimeUpdate={(e) => setTime(e.target.currentTime)} onEnded={() => setOn(false)} />
    </div>
  )
}
