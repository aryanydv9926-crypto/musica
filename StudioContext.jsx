import { createContext, useContext, useEffect, useState } from 'react'
import useCamera from './useCamera.js'
import { releaseHandLandmarker } from './handLandmarker.js'
import { resetTracking } from './trackingStore.js'
import { INSTRUMENTS, PROGRESSION, SAMPLE_TAKES } from './sampleData.js'

const StudioContext = createContext(null)

export function StudioProvider({ children }) {
  const camera = useCamera()
  const running = camera.status === 'live'
  const [playing, setPlaying] = useState(false)
  const [seconds, setSeconds] = useState(0)
  const [step, setStep] = useState(0)
  const [octave, setOctave] = useState(4)
  const [volume, setVolume] = useState(72)
  const [instrumentId, setInstrumentId] = useState('synth')
  const [takes, setTakes] = useState(SAMPLE_TAKES)
  const [recording, setRecording] = useState(false)
  const [recordSeconds, setRecordSeconds] = useState(0)
  const [settings, setSettings] = useState({
    theme: 'charcoal',
    mirror: true,
    landmarks: true,
    lanes: true,
    motion: true,
    sensitivity: 60,
    swapHands: false,
  })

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
    if (!playing) return
    const id = setInterval(() => setStep((s) => s + 1), 900)
    return () => clearInterval(id)
  }, [playing])

  useEffect(() => {
    if (!recording) return
    const id = setInterval(() => setRecordSeconds((s) => s + 1), 1000)
    return () => clearInterval(id)
  }, [recording])

  useEffect(() => {
    document.documentElement.dataset.theme = settings.theme
    document.documentElement.dataset.motion = settings.motion ? 'on' : 'off'
  }, [settings.theme, settings.motion])

  const start = async () => {
    if (camera.status === 'starting' || running) return
    setSeconds(0)
    if (await camera.start()) setPlaying(true)
  }

  const stop = () => {
    camera.stop()
    setPlaying(false)
    setStep(0)
  }

  const toggleRecording = () => {
    if (recording) {
      const id = Math.max(0, ...takes.map((t) => t.id)) + 1
      const instrument = INSTRUMENTS.find((i) => i.id === instrumentId).name
      setTakes([{ id, name: `Demo take ${id}`, instrument, seconds: recordSeconds, date: 'Today' }, ...takes])
    } else {
      setRecordSeconds(0)
    }
    setRecording(!recording)
  }

  const chordStep = PROGRESSION[Math.floor(step / 3) % PROGRESSION.length]
  const note = chordStep.notes[step % 3]

  const value = {
    camera,
    running,
    playing,
    seconds,
    start,
    stop,
    togglePlay: () => setPlaying((p) => !p),
    chord: chordStep.chord,
    note: `${note}${octave}`,
    activeNotes: playing ? chordStep.notes.map((n) => `${n}${octave}`) : [],
    octave,
    setOctave,
    volume,
    setVolume,
    instrument: INSTRUMENTS.find((i) => i.id === instrumentId),
    setInstrumentId,
    takes,
    deleteTake: (id) => setTakes((list) => list.filter((t) => t.id !== id)),
    recording,
    recordSeconds,
    toggleRecording,
    settings,
    updateSetting: (key, val) => setSettings((s) => ({ ...s, [key]: val })),
  }

  return <StudioContext.Provider value={value}>{children}</StudioContext.Provider>
}

export const useStudio = () => useContext(StudioContext)
