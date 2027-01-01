import { useRef, useState } from 'react'
import { CameraOff, LoaderCircle, Play, RotateCw, Square, TriangleAlert } from 'lucide-react'
import CameraFeed from './CameraFeed.jsx'
import CameraSelect from './CameraSelect.jsx'
import FingerGuide from './FingerGuide.jsx'
import HandOverlay from './HandOverlay.jsx'
import HandStatus from './HandStatus.jsx'
import HandSkeleton from './HandSkeleton.jsx'
import { useStudio } from './StudioContext.jsx'


function Lanes({ side, items, active }) {
  return (
    <ol className={`lanes lanes-${side}`} aria-hidden="true">
      {items.map((item) => (
        <li key={item} className={item === active ? 'is-hit' : ''}>{item}</li>
      ))}
    </ol>
  )
}

export default function CameraStage() {
  const { camera, running, playing, start, stop, chord, note, settings, tune } = useStudio()
  const [readyStream, setReadyStream] = useState(null)
  const videoRef = useRef(null)

  const { status, stream, error } = camera
  const showVideo = Boolean(stream) && readyStream === stream
  const loading = status === 'starting' || (status === 'live' && !showVideo)
  const active = status === 'starting' || status === 'live'

  return (
    <section className="panel stage-panel">
      <div className={`stage ${showVideo ? 'is-video' : ''}`}>
        {stream && <CameraFeed videoRef={videoRef} stream={stream} mirrored={settings.mirror} onReady={setReadyStream} />}

        {!showVideo && (
          <div className={`stage-view ${settings.mirror ? '' : 'is-flipped'}`}>
            {['left', 'right'].map((side) => (
              <div key={side} className={`zone zone-${side}`}>
                <HandSkeleton side={side} showPoints={settings.landmarks} />
              </div>
            ))}
          </div>
        )}

        {showVideo && <HandOverlay videoRef={videoRef} settings={settings} />}

        {showVideo && <FingerGuide />}

        {settings.lanes && !settings.fingerMode && (
          <>
            <Lanes side="left" items={[...new Set(tune.chords.map((c) => c.chord))].reverse()} active={playing ? chord : null} />
            <Lanes side="right" items={[...tune.scale].reverse()} active={playing ? note.slice(0, -1) : null} />
          </>
        )}

        <span className={`camera-badge ${running ? 'is-on' : ''}`}>
          <i aria-hidden="true" /> Camera {running ? 'on' : 'off'}
        </span>

        {showVideo ? (
          playing && !settings.fingerMode && <p className="stage-demo">Demo notes: <strong>{note}</strong> over {chord}</p>
        ) : (
          <div className="stage-message" role={status === 'error' ? 'alert' : 'status'}>
            {loading ? (
              <>
                <LoaderCircle size={34} className="spinner" />
                <strong>Starting camera</strong>
                <span>If your browser asks, choose Allow.</span>
              </>
            ) : error ? (
              <>
                <TriangleAlert size={30} className="error-icon" />
                <strong>{error.title}</strong>
                <span>{error.message}</span>
              </>
            ) : (
              <>
                <CameraOff size={30} />
                <strong>Camera is off</strong>
                <span>Press Start Studio to see yourself here.</span>
              </>
            )}
          </div>
        )}
      </div>

      <div className="stage-bar">
        <HandStatus side="left" />
        <div className="stage-actions">
          <button className="button button-primary" onClick={start} disabled={active}>
            <Play size={16} /> Start Studio
          </button>
          <button className="button" onClick={stop} disabled={!active}>
            <Square size={14} /> Stop Studio
          </button>
        </div>
        <HandStatus side="right" />
      </div>

      <div className="camera-row">
        <CameraSelect />
        <button className="button" onClick={camera.restart} disabled={status === 'off' || status === 'starting'}>
          <RotateCw size={14} /> Restart camera
        </button>
      </div>
    </section>
  )
}
