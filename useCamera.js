import { useCallback, useEffect, useRef, useState } from 'react'

const ERRORS = {
  NotAllowedError: ['Camera permission denied', 'Click the camera or lock icon next to the address bar, allow the camera, then press Start Studio again. On Windows, also check Settings, Privacy & security, Camera.'],
  NotFoundError: ['No camera found', 'Connect a webcam or enable the built-in one, then press Start Studio again.'],
  NotReadableError: ['Camera is unavailable', 'Another app may be using it. Close Zoom, Teams or the Camera app, then try again.'],
  SecurityError: ['Camera blocked', 'Your browser settings do not allow this page to use the camera.'],
  Unsupported: ['Camera not supported here', 'Open the app at http://localhost or over HTTPS in a current browser.'],
  Disconnected: ['Camera disconnected', 'The video stopped. Reconnect the camera, then press Start Studio.'],
  Unknown: ['Could not start the camera', 'Press Start Studio to try again.'],
}

const toError = (name) => {
  const [title, message] = ERRORS[name] ?? ERRORS.Unknown
  return { title, message }
}

const stopTracks = (stream) => stream?.getTracks().forEach((track) => track.stop())

const requestStream = (deviceId) =>
  navigator.mediaDevices.getUserMedia({
    audio: false,
    video: {
      width: { ideal: 1280 },
      height: { ideal: 720 },
      ...(deviceId ? { deviceId: { exact: deviceId } } : { facingMode: 'user' }),
    },
  })

// Owns the single webcam stream. status: 'off' | 'starting' | 'live' | 'error'
export default function useCamera() {
  const [status, setStatus] = useState('off')
  const [stream, setStream] = useState(null)
  const [error, setError] = useState(null)
  const [devices, setDevices] = useState([])
  const [deviceId, setDeviceId] = useState('')

  const streamRef = useRef(null)
  const statusRef = useRef('off')
  const deviceRef = useRef('')
  // Every open or stop gets a new number, so late permission answers can be discarded
  const requestRef = useRef(0)

  const changeStatus = useCallback((next) => {
    statusRef.current = next
    setStatus(next)
  }, [])

  const release = useCallback(() => {
    requestRef.current += 1
    stopTracks(streamRef.current)
    streamRef.current = null
    setStream(null)
  }, [])

  const refreshDevices = useCallback(async () => {
    if (!navigator.mediaDevices?.enumerateDevices) return
    const all = await navigator.mediaDevices.enumerateDevices()
    // Before permission is granted browsers hide device ids
    setDevices(all.filter((d) => d.kind === 'videoinput' && d.deviceId))
  }, [])

  const fail = useCallback((name) => {
    release()
    setError(toError(name))
    changeStatus('error')
  }, [release, changeStatus])

  const open = useCallback(async () => {
    release()
    const request = requestRef.current
    setError(null)

    if (!navigator.mediaDevices?.getUserMedia) {
      fail('Unsupported')
      return false
    }
    changeStatus('starting')

    try {
      let next
      try {
        next = await requestStream(deviceRef.current)
      } catch (err) {
        const gone = err.name === 'OverconstrainedError' || err.name === 'NotFoundError'
        if (!gone || !deviceRef.current || request !== requestRef.current) throw err
        // The chosen camera was unplugged: fall back to the default one
        deviceRef.current = ''
        next = await requestStream('')
      }

      if (request !== requestRef.current) {
        stopTracks(next)
        return false
      }

      const [track] = next.getVideoTracks()
      track.addEventListener('ended', () => {
        if (streamRef.current === next) fail('Disconnected')
      })
      deviceRef.current = track.getSettings().deviceId ?? ''
      setDeviceId(deviceRef.current)
      streamRef.current = next
      setStream(next)
      changeStatus('live')
      refreshDevices().catch(() => {})
      return true
    } catch (err) {
      if (request === requestRef.current) fail(err.name)
      return false
    }
  }, [release, fail, changeStatus, refreshDevices])

  const start = useCallback(() => {
    if (statusRef.current === 'starting' || statusRef.current === 'live') return Promise.resolve(false)
    return open()
  }, [open])

  const stop = useCallback(() => {
    release()
    setError(null)
    changeStatus('off')
  }, [release, changeStatus])

  const restart = useCallback(() => {
    if (statusRef.current === 'starting') return Promise.resolve(false)
    return open()
  }, [open])

  const selectDevice = useCallback((id) => {
    deviceRef.current = id
    setDeviceId(id)
    if (statusRef.current !== 'off') return open()
    return Promise.resolve(false)
  }, [open])

  useEffect(() => {
    const media = navigator.mediaDevices
    const onChange = () => refreshDevices().catch(() => {})
    media?.addEventListener?.('devicechange', onChange)
    // Release the camera on refresh, tab close and component unmount
    window.addEventListener('pagehide', stop)
    return () => {
      media?.removeEventListener?.('devicechange', onChange)
      window.removeEventListener('pagehide', stop)
      release()
    }
  }, [refreshDevices, stop, release])

  return { status, stream, error, devices, deviceId, start, stop, restart, selectDevice }
}
