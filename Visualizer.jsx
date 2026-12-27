import { useEffect, useRef } from 'react'
import Panel from './Panel.jsx'
import { useStudio } from './StudioContext.jsx'

// Draws on a canvas that follows its CSS size and the screen's pixel density
function useCanvas(draw) {
  const ref = useRef(null)
  const drawRef = useRef(draw)
  const { settings } = useStudio()
  const motionRef = useRef(settings.motion)

  useEffect(() => {
    drawRef.current = draw
    motionRef.current = settings.motion
  })

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    let frame
    let time = 0

    const render = () => {
      const { clientWidth: w, clientHeight: h } = canvas
      const ratio = window.devicePixelRatio || 1
      if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(h * ratio)) {
        canvas.width = Math.round(w * ratio)
        canvas.height = Math.round(h * ratio)
      }
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
      ctx.clearRect(0, 0, w, h)
      if (motionRef.current && !reduced.matches) time += 0.016
      drawRef.current(ctx, w, h, time)
      frame = requestAnimationFrame(render)
    }
    render()
    return () => cancelAnimationFrame(frame)
  }, [])

  return ref
}

const gradient = (ctx, w) => {
  const g = ctx.createLinearGradient(0, 0, w, 0)
  g.addColorStop(0, '#a472ff')
  g.addColorStop(0.55, '#4c7dff')
  g.addColorStop(1, '#3ee6e0')
  return g
}

export default function Visualizer() {
  const { playing, volume } = useStudio()
  const level = (playing ? 1 : 0.22) * (volume / 100)

  const waveRef = useCanvas((ctx, w, h, t) => {
    ctx.strokeStyle = gradient(ctx, w)
    for (let layer = 0; layer < 3; layer++) {
      ctx.globalAlpha = 1 - layer * 0.32
      ctx.lineWidth = 2.4 - layer * 0.6
      ctx.beginPath()
      for (let x = 0; x <= w; x += 3) {
        const p = x / w
        const envelope = Math.sin(Math.PI * p)
        const y =
          h / 2 +
          envelope * h * 0.42 * level *
            (Math.sin(p * 18 + t * (3 + layer)) * 0.65 + Math.sin(p * 41 - t * 5 + layer) * 0.35)
        if (x === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      ctx.stroke()
    }
    ctx.globalAlpha = 1
  })

  const barsRef = useCanvas((ctx, w, h, t) => {
    const count = Math.max(16, Math.floor(w / 11))
    const slot = w / count
    ctx.fillStyle = gradient(ctx, w)
    for (let i = 0; i < count; i++) {
      const shape = 0.55 + 0.45 * Math.sin(i * 0.33 + 0.8)
      const pulse = Math.abs(Math.sin(t * 2.6 + i * 0.71) * Math.sin(t * 1.3 + i * 0.29))
      const height = Math.max(3, h * level * shape * (0.25 + 0.75 * pulse))
      ctx.fillRect(i * slot + 1.5, h - height, slot - 3, height)
    }
  })

  return (
    <Panel title="Visualizer" action={<span className="hint">Simulated signal</span>} className="visualizer">
      <figure>
        <canvas ref={waveRef} role="img" aria-label="Animated waveform" />
        <figcaption>Waveform</figcaption>
      </figure>
      <figure>
        <canvas ref={barsRef} role="img" aria-label="Animated frequency bars" />
        <figcaption><span>Low</span><span>Frequency</span><span>High</span></figcaption>
      </figure>
    </Panel>
  )
}
