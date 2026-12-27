// Turns a MediaPipe result into the left and right hand data used by the app
import {
  FINGERS, countRaised, distance, handCenter, handRotation, movementDirection, raisedFingers,
} from './gestures.js'

const HOLD_FRAMES = 3 // a finger must hold its new state this long, which stops flicker
const MOTION_WINDOW = 220 // ms

export const createMemory = () => ({ left: null, right: null })

// Gives each detected hand a side. Two hands never share one.
function assignSides(result, swap) {
  const hands = result.landmarks.map((points, i) => {
    const category = (result.handedness ?? result.handednesses)?.[i]?.[0]
    // The model sees the unmirrored webcam frame, so its label is the person's own hand
    let side = category?.categoryName === 'Left' ? 'left' : 'right'
    if (swap) side = side === 'left' ? 'right' : 'left'
    return { points, world: result.worldLandmarks?.[i] ?? points, side, score: category?.score ?? 0 }
  })

  hands.sort((a, b) => b.score - a.score)
  if (hands.length === 2 && hands[0].side === hands[1].side) {
    hands[1].side = hands[0].side === 'left' ? 'right' : 'left'
  }
  return hands
}

function stabilise(previous, raw) {
  if (!previous) return { fingers: { ...raw }, pending: {} }
  const fingers = { ...previous.fingers }
  const pending = { ...previous.pending }
  for (const name of FINGERS) {
    if (raw[name] === fingers[name]) pending[name] = 0
    else if ((pending[name] = (pending[name] ?? 0) + 1) >= HOLD_FRAMES) {
      fingers[name] = raw[name]
      pending[name] = 0
    }
  }
  return { fingers, pending }
}

// view: { width, height, mirrored } in video pixels, matching what is on screen
export function readHands(result, view, memory, now, swap) {
  const output = { left: null, right: null }

  for (const hand of assignSides(result, swap)) {
    const screen = hand.points.map((p) => ({
      x: (view.mirrored ? 1 - p.x : p.x) * view.width,
      y: p.y * view.height,
    }))
    const previous = memory[hand.side]
    const state = stabilise(previous, raisedFingers(hand.world))
    const center = handCenter(screen)
    const x = center.x / view.width
    const y = center.y / view.height

    // Keep at least one earlier sample, even when frames arrive further apart than the window
    const earlier = previous?.trail ?? []
    const recent = earlier.filter((s) => now - s.now <= MOTION_WINDOW)
    const trail = [...(recent.length ? recent : earlier.slice(-1)), { x, y, now }]
    memory[hand.side] = { ...state, trail }
    // Travel per window, so the reading does not depend on the frame rate
    const rate = MOTION_WINDOW / Math.max(now - trail[0].now, MOTION_WINDOW / 2)

    output[hand.side] = {
      screen,
      summary: {
        fingers: state.fingers,
        count: countRaised(state.fingers),
        confidence: Math.round(hand.score * 100),
        x: Math.round(x * 100),
        y: Math.round(y * 100),
        pinch: Math.round(distance(hand.world[4], hand.world[8]) * 100), // metres to cm
        rotation: Math.round(handRotation(screen) / 3) * 3,
        movement: movementDirection((x - trail[0].x) * rate, (y - trail[0].y) * rate),
      },
    }
  }

  for (const side of ['left', 'right']) if (!output[side]) memory[side] = null
  return output
}
