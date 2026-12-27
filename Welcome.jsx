import { ArrowRight } from 'lucide-react'
import Logo from './Logo.jsx'
import HandSkeleton from './HandSkeleton.jsx'

export default function Welcome({ onEnter }) {
  return (
    <div className="welcome">
      <header>
        <Logo />
      </header>

      <main>
        <div className="welcome-hand welcome-hand-left">
          <HandSkeleton side="left" />
          <p>Left hand shapes chords</p>
        </div>

        <div className="welcome-copy">
          <h1>Play music with your hands in the air</h1>
          <p>
            A studio that will turn the movement in front of your webcam into notes,
            chords and volume. Camera and hand tracking work now; sound comes next.
          </p>
          <div className="welcome-actions">
            <button className="button button-primary button-large" onClick={() => onEnter('dashboard')}>
              Enter the studio <ArrowRight size={18} />
            </button>
            <button className="button button-large" onClick={() => onEnter('tracking')}>
              See the gestures
            </button>
          </div>
        </div>

        <div className="welcome-hand welcome-hand-right">
          <HandSkeleton side="right" />
          <p>Right hand plays melody</p>
        </div>
      </main>

      <div className="strings" aria-hidden="true">
        {Array.from({ length: 48 }, (_, i) => (
          <i key={i} style={{ '--h': `${18 + Math.abs(Math.sin(i * 0.42)) * 82}%`, '--d': `${(i % 12) * -0.17}s` }} />
        ))}
      </div>
    </div>
  )
}
