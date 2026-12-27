// Illustration of the 21 hand points a tracker would report (right hand, palm to camera)
const POINTS = [
  [100, 230],
  [70, 210], [46, 182], [30, 154], [16, 130],
  [72, 138], [62, 96], [56, 68], [52, 42],
  [100, 130], [100, 82], [100, 50], [100, 20],
  [126, 138], [134, 94], [139, 66], [143, 42],
  [148, 154], [164, 122], [174, 100], [182, 80],
]

const BONES = [
  [0, 1, 2, 3, 4],
  [0, 5, 6, 7, 8],
  [9, 10, 11, 12],
  [13, 14, 15, 16],
  [0, 17, 18, 19, 20],
  [5, 9, 13, 17],
]

export default function HandSkeleton({ side, showPoints = true }) {
  return (
    <svg className={`hand hand-${side}`} viewBox="0 0 200 250" aria-hidden="true">
      <g transform={side === 'left' ? 'translate(200 0) scale(-1 1)' : undefined}>
        {BONES.map((chain) => (
          <polyline key={chain.join('-')} points={chain.map((i) => POINTS[i].join(',')).join(' ')} />
        ))}
        {showPoints && POINTS.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={[4, 8, 12, 16, 20].includes(i) ? 6 : 4} />
        ))}
      </g>
    </svg>
  )
}
