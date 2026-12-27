// Pure functions over MediaPipe's 21 hand landmarks. No React or browser APIs.
export const FINGERS = ['thumb', 'index', 'middle', 'ring', 'pinky']

// [base joint, middle joint, tip] for the four long fingers
const LONG_FINGERS = { index: [5, 6, 8], middle: [9, 10, 12], ring: [13, 14, 16], pinky: [17, 18, 20] }

const sub = (a, b) => ({ x: a.x - b.x, y: a.y - b.y, z: (a.z ?? 0) - (b.z ?? 0) })
const length = (v) => Math.hypot(v.x, v.y, v.z)
export const distance = (a, b) => length(sub(a, b))

// Cosine of the bend between two bone segments: 1 is straight, 0 is a right angle
const straightness = (a, b, c, d) => {
  const u = sub(b, a)
  const v = sub(d, c)
  return (u.x * v.x + u.y * v.y + u.z * v.z) / (length(u) * length(v) || 1)
}

// Pass 3D world landmarks so that the result does not depend on how the hand is turned
export function raisedFingers(points) {
  const result = {}

  for (const [name, [base, middle, tip]] of Object.entries(LONG_FINGERS)) {
    result[name] =
      straightness(points[base], points[middle], points[middle], points[tip]) > 0.45 &&
      distance(points[tip], points[0]) > distance(points[middle], points[0]) * 1.08
  }

  // The thumb folds across the palm, so also check that its tip is away from the palm
  const palmWidth = distance(points[5], points[17])
  result.thumb =
    straightness(points[2], points[3], points[3], points[4]) > 0.75 &&
    distance(points[4], points[17]) > distance(points[3], points[17]) * 1.05 &&
    distance(points[4], points[5]) > palmWidth * 0.6

  return result
}

export const countRaised = (fingers) => FINGERS.filter((f) => fingers[f]).length

// points must be in screen pixels
export function handCenter(points) {
  const palm = [0, 5, 9, 13, 17]
  return {
    x: palm.reduce((sum, i) => sum + points[i].x, 0) / palm.length,
    y: palm.reduce((sum, i) => sum + points[i].y, 0) / palm.length,
  }
}

// Degrees from upright (wrist to middle knuckle). Positive is clockwise on screen.
export function handRotation(points) {
  const v = sub(points[9], points[0])
  return Math.round((Math.atan2(v.x, -v.y) * 180) / Math.PI)
}

// dx and dy are fractions of the frame travelled during the sampling window
export function movementDirection(dx, dy, threshold = 0.02) {
  if (Math.hypot(dx, dy) < threshold) return 'Still'
  const horizontal = Math.abs(dx) > threshold * 0.6 ? (dx > 0 ? 'right' : 'left') : ''
  const vertical = Math.abs(dy) > threshold * 0.6 ? (dy > 0 ? 'Down' : 'Up') : ''
  const label = [vertical, horizontal].filter(Boolean).join(' ')
  return label.charAt(0).toUpperCase() + label.slice(1)
}
