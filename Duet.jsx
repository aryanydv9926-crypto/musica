import { useEffect, useState } from 'react'
import { Circle, Square } from 'lucide-react'
import Panel from './Panel.jsx'
import CameraStage from './CameraStage.jsx'
import { useStudio } from './StudioContext.jsx'
import { setBackingSong } from './audio.js'
import { supabase, currentUser } from './cloud.js'

const bucket = () => supabase.storage.from('duets')
const linkFor = (path) => `${window.location.origin}${window.location.pathname}#/duet/${path}`

// path is empty on your own Duet page, or "userId/fileId" when opened from a shared link
export default function Duet({ path }) {
  const { takes, recording, toggleRecording, running, start, stop } = useStudio()
  const [user, setUser] = useState(null)
  const [shared, setShared] = useState([])
  const [friend, setFriend] = useState('')
  const [link, setLink] = useState('')
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const [since] = useState(() => Date.now())
  // The duet recorded during this visit
  const mine = path ? takes.find((t) => t.id >= since) : null

  const refresh = async (u) => {
    const { data, error } = await bucket().list(u.id, { sortBy: { column: 'created_at', order: 'desc' } })
    if (error) return setNote('Could not load your shared links. Check the duet setup in Supabase.')
    setShared(data)
  }

  useEffect(() => {
    currentUser().then((u) => {
      setUser(u ?? null)
      if (u) refresh(u)
    })
  }, [])

  // Load the friend's take and use it as the backing track
  useEffect(() => {
    if (!path) return
    let url = ''
    let cancelled = false
    setFriend('')
    setNote('Loading your friend’s take…')
    const load = async () => {
      const res = await fetch(bucket().getPublicUrl(path).data.publicUrl)
      if (!res.ok) throw new Error('missing')
      const blob = await res.blob()
      if (cancelled) return
      await setBackingSong(blob)
      if (cancelled) return setBackingSong(null)
      url = URL.createObjectURL(blob)
      setFriend(url)
      setNote('')
    }
    load().catch(() => !cancelled && setNote('Could not open this duet. The link may be wrong or removed, or this browser cannot play it. Try Chrome.'))
    return () => {
      cancelled = true
      setBackingSong(null)
      if (url) URL.revokeObjectURL(url)
    }
  }, [path])

  const share = async (take) => {
    setBusy(true)
    setNote('Uploading…')
    const file = `${user.id}/${crypto.randomUUID()}`
    const { error } = await bucket().upload(file, take.blob, { contentType: take.blob.type })
    if (error) setNote(`Could not share: ${error.message}`)
    else {
      setLink(linkFor(file))
      setNote('Send this link to your friend.')
      await refresh(user)
    }
    setBusy(false)
  }

  const copy = (text) => navigator.clipboard.writeText(text).then(() => setNote('Link copied.'), () => setNote(text))

  const remove = async (name) => {
    const { error } = await bucket().remove([`${user.id}/${name}`])
    if (error) return setNote(`Could not remove: ${error.message}`)
    setLink('')
    refresh(user)
  }

  const shareButton = (take) =>
    user ? (
      <button className="button" disabled={busy} onClick={() => share(take)}>Share</button>
    ) : (
      <a className="button" href="#/login">Log in to share</a>
    )

  return (
    <div className="stack">
      {note && <p role="status">{note}</p>}
      {link && (
        <Panel title="Your link">
          <input readOnly value={link} aria-label="Duet link" style={{ width: '100%' }} onFocus={(e) => e.target.select()} />
          <button className="button button-primary" onClick={() => copy(link)}>Copy link</button>
        </Panel>
      )}

      {path ? (
        <>
          <Panel title="Your friend’s take">
            {friend && <video src={friend} controls playsInline style={{ width: '100%', maxWidth: 360 }} />}
            <p className="hint">Wear headphones. Press record and sing along: your friend’s take starts with it. Press stop when you finish.</p>
            <button className="button" onClick={running ? stop : start}>{running ? 'Turn camera off' : 'Turn camera on'}</button>
            <button className="button button-primary" onClick={toggleRecording} disabled={!friend && !recording}>
              {recording ? <Square size={16} /> : <Circle size={16} />} {recording ? 'Stop' : 'Record duet'}
            </button>
            {mine && !recording && <p>Duet saved: {mine.name} {shareButton(mine)}</p>}
          </Panel>
          {running && <CameraStage />}
        </>
      ) : (
        <Panel title="Share a take">
          <p className="hint">Anyone who has the link can watch and hear the take, including your camera video.</p>
          {takes.length === 0 && <p className="empty">No takes yet. <a href="#/recording">Record one first.</a></p>}
          <ul className="takes">
            {takes.map((take) => (
              <li key={take.id}>
                <div className="take-info"><strong>{take.name}</strong><small>{take.date}</small></div>
                {shareButton(take)}
              </li>
            ))}
          </ul>
        </Panel>
      )}

      {shared.length > 0 && (
        <Panel title="Shared links">
          <ul className="takes">
            {shared.map((f) => (
              <li key={f.name}>
                <div className="take-info"><strong>{new Date(f.created_at).toLocaleString('en-IN')}</strong></div>
                <button className="button" onClick={() => copy(linkFor(`${user.id}/${f.name}`))}>Copy link</button>
                <button className="button" onClick={() => remove(f.name)}>Stop sharing</button>
              </li>
            ))}
          </ul>
        </Panel>
      )}
    </div>
  )
}
