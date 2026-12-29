// Web Audio synth: one melody voice and a three-note chord voice
let ctx, master, out, melody, pads, lastNote

const TONES = { piano: 'triangle', synth: 'sawtooth', pad: 'sine', guitar: 'triangle', flute: 'sine', drums: 'square' }
const PLUCKED = ['piano', 'guitar', 'drums']
const SEMITONES = { C: -9, D: -7, E: -5, F: -4, G: -2, A: 0, B: 2 }
const frequency = (note, octave) => 440 * 2 ** (SEMITONES[note] / 12 + octave - 4)

function voice() {
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  gain.gain.value = 0
  osc.connect(gain).connect(master)
  osc.start()
  return { osc, gain: gain.gain }
}

// Browsers allow sound only after a click, so call this from a button handler
export function unlockAudio() {
  if (!ctx) {
    ctx = new AudioContext()
    master = ctx.createGain()
    out = ctx.createMediaStreamDestination()
    master.connect(ctx.destination)
    master.connect(out)
    melody = voice()
    pads = [voice(), voice(), voice()]
  }
  ctx.resume()
}

export function playSound({ note, chord, octave, instrument, volume }) {
  if (!ctx) return
  const t = ctx.currentTime
  master.gain.setTargetAtTime(volume, t, 0.05)

  const type = TONES[instrument]
  melody.osc.type = type
  if (note) {
    melody.osc.frequency.setTargetAtTime(frequency(note, octave), t, 0.02)
    if (!PLUCKED.includes(instrument)) melody.gain.setTargetAtTime(0.22, t, 0.05)
    else if (note !== lastNote) {
      melody.gain.cancelScheduledValues(t)
      melody.gain.setValueAtTime(0.35, t)
      melody.gain.setTargetAtTime(0, t + 0.02, instrument === 'drums' ? 0.05 : 0.4)
    }
  } else melody.gain.setTargetAtTime(0, t, 0.08)
  lastNote = note

  pads.forEach((pad, i) => {
    pad.osc.type = type === 'sawtooth' ? 'triangle' : type
    if (chord) pad.osc.frequency.setTargetAtTime(frequency(chord[i], octave - 1), t, 0.05)
    pad.gain.setTargetAtTime(chord ? 0.09 : 0, t, 0.15)
  })
}

let recorder
export function startCapture(camera) {
  unlockAudio()
  const chunks = []
  // Add the camera picture, if it is on, to the synth sound
  const video = camera?.getVideoTracks() ?? []
  const stream = new MediaStream([...out.stream.getAudioTracks(), ...video])
  // About 1 Mbps keeps a few minutes of video under Supabase's 50 MB free limit
  recorder = new MediaRecorder(stream, { videoBitsPerSecond: 1_000_000 })
  recorder.ondataavailable = (e) => chunks.push(e.data)
  recorder.done = new Promise((resolve) => {
    recorder.onstop = () => resolve(new Blob(chunks, { type: recorder.mimeType }))
  })
  recorder.start()
}

export function stopCapture() {
  recorder.stop()
  return recorder.done
}
