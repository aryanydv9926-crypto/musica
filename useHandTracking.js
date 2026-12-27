import { useEffect, useRef } from 'react'
import { getHandLandmarker, releaseHandLandmarker } from './handLandmarker.js'
import { createMemory, readHands } from './readHands.js'
import { drawHands } from './drawHands.js'
import { clearHands, publish, useTracking } from './trackingStore.js'

const PUBLISH_EVERY = 100 // ms: the canvas draws every frame, React text updates 10 times a second

// Higher sensitivity accepts weaker detections
const confidenceFor = (sensitivity) => Math.round((0.8 - sensitivity * 0.005) * 100) / 100

export default function useHandTracking(videoRef, canvasRef, settings) {
  const { attempt } = useTracking()
  const settingsRef = useRef(settings)

  useEffect(() => {
    settingsRef.current = settings
  }, [settings])

  useEffect(() => {
    let cancelled = false
    let frame = 0
    const canvas = canvasRef.current
    const memory = createMemory()

    publish({ model: 'loading' })

    const fail = (err) => {
      console.warn('Hand tracking stopped:', err)
      releaseHandLandmarker()
      clearHands()
      publish({ model: 'error' })
    }

    getHandLandmarker().then((landmarker) => {
      if (cancelled) return
      publish({ model: 'ready' })
      let lastVideoTime = -1
      let lastPublish = 0

      const tick = (now) => {
        const video = videoRef.current
        try {
          const { sensitivity, mirror, landmarks, swapHands } = settingsRef.current
          const value = confidenceFor(sensitivity)
          // setOptions rebuilds the model graph, so only call it for a real change (0.5 is the default)
          if (value !== (landmarker.appliedConfidence ?? 0.5)) {
            landmarker.appliedConfidence = value
            landmarker.setOptions({ minHandDetectionConfidence: value, minHandPresenceConfidence: value }).catch(() => {})
          }

          // Only run the model when the camera has delivered a new frame
          if (video && video.readyState >= 2 && video.currentTime !== lastVideoTime) {
            lastVideoTime = video.currentTime
            const result = landmarker.detectForVideo(video, now)
            const view = { width: video.videoWidth, height: video.videoHeight, mirrored: mirror }
            const hands = readHands(result, view, memory, now, swapHands)
            drawHands(canvas, video, hands, landmarks)

            if (now - lastPublish >= PUBLISH_EVERY) {
              lastPublish = now
              publish({
                count: result.landmarks.length,
                left: hands.left?.summary ?? null,
                right: hands.right?.summary ?? null,
              })
            }
          }
        } catch (err) {
          fail(err)
          return
        }
        frame = requestAnimationFrame(tick)
      }
      frame = requestAnimationFrame(tick)
    }).catch((err) => {
      if (!cancelled) fail(err)
    })

    return () => {
      cancelled = true
      cancelAnimationFrame(frame)
      canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height)
      clearHands()
    }
  }, [videoRef, canvasRef, attempt])
}
