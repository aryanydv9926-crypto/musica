// Web Audio synth: one melody voice and a three-note chord voice, with a soft echo
let ctx, master, bus, out, take, song, songSource, mic, melody, pads, noise, lastNote, lastType

// harmonics: loudness of each overtone. decay: set for plucked sounds only.
const TONES = {
  piano: { harmonics: [1, 0.5, 0.25, 0.12, 0.06], cutoff: 3200, detune: 3, decay: 0.6 },
  synth: { harmonics: [1, 0.5, 0.33, 0.25, 0.2, 0.16], cutoff: 2200, detune: 12 },
  pad: { harmonics: [1, 0.3, 0.1], cutoff: 1200, detune: 9 },
  guitar: { harmonics: [1, 0.6, 0.4, 0.15, 0.1], cutoff: 1800, detune: 2, decay: 0.35 },
  flute: { harmonics: [1, 0.12, 0.05], cutoff: 4000, detune: 5 },
  epiano: { harmonics: [1, 0.2, 0.35, 0.05, 0.1], cutoff: 2600, detune: 6, decay: 0.8 },
  organ: { harmonics: [1, 0.8, 0.6, 0.5, 0, 0.3, 0, 0.25], cutoff: 3800, detune: 4 },
  violin: { harmonics: [1, 0.7, 0.55, 0.4, 0.3, 0.2, 0.12], cutoff: 2800, detune: 8 },
  sitar: { harmonics: [1, 0.8, 0.7, 0.65, 0.5, 0.45, 0.35, 0.3, 0.2], cutoff: 4200, detune: 9, decay: 0.55 },
  harmonium: { harmonics: [1, 0.65, 0.75, 0.3, 0.35, 0.15, 0.2], cutoff: 2400, detune: 10 },
  musicbox: { harmonics: [1, 0, 0.1, 0.35, 0, 0.15], cutoff: 6000, detune: 2, decay: 0.45 },
  drums: {},
}
const SEMITONES = { C: -9, 'C#': -8, D: -7, 'D#': -6, E: -5, F: -4, 'F#': -3, G: -2, 'G#': -1, A: 0, 'A#': 1, B: 2 }
const frequency = (note, octave) => 440 * 2 ** (SEMITONES[note] / 12 + octave - 4)

function voice() {
  const gain = ctx.createGain()
  const filter = ctx.createBiquadFilter()
  gain.gain.value = 0
  filter.connect(gain).connect(bus)
  const oscs = [-1, 1].map(() => {
    const osc = ctx.createOscillator()
    osc.connect(filter)
    osc.start()
    return osc
  })
  return { oscs, filter, gain: gain.gain }
}

function shape(v, tone) {
  const imag = new Float32Array([0, ...tone.harmonics])
  const wave = ctx.createPeriodicWave(new Float32Array(imag.length), imag)
  v.oscs.forEach((osc, i) => {
    osc.setPeriodicWave(wave)
    osc.detune.value = (i ? 1 : -1) * tone.detune
  })
  v.filter.frequency.value = tone.cutoff
}

const tune = (v, hz, t, glide) => v.oscs.forEach((o) => o.frequency.setTargetAtTime(hz, t, glide))

// Low notes play a kick, middle notes a snare, high notes a hi-hat
function drum(note, t) {
  const gain = ctx.createGain()
  const kick = note === 'C' || note === 'D'
  const length = kick ? 0.35 : note === 'E' || note === 'F' ? 0.2 : 0.06
  let source
  if (kick) {
    source = ctx.createOscillator()
    source.frequency.setValueAtTime(150, t)
    source.frequency.exponentialRampToValueAtTime(45, t + 0.15)
    source.connect(gain)
  } else {
    source = ctx.createBufferSource()
    source.buffer = noise
    const filter = ctx.createBiquadFilter()
    filter.type = 'highpass'
    filter.frequency.value = length > 0.1 ? 1500 : 7000
    source.connect(filter).connect(gain)
  }
  gain.gain.setValueAtTime(0.6, t)
  gain.gain.exponentialRampToValueAtTime(0.001, t + length)
  gain.connect(bus)
  source.start(t)
  source.stop(t + length)
}

