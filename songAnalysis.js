// Estimates key, tempo and brightness of a song. Runs only in the browser.
export const NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
const RATE = 11025
const SIZE = 4096

// Krumhansl key profiles: how strongly each scale step is heard in a major or minor key
const MAJOR = [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88]
const MINOR = [6.33, 2.68, 3.52, 5.38, 2.6, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17]

function fft(re, im) {
  const n = re.length
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1
    for (; j & bit; bit >>= 1) j ^= bit
    j ^= bit
    if (i < j) [re[i], re[j]] = [re[j], re[i]]
  }
  for (let len = 2; len <= n; len <<= 1) {
    const angle = (-2 * Math.PI) / len
    for (let k = 0; k < len / 2; k++) {
      const cos = Math.cos(angle * k)
      const sin = Math.sin(angle * k)
      for (let a = k; a < n; a += len) {
        const b = a + len / 2
        const x = re[b] * cos - im[b] * sin
        const y = re[b] * sin + im[b] * cos
        re[b] = re[a] - x
        im[b] = im[a] - y
        re[a] += x
        im[a] += y
      }
    }
  }
}

function correlate(a, b) {
  const mean = (list) => list.reduce((s, v) => s + v, 0) / list.length
  const ma = mean(a)
  const mb = mean(b)
  let top = 0
  let da = 0
  let db = 0
  a.forEach((v, i) => {
    top += (v - ma) * (b[i] - mb)
    da += (v - ma) ** 2
    db += (b[i] - mb) ** 2
  })
  return top / Math.sqrt(da * db || 1)
}

function spectrum(samples) {
  const chroma = new Array(12).fill(0)
  let weighted = 0
  let total = 0
  const re = new Float64Array(SIZE)
  const im = new Float64Array(SIZE)
  for (let start = 0; start + SIZE <= samples.length; start += SIZE / 2) {
    for (let i = 0; i < SIZE; i++) {
      re[i] = samples[start + i] * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / SIZE))
      im[i] = 0
    }
    fft(re, im)
    for (let bin = 1; bin < SIZE / 2; bin++) {
      const hz = (bin * RATE) / SIZE
      const size = Math.hypot(re[bin], im[bin])
      weighted += hz * size
      total += size
      if (hz < 55 || hz > 2000) continue
      const midi = Math.round(69 + 12 * Math.log2(hz / 440))
      chroma[midi % 12] += size
    }
  }
  return { chroma, brightness: total ? weighted / total : 0 }
}

// Finds the beat spacing at which jumps in loudness repeat most
function tempo(samples) {
  const hop = 256
  const loud = []
  for (let start = 0; start + hop <= samples.length; start += hop) {
    let sum = 0
    for (let i = start; i < start + hop; i++) sum += samples[i] ** 2
    loud.push(Math.sqrt(sum / hop))
  }
  const jumps = loud.map((v, i) => Math.max(0, v - (loud[i - 1] ?? v)))
  // Smooth a little so beats that fall between frames still line up
  const rise = jumps.map((v, i) => v + 0.6 * ((jumps[i - 1] ?? 0) + (jumps[i + 1] ?? 0)) + 0.2 * ((jumps[i - 2] ?? 0) + (jumps[i + 2] ?? 0)))
  const fps = RATE / hop
  let best = { bpm: 0, score: 0 }
  for (let bpm = 60; bpm <= 180; bpm++) {
    const lag = (60 * fps) / bpm
    const base = Math.floor(lag)
    const part = lag - base
    let score = 0
    for (let i = base + 1; i < rise.length; i++) {
      score += rise[i] * (rise[i - base] * (1 - part) + rise[i - base - 1] * part)
    }
    // Gently prefer common tempos, to avoid half or double speed
    score *= Math.exp(-0.5 * (Math.log2(bpm / 110) / 0.9) ** 2)
    if (score > best.score) best = { bpm, score }
  }
  return best.bpm
}

export function analyzeSamples(samples) {
  const { chroma, brightness } = spectrum(samples)
  if (!chroma.some((v) => v > 1e-3)) throw new Error('This file is silent or too short.')
  const keys = NOTES.flatMap((_, root) => {
    const turned = chroma.map((__, i) => chroma[(i + root) % 12])
    return [
      { root, mode: 'major', score: correlate(turned, MAJOR) },
      { root, mode: 'minor', score: correlate(turned, MINOR) },
    ]
  }).sort((a, b) => b.score - a.score)
  const [first, second] = keys
  return {
    root: first.root,
    mode: first.mode,
    sure: first.score > 0.6 && first.score - second.score > 0.05,
    other: `${NOTES[second.root]} ${second.mode}`,
    bpm: tempo(samples),
    bright: brightness > 1200,
  }
}

export async function analyzeFile(file) {
  const context = new AudioContext()
  let audio
  try {
    audio = await context.decodeAudioData(await file.arrayBuffer())
  } catch {
    throw new Error('Could not read this file. Try an MP3 or WAV.')
  } finally {
    context.close()
  }
  // Use up to 90 seconds from the middle, mixed to mono at a low sample rate
  const length = Math.min(90, audio.duration)
  const offline = new OfflineAudioContext(1, Math.ceil(length * RATE), RATE)
  const source = offline.createBufferSource()
  source.buffer = audio
  source.connect(offline.destination)
  source.start(0, Math.max(0, (audio.duration - length) / 2))
  const mono = await offline.startRendering()
  return analyzeSamples(mono.getChannelData(0))
}

// Turns the analysis into an instrument, tone and playing plan
export function buildGuide({ root, mode, bpm, bright, sure, other }, name) {
  const major = mode === 'major'
  const speed = bpm < 90 ? 'slow' : bpm < 125 ? 'medium' : 'fast'

  let instrument = major ? 'guitar' : 'flute'
  let why = `A ${speed}, ${major ? 'cheerful' : 'emotional'} song suits a ${major ? 'light plucked sound' : 'soft solo voice'}.`
  if (speed === 'slow') {
    instrument = major ? 'pad' : 'piano'
    why = major ? 'A slow, bright-sounding key suits long, soft chords.' : 'A slow minor song suits a warm, clear piano.'
  } else if (speed === 'fast') {
    instrument = bright ? 'synth' : 'guitar'
    why = bright ? 'A fast song with a bright mix suits a wide synth lead.' : 'A fast song with a warm mix suits plucked strings.'
  }

  const step = (n) => NOTES[(root + n) % 12]
  const triad = (n, minor) => ({
    chord: step(n) + (minor ? 'm' : ''),
    notes: [step(n), step(n + (minor ? 3 : 4)), step(n + 7)],
  })
  const chords = major
    ? [triad(0), triad(7), triad(9, true), triad(5)]
    : [triad(0, true), triad(8), triad(3), triad(10)]
  // Five-note scale, ordered low to high so a higher hand means a higher note
  const scale = (major ? [0, 2, 4, 7, 9] : [0, 3, 5, 7, 10])
    .map(step)
    .sort((a, b) => NOTES.indexOf(a) - NOTES.indexOf(b))

  const key = `${NOTES[root]} ${mode}`
  return {
    name,
    key,
    bpm,
    speed,
    sure,
    other,
    why,
    instrument,
    octave: speed === 'slow' && !major ? 3 : 4,
    tune: { id: 'song', name: `Song: ${key}`, scale, chords },
  }
}
