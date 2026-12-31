import { useState } from 'react'
import { Upload } from 'lucide-react'
import Panel from './Panel.jsx'
import { useStudio } from './StudioContext.jsx'
import { INSTRUMENTS } from './sampleData.js'
import { analyzeFile, buildGuide } from './songAnalysis.js'
import { loadPref, savePref } from './storage.js'
import './guide.css'

export default function SongGuide({ onNavigate }) {
  const [guide, setGuide] = useState(() => loadPref('songGuide', null))
  const [song, setSong] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const { setInstrumentId, setTuneId, setSongTune, setOctave } = useStudio()

  const upload = async (e) => {
    const file = e.target.files[0]
    e.target.value = ''
    if (!file) return
    if (file.size > 30 * 1024 * 1024) return setError('Choose a file smaller than 30 MB.')
    setBusy(true)
    setError('')
    setGuide(null)
    try {
      const next = buildGuide(await analyzeFile(file), file.name)
      setGuide(next)
      savePref('songGuide', next)
      setSong(URL.createObjectURL(file))
    } catch (err) {
      setError(err.message)
    }
    setBusy(false)
  }

  const apply = () => {
    setSongTune(guide.tune)
    setTuneId('song')
    setInstrumentId(guide.instrument)
    setOctave(guide.octave)
    onNavigate('studio')
  }

  const instrument = guide && INSTRUMENTS.find((i) => i.id === guide.instrument)

  return (
    <div className="stack">
      <Panel title="Upload a song">
        <label className={`button button-primary button-large guide-upload ${busy ? 'is-busy' : ''}`}>
          <Upload size={18} />
          {busy ? 'Listening to your song…' : 'Choose a song'}
          <input type="file" accept="audio/*" className="sr-only" onChange={upload} disabled={busy} />
        </label>
        <p className="hint">MP3 or WAV, up to 30 MB. The song stays on your device.</p>
        {error && <p className="guide-error" role="alert">{error}</p>}
        {song && !busy && <audio className="guide-player" src={song} controls />}
      </Panel>

      {guide && (
        <>
          <Panel title={guide.name}>
            <dl className="guide-facts">
              <div><dt>Tone (key)</dt><dd>{guide.key}</dd></div>
              <div><dt>Instrument</dt><dd>{instrument.name}</dd></div>
              <div><dt>Speed</dt><dd>{guide.bpm ? `${guide.bpm} BPM, ${guide.speed}` : guide.speed}</dd></div>
              <div><dt>Octave</dt><dd>{guide.octave}</dd></div>
            </dl>
            <p>{guide.why}</p>
            {!guide.sure && <p className="hint">The key is hard to hear in this song. If it sounds wrong, it may be {guide.other}.</p>}
          </Panel>

          <Panel title="How to play it">
            <ol className="guide-steps">
              <li>Press the button below to set up the studio, then press Start and allow the camera.</li>
              <li>
                Left hand plays chords. Move it from low to high for:
                <span className="guide-chips">{guide.tune.chords.map((c, i) => <b key={i}>{c.chord}</b>)}</span>
              </li>
              <li>
                Right hand plays the melody. Move it from low to high for:
                <span className="guide-chips">{guide.tune.scale.map((n) => <b key={n}>{n}</b>)}</span>
              </li>
              <li>Pinch your right thumb and finger closer to play softer, wider to play louder.</li>
              <li>Play the song and change chords slowly, about once every four beats. Trust your ear.</li>
            </ol>
            <button className="button button-primary" onClick={apply}>Use these settings in Studio</button>
          </Panel>
        </>
      )}
    </div>
  )
}
