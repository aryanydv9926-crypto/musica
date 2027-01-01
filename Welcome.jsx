import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Play } from 'lucide-react'
import Logo from './Logo.jsx'
import { unlockAudio, playSound } from './audio.js'
import './welcome.css'

const STRINGS = [
  ['C', 4], ['D', 4], ['E', 4], ['G', 4], ['A', 4], ['C', 5], ['D', 5], ['E', 5],
]
const SOUNDS = [
  ['piano', 'Piano'], ['guitar', 'Guitar'], ['sitar', 'Sitar'], ['epiano', 'Electric piano'], ['musicbox', 'Music box'],
]
const DEMO = [0, 2, 3, 4, 5, 4, 3, 2, 4, 3, 2, 1, 0]
const WAYS = [
  ['studio', 'Play freely', 'Your left hand picks chords. Your right hand picks notes.'],
  ['practice', 'Practise', 'Hold the right note and move up the scale, one step at a time.'],
  ['guide', 'Learn a song', 'Upload a song and get a guide for playing along.'],
  ['duet', 'Duet with a friend', 'Share a take and sing or play along with it.'],
]

export default function Welcome({ onEnter }) {
  const [sound, setSound] = useState('guitar')
  const [audioOn, setAudioOn] = useState(false)
  const [count, setCount] = useState(0)
  const harp = useRef(null)
  const paths = useRef([])
  const hits = useRef(STRINGS.map(() => ({ at: -1e9, y: 50, push: 1 })))
  const lastX = useRef(null)
  const frame = useRef(0)
  const timers = useRef([])

  // Bend each plucked string and let it settle
  const animate = () => {
    const now = performance.now()
    let moving = false
    hits.current.forEach((hit, i) => {
      const age = (now - hit.at) / 1000
      const size = age < 1.6 ? 42 * Math.exp(-age * 3.2) : 0
      if (size) moving = true
      const bend = 50 + hit.push * size * Math.cos(age * (34 + i * 3))
      const path = paths.current[i]
      path?.setAttribute('d', `M50 0 Q${bend} ${hit.y} 50 100`)
      path?.parentElement.parentElement.classList.toggle('is-ringing', age < 0.5)
    })
    frame.current = moving ? requestAnimationFrame(animate) : 0
  }

  const pluck = (i, y = 50, push = 1) => {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    hits.current[i] = { at: performance.now(), y, push: calm ? push * 0.15 : push }
    if (!frame.current) frame.current = requestAnimationFrame(animate)
    const [note, octave] = STRINGS[i]
    const base = { octave, instrument: sound, volume: 0.6 }
    playSound({ ...base, note: null })
    playSound({ ...base, note })
    setCount((n) => n + 1)
  }

  const turnOn = () => {
    unlockAudio()
    setAudioOn(true)
  }

  const stringAt = (x, box) => Math.floor(((x - box.left) / box.width) * STRINGS.length)
  const heightAt = (y, box) => Math.min(85, Math.max(15, ((y - box.top) / box.height) * 100))

  // Pluck every string the pointer crossed since the last move
  const sweep = (e) => {
    const box = harp.current.getBoundingClientRect()
    const from = lastX.current
    lastX.current = e.clientX
    if (from === null) return
    const step = box.width / STRINGS.length
    STRINGS.forEach((_, i) => {
      const centre = box.left + step * (i + 0.5)
      if ((from - centre) * (e.clientX - centre) < 0) {
        pluck(i, heightAt(e.clientY, box), e.clientX > from ? 1 : -1)
      }
    })
  }

  const down = (e) => {
    turnOn()
    const box = harp.current.getBoundingClientRect()
    const i = stringAt(e.clientX, box)
    lastX.current = e.clientX
    if (STRINGS[i]) pluck(i, heightAt(e.clientY, box))
  }

  const stopDemo = () => timers.current.forEach(clearTimeout)

  const demo = () => {
    turnOn()
    stopDemo()
    timers.current = DEMO.map((string, n) => setTimeout(() => pluckRef.current(string), n * 260))
  }

  // Timers and key presses must use the instrument selected right now
  const pluckRef = useRef(pluck)
  pluckRef.current = pluck

  useEffect(() => {
    const key = (e) => {
      const i = Number(e.key) - 1
      if (!STRINGS[i] || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return
      turnOn()
      pluckRef.current(i)
    }
    window.addEventListener('keydown', key)
    return () => {
      window.removeEventListener('keydown', key)
      cancelAnimationFrame(frame.current)
      frame.current = 0
      stopDemo()
    }
  }, [])

  return (
    <div className="w-page">
      <header className="w-top">
        <Logo />
        <button className="w-link" onClick={() => onEnter('login')}>Log in</button>
      </header>

      <main>
        <section className="w-hero">
          <div className="w-copy">
            <h1 className="w-title">The air is your instrument.</h1>
            <p>Play music by moving your hands in front of your webcam. Try the strings first.</p>
            <div className="w-actions">
              <button className="button button-primary button-large" onClick={() => onEnter('studio')}>
                Play with your hands <ArrowRight size={18} />
              </button>
              <button className="button button-large" onClick={demo}>
                <Play size={16} /> Hear a tune
              </button>
            </div>
          </div>

          <div className="w-instrument">
            <div
              ref={harp}
              className="w-harp"
              onPointerDown={down}
              onPointerMove={sweep}
              onPointerLeave={() => { lastX.current = null }}
              onPointerCancel={() => { lastX.current = null }}
            >
              {STRINGS.map(([note, octave], i) => (
                <button
                  key={note + octave}
                  type="button"
                  className="w-string"
                  aria-label={`Play ${note}${octave}`}
                  // Pointer presses are handled by the harp; this is for the keyboard
                  onClick={(e) => { if (e.detail === 0) { turnOn(); pluck(i) } }}
                >
                  <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                    <path ref={(el) => { paths.current[i] = el }} d="M50 0 Q50 50 50 100" />
                  </svg>
                  <span>{note}</span>
                </button>
              ))}
            </div>
            <p className="w-status" role="status">
              {!audioOn ? 'Tap the strings once to turn sound on.'
                : count < 12 ? 'Sweep across the strings, or press keys 1 to 8.'
                : `${count} notes played. Now try it with your hands.`}
            </p>
            <div className="w-sounds" role="group" aria-label="String sound">
              {SOUNDS.map(([id, label]) => (
                <button key={id} type="button" aria-pressed={sound === id} onClick={() => { turnOn(); setSound(id) }}>{label}</button>
              ))}
            </div>
          </div>
        </section>

        <section className="w-ways" aria-labelledby="w-ways-title">
          <h2 id="w-ways-title">Choose how to start</h2>
          <ul>
            {WAYS.map(([id, title, text]) => (
              <li key={id}>
                <button type="button" onClick={() => onEnter(id)}>
                  <strong>{title}</strong>
                  <span>{text}</span>
                  <ArrowRight size={18} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
          <p>Hand tracking runs in your browser. The camera starts only when you turn it on.</p>
        </section>
      </main>
    </div>
  )
}
