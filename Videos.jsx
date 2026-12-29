import { useEffect, useState } from 'react'
import { Circle, Download, Square, Trash2 } from 'lucide-react'
import CameraStage from './CameraStage.jsx'
import Panel from './Panel.jsx'
import { useStudio } from './StudioContext.jsx'
import { formatTime } from './sampleData.js'
import './login.css'

function VideoCard({ take, onDelete }) {
  const [url, setUrl] = useState('')

  useEffect(() => {
    const next = URL.createObjectURL(take.blob)
    setUrl(next)
    return () => URL.revokeObjectURL(next)
  }, [take.blob])

  const ext = take.blob.type.includes('mp4') ? 'mp4' : 'webm'

  return (
    <li>
      <video src={url || undefined} controls playsInline preload="metadata" />
      <div>
        <strong>{take.name}</strong>
        <small>{take.instrument}, {take.date}, {formatTime(take.seconds)}</small>
      </div>
      <a className="icon-button" href={url} download={`take-${take.id}.${ext}`} aria-label={`Download ${take.name}`}><Download size={16} /></a>
      <button className="icon-button" aria-label={`Delete ${take.name}`} onClick={() => window.confirm('Delete this video?') && onDelete(take.id)}><Trash2 size={16} /></button>
    </li>
  )
}

export default function Videos() {
  const { running, recording, recordSeconds, toggleRecording, takes, deleteTake } = useStudio()
  const videos = takes.filter((t) => t.blob.type.startsWith('video'))

  return (
    <div className="stack">
      <CameraStage />
      <button className="button button-record button-large" onClick={toggleRecording} disabled={!running && !recording}>
        {recording ? <Square size={16} /> : <Circle size={16} />}
        {recording ? `Stop recording (${formatTime(recordSeconds)})` : running ? 'Record video' : 'Start Studio to record'}
      </button>
      <Panel title="My videos">
        {videos.length === 0 ? (
          <p className="empty">No videos yet. Start Studio, then press Record video.</p>
        ) : (
          <ul className="video-grid">
            {videos.map((t) => <VideoCard key={t.id} take={t} onDelete={deleteTake} />)}
          </ul>
        )}
      </Panel>
    </div>
  )
}
