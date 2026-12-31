import './instrument-art.css'

// One line drawing per instrument, on a 100 x 100 canvas
const keys = (y, h) => (
  <>
    {[24, 34, 44, 54, 64, 74].map((x) => <path key={x} d={`M${x} ${y}v${h}`} />)}
    <path className="fill" d={[31, 41, 61, 71].map((x) => `M${x} ${y}h6v${h * 0.6}h-6z`).join('')} />
  </>
)

const ART = {
  piano: <><path d="M14 58V22h28c4 20 20 12 34 20 8 5 10 10 10 16z" /><rect x="14" y="58" width="72" height="18" />{keys(58, 18)}<path d="M20 76v14M80 76v14" /></>,
  synth: <><rect x="10" y="30" width="80" height="44" rx="4" />{keys(52, 22)}<path d="M10 52h80" /><circle cx="22" cy="41" r="4" /><circle cx="36" cy="41" r="4" /><path d="M50 41q5-10 10 0t10 0 10 0" /></>,
  pad: <><rect x="16" y="16" width="68" height="68" rx="6" />{[26, 45, 64].flatMap((x) => [26, 45, 64].map((y) => <rect key={`${x}-${y}`} x={x} y={y} width="11" height="11" rx="2" className={x === y ? 'fill' : undefined} />))}</>,
  guitar: <><path d="M50 42c-13 0-18 8-14 17-14 7-13 31 14 31s28-24 14-31c4-9-1-17-14-17z" /><circle cx="50" cy="63" r="7" /><path d="M46 42V14h8v28M44 8h12v8H44zM42 76h16M48 16v60M52 16v60" /></>,
  flute: <g transform="rotate(-35 50 50)"><rect x="4" y="44" width="92" height="12" rx="6" /><ellipse cx="20" cy="50" rx="4" ry="2.5" />{[42, 52, 62, 72, 82].map((x) => <circle key={x} cx={x} cy="50" r="3" className="fill" />)}</g>,
  epiano: <><rect x="10" y="32" width="80" height="30" rx="8" />{keys(46, 16)}<path d="M10 46h80M18 39h24M62 39h4M72 39h4M22 62l-8 26M78 62l8 26M18 76h64" /></>,
  organ: <><path d="M20 58V34M32 58V20M44 58V12M56 58V12M68 58V20M80 58V34" strokeWidth="7" /><rect x="12" y="60" width="76" height="14" />{keys(60, 14)}<path d="M18 74v16M82 74v16" /></>,
  harmonium: <><rect x="12" y="44" width="76" height="34" rx="3" />{keys(60, 18)}<path d="M12 60h76M18 44V22h64v22M28 22v22M38 22v22M48 22v22M58 22v22M68 22v22M16 78v8M84 78v8" /></>,
  violin: <><path d="M50 34c-10 0-15 6-12 15 5 6 5 8 0 13-8 12 0 26 12 26s20-14 12-26c-5-5-5-7 0-13 3-9-2-15-12-15z" /><path d="M47 34V14h6v20M50 14c-8 0-7-10 0-9M43 54q-3 8 0 16M57 54q3 8 0 16M44 66h12M50 20v56M78 12 24 82" /></>,
  sitar: <g transform="rotate(30 50 50)"><circle cx="50" cy="74" r="18" /><path d="M45 57V8h10v49M55 14h7M55 24h7M45 19h-7M45 29h-7M45 38h10M45 46h10M50 10v70M43 80h14" /><circle cx="50" cy="15" r="7" /></g>,
  musicbox: <><rect x="18" y="52" width="64" height="30" rx="3" /><path d="M18 52l10-30h60l-6 30M82 67h10v-8M44 67h12" /><path d="M50 46V30l14-3v14" /><circle cx="45" cy="46" r="5" className="fill" /><circle cx="59" cy="41" r="5" className="fill" /></>,
  drums: <><ellipse cx="50" cy="56" rx="22" ry="8" /><path d="M28 56v24c6 10 38 10 44 0V56M28 58l11 27 11-20 11 20 11-27" /><ellipse cx="20" cy="30" rx="16" ry="4" /><ellipse cx="80" cy="30" rx="16" ry="4" /><path d="M20 34v54M80 34v54M38 22l20 26M62 22 42 48" /></>,
}

export default function InstrumentArt({ id }) {
  return (
    <span className={`art art-${id}`} aria-hidden="true">
      <svg viewBox="0 0 100 100">{ART[id]}</svg>
    </span>
  )
}