// Browsers allow sound only after a click, so call this from a button handler
export function unlockAudio() {
  if (!ctx) {
    ctx = new AudioContext()
    master = ctx.createGain()
    bus = ctx.createGain()
    out = ctx.createMediaStreamDestination()
    // Everything you hear is delayed a little in the recording only, to line up with your voice
    take = ctx.createDelay(1)
    take.delayTime.value = voiceDelay
    take.connect(out)
    master.connect(ctx.destination)
    master.connect(take)

    const delay = ctx.createDelay()
    const feedback = ctx.createGain()
    const wet = ctx.createGain()
    delay.delayTime.value = 0.28
    feedback.gain.value = 0.3
    wet.gain.value = 0.25
    bus.connect(master)
    bus.connect(delay).connect(wet).connect(master)
    delay.connect(feedback).connect(delay)

    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
    const data = noise.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1

    melody = voice()
    pads = [voice(), voice(), voice()]
  }
  ctx.resume()
}

export function playSound({ note, chord, octave, instrument, volume }) {
  if (!ctx) return
  const t = ctx.currentTime
  master.gain.setTargetAtTime(volume, t, 0.05)

  const tone = TONES[instrument]
  const drums = instrument === 'drums'
  const changed = instrument !== lastType
  if (changed) {
    if (!drums) shape(melody, tone)
    pads.forEach((pad) => shape(pad, TONES.pad))
  }

  if (drums || !note) melody.gain.setTargetAtTime(0, t, 0.08)
  if (drums && note && note !== lastNote) drum(note, t)
  if (!drums && note) {
    tune(melody, frequency(note, octave), t, 0.02)
    if (!tone.decay) melody.gain.setTargetAtTime(0.14, t, 0.05)
    else if (note !== lastNote || changed) {
      melody.gain.cancelScheduledValues(t)
      melody.gain.setValueAtTime(0, t)
      melody.gain.linearRampToValueAtTime(0.22, t + 0.01)
      melody.gain.setTargetAtTime(0, t + 0.01, tone.decay)
    }
  }
  lastNote = note
  lastType = instrument

  pads.forEach((pad, i) => {
    if (chord) tune(pad, frequency(chord[i], octave - 1), t, 0.05)
    pad.gain.setTargetAtTime(chord ? 0.035 : 0, t, 0.15)
  })
}

// The backing song to sing along with. It starts together with the recording.
export async function setBackingSong(file) {
  unlockAudio()
  song = null
  if (file) song = await ctx.decodeAudioData(await file.arrayBuffer())
}

// Seconds that the song and synth are held back in the recording
let voiceDelay = 0.15
export function setVoiceDelay(seconds) {
  voiceDelay = seconds
  if (take) take.delayTime.value = seconds
}

let recorder
// Returns false if the microphone could not be used, so only the music is recorded
export async function startCapture(camera) {
  unlockAudio()
  let voiceOn = true
  try {
    // These filters are made for calls and distort singing, so keep them off
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
    })
    const source = ctx.createMediaStreamSource(stream)
    // The voice goes into the recording only, never to the speakers
    source.connect(out)
    mic = { stream, source }
  } catch {
    voiceOn = false
  }

  const chunks = []
  // Add the camera picture, if it is on, to the sound
  const video = camera?.getVideoTracks() ?? []
  const stream = new MediaStream([...out.stream.getAudioTracks(), ...video])
  // About 1 Mbps keeps a few minutes of video under Supabase's 50 MB free limit
  recorder = new MediaRecorder(stream, { videoBitsPerSecond: 1_000_000 })
  recorder.ondataavailable = (e) => chunks.push(e.data)
  recorder.done = new Promise((resolve) => {
    recorder.onstop = () => resolve(new Blob(chunks, { type: recorder.mimeType }))
  })
  recorder.start()

  if (song) {
    songSource = ctx.createBufferSource()
    songSource.buffer = song
    const level = ctx.createGain()
    level.gain.value = 0.6
    songSource.connect(level)
    level.connect(ctx.destination)
    level.connect(take)
    songSource.start()
  }
  return voiceOn
}

export function stopCapture() {
  songSource?.stop()
  songSource = null
  mic?.source.disconnect()
  mic?.stream.getTracks().forEach((t) => t.stop())
  mic = null
  recorder.stop()
  return recorder.done
}
