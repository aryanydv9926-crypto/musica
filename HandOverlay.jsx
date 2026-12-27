import { useRef } from 'react'
import { LoaderCircle, RotateCw, TriangleAlert } from 'lucide-react'
import useHandTracking from './useHandTracking.js'
import { retryModel, useTracking } from './trackingStore.js'

// Mounted only while the video is playing, which starts and stops the processing loop
export default function HandOverlay({ videoRef, settings }) {
  const canvasRef = useRef(null)
  const { model, count } = useTracking()
  useHandTracking(videoRef, canvasRef, settings)

  return (
    <>
      <canvas ref={canvasRef} className="hand-overlay" aria-hidden="true" />
      {model === 'loading' && (
        <p className="tracking-note" role="status">
          <LoaderCircle size={14} className="spinner" /> Loading hand tracking
        </p>
      )}
      {model === 'ready' && count === 0 && <p className="tracking-note">Show your hands to the camera</p>}
      {model === 'error' && (
        <div className="tracking-error" role="alert">
          <TriangleAlert size={22} className="error-icon" />
          <strong>Hand tracking could not run</strong>
          <span>Check your internet connection for the model download. Your camera still works.</span>
          <button className="button" onClick={retryModel}>
            <RotateCw size={14} /> Try again
          </button>
        </div>
      )}
    </>
  )
}
