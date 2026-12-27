import { useEffect } from 'react'

// Shows a MediaStream. The stream itself is owned and stopped by useCamera.
export default function CameraFeed({ stream, mirrored, onReady, videoRef }) {
  useEffect(() => {
    const video = videoRef.current
    video.srcObject = stream
    return () => {
      video.srcObject = null
    }
  }, [stream, videoRef])

  return (
    <video
      ref={videoRef}
      className={`camera-feed ${mirrored ? 'is-mirrored' : ''}`}
      autoPlay
      muted
      playsInline
      onPlaying={() => onReady(stream)}
      aria-label="Live camera preview"
    />
  )
}
