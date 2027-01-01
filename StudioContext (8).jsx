import { createContext, useContext, useEffect, useRef, useState } from 'react'
import useCamera from './useCamera.js'
import { releaseHandLandmarker } from './handLandmarker.js'
import { resetTracking, useTracking } from './trackingStore.js'
import { INSTRUMENTS, TUNES } from './sampleData.js'

import { unlockAudio, playSound, startCapture, stopCapture } from './audio.js'
import { loadTakes, saveTake, removeTake, loadPref, savePref } from './storage.js'

// Higher hand (smaller y) picks a later item
const pick = (list, y) => list[Math.min(list.length - 1, Math.max(0, Math.floor(((100 - y) / 100) * list.length)))]

const StudioContext = createContext(null)

export function StudioProvider({ children }) {
  const camera = useCamera()
  const running = camera.status === 'live'
  const [playing, setPlaying] = useState(false)
  const [seconds, setSeconds] = useState(0)
  const { left, right } = useTracking()
  const [octave, setOctave] = useState(() => loadPref('octave', 4))
  const [volume, setVolume] = useState(() => loadPref('volume', 72))
  const [instrumentId, setInstrumentId] = useState(() => loadPref('instrument', 'synth'))
  const [tuneId, setTuneId] = useState(() => loadPref('tune', 'dreamy'))
  // The tune made by Song Guide is listed after the built-in ones
  const [songTune, setSongTune] = useState(() => loadPref('songTune', null))
  const tunes = songTune ? [...TUNES, songTune] : TUNES
  const tune = tunes.find((t) => t.id === tuneId) ?? TUNES[0]
  const [takes, setTakes] = useState([])
  const [recording, setRecording] = useState(false)
  const [recordSeconds, setRecordSeconds] = useState(0)
  const [settings, setSettings] = useState(() => ({
    theme: 'charcoal',
    mirror: true,
    landmarks: true,
    lanes: true,
    motion: true,
    sensitivity: 60,
    swapHands: false,
    ...loadPref('settings', {}),
  }))

  useEffect(() => {
    if (!running) return
    const id = setInterval(() => setSeconds((s) => s + 1), 1000)
    return () => clearInterval(id)
  }, [running])

  // Free the model when the camera is off; keep it through restarts and camera switches
  useEffect(() => {
    if (camera.status === 'off' || camera.status === 'error') {
      releaseHandLandmarker()
      resetTracking()
    }
  }, [camera.status])

  useEffect(() => {
    if (camera.status === 'error') setPlaying(false)
  }, [camera.status])

  useEffect(() => {
    if (!recording) return
    const id = setInterval(() => setRecordSeconds((s) => s + 1), 1000)
    return () => clearInterval(id)
  }, [recording])

  useEffect(() => {
    document.documentElement.dataset.theme = settings.theme
    document.documentElement.dataset.motion = settings.motion ? 'on' : 'off'
  }, [settings.theme, settings.motion])

  useEffect(() => {
    loadTakes().then(setTakes).catch(() => {})
  }, [])

  useEffect(() => {
    savePref('octave', octave)
    savePref('volume', volume)
    savePref('instrument', instrumentId)
    savePref('tune', tuneId)
    savePref('songTune', songTune)
    savePref('settings', settings)
  }, [octave, volume, instrumentId, tuneId, songTune, settings])

  const live = running && playing
  // Finger guide: the number of raised fingers picks the note or chord
  const fingers = settings.fingerMode
  const high = Boolean(right) && right.y < 45
  const shift = high ? Math.max(0, tune.scale.length - 5) : 0
  const melodyNote = live && right && right.count > 0
    ? (fingers ? tune.scale.slice(shift, shift + 5)[right.count - 1] ?? null : pick(tune.scale, right.y))
    : null
  const chordStep = live && left && left.count > 0
    ? (fingers ? tune.chords[left.count - 1] ?? null : pick(tune.chords, left.y))
    : null
  // Pinch distance in cm scales the volume slider
  const pinch = right && !fingers ? Math.min(1, Math.max(0.15, right.pinch / 10)) : 1

  useEffect(() => {
    playSound({ note: melodyNote, chord: chordStep?.notes, octave, instrument: instrumentId, volume: (volume / 100) * pinch })
  }, [melodyNote, chordStep, octave, instrumentId, volume, pinch])

  const start = async () => {
    unlockAudio()
    if (camera.status === 'starting' || running) return
    setSeconds(0)
    if (await camera.start()) setPlaying(true)
  }

  const stop = () => {
    camera.stop()
    setPlaying(false)
  }

  // Ignores extra clicks while the microphone permission box is open
  const opening = useRef(false)
  // video is an optional picture to record in place of the plain camera (used by Duet)
  const toggleRecording = async (video) => {
    if (opening.current) return
    if (!recording) {
      opening.current = true
      setRecordSeconds(0)
      try {
        const voiceOn = await startCapture(video instanceof MediaStream ? video : camera.stream)
        setRecording(true)
        if (!voiceOn) alert('Microphone not available, so your voice is not being recorded. Allow the microphone and record again.')
      } finally {
        opening.current = false
      }
      return
    }
    setRecording(false)
    const take = {
      id: Date.now(),
      name: `Take ${new Date().toLocaleTimeString()}`,
      instrument: INSTRUMENTS.find((i) => i.id === instrumentId).name,
      seconds: recordSeconds,
      date: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
      blob: await stopCapture(),
    }
    setTakes((list) => [take, ...list])
    saveTake(take).catch(() => alert('Could not save this take. Check your connection and storage setup.'))
  }

  const value = {
    camera,
    running,
    playing,
    high,
    seconds,
    start,
    stop,
    togglePlay: () => {
      unlockAudio()
      setPlaying((p) => !p)
    },
    chord: chordStep?.chord ?? '-',
    note: melodyNote ? `${melodyNote}${octave}` : '-',
    activeNotes: [melodyNote, ...(chordStep?.notes ?? [])].filter(Boolean).map((n) => `${n}${octave}`),
    octave,
    setOctave,
    volume,
    setVolume,
    instrument: INSTRUMENTS.find((i) => i.id === instrumentId),
    setInstrumentId,
    tune,
    setTuneId,
    tunes,
    setSongTune,
    takes,
    deleteTake: (id) => {
      setTakes((list) => list.filter((t) => t.id !== id))
      removeTake(id).catch(() => {})
    },
    recording,
    recordSeconds,
    toggleRecording,
    settings,
    updateSetting: (key, val) => setSettings((s) => ({ ...s, [key]: val })),
  }

  return <StudioContext.Provider value={value}>{children}</StudioContext.Provider>
}

export const useStudio = () => useContext(StudioContext)
