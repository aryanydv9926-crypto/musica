const BONES = [
  [0, 1, 2, 3, 4], // thumb
  [5, 6, 7, 8],
  [9, 10, 11, 12],
  [13, 14, 15, 16],
  [17, 18, 19, 20],
]
const PALM = [0, 5, 9, 13, 17]
const COLORS = { left: '#b08d62', right: '#8f9284' }

// Matches the canvas to the area covered by a video with object-fit: contain
export function drawHands(canvas, video, hands, showPoints) {
  const ctx = canvas.getContext('2d')
  const { clientWidth: w, clientHeight: h } = canvas
  const ratio = window.devicePixelRatio || 1
  if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(h * ratio)) {
    canvas.width = Math.round(w * ratio)
    canvas.height = Math.round(h * ratio)
  }
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
  ctx.clearRect(0, 0, w, h)

  const scale = Math.min(w / video.videoWidth, h / video.videoHeight)
  const offsetX = (w - video.videoWidth * scale) / 2
  const offsetY = (h - video.videoHeight * scale) / 2

  for (const side of ['left', 'right']) {
    if (!hands[side]) continue
    const points = hands[side].screen.map((p) => [offsetX + p.x * scale, offsetY + p.y * scale])
    const line = (indices, close) => {
      ctx.beginPath()
      indices.forEach((i, n) => (n ? ctx.lineTo(...points[i]) : ctx.moveTo(...points[i])))
      if (close) ctx.closePath()
    }

    ctx.strokeStyle = COLORS[side]
    ctx.lineWidth = 3
    ctx.lineJoin = ctx.lineCap = 'round'
    line(PALM, true)
    ctx.fillStyle = `${COLORS[side]}33`
    ctx.fill()
    ctx.stroke()
    BONES.forEach((bone) => {
      line(bone)
      ctx.stroke()
    })

    // Left hand points are round and right hand points square, so colour is not the only cue
    if (showPoints) {
      ctx.fillStyle = '#fff'
      points.forEach(([x, y]) => {
        ctx.beginPath()
        if (side === 'left') ctx.arc(x, y, 3.5, 0, Math.PI * 2)
        else ctx.rect(x - 3, y - 3, 6, 6)
        ctx.fill()
      })
    }

    const [wx, wy] = points[0]
    ctx.beginPath()
    ctx.arc(wx, wy, 9, 0, Math.PI * 2)
    ctx.stroke()
    ctx.fillStyle = COLORS[side]
    ctx.beginPath()
    ctx.roundRect(wx - 24, wy + 14, 48, 19, 9)
    ctx.fill()
    ctx.fillStyle = '#fff'
    ctx.font = '600 11px Manrope, system-ui, sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(side === 'left' ? 'Left' : 'Right', wx, wy + 24)
  }
}
