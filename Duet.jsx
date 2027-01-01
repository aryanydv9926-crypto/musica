import { useEffect, useRef, useState } from 'react'
import { Circle, Square } from 'lucide-react'
import Panel from './Panel.jsx'
import CameraStage from './CameraStage.jsx'
import { useStudio } from './StudioContext.jsx'
import { setBackingSong } from './audio.js'
import { supabase, currentUser } from './cloud.js'

const bucket = () => supabase.storage.from('duets')
// Fills one half of the picture, cropping the edges so nobody looks stretched
const drawHalf = (g, video, x) => {
  const w = video.videoWidth
  const h = video.videoHeight
  if (!w || !h) return
  const scale = Math.max(480 / w, 360 / h)
  const sw = 480 / scale
  const sh = 360 / scale
  g.drawImage(video, (w - sw) / 2, (h - sh) / 2, sw, sh, x, 0, 480, 360)
}

// One video with your friend on the left and you on the right
function sideBySide(friendVideo, cameraStream) {
  const me = document.createElement('video')
  me.muted = true
  me.playsInline = true
  me.srcObject = cameraStream
  me.play().catch(() => {})

  const canvas = document.createElement('canvas')
  canvas.width = 960
  canvas.height = 360
  const g = canvas.getContext('2d')
  const draw = () => {
    g.fillStyle = '#000'
    g.fillRect(0, 0, 960, 360)
    drawHalf(g, friendVideo, 0)
    drawHalf(g, me, 480)
  }
  draw()
  const timer = setInterval(draw, 1000 / 30)
  const stream = canvas.captureStream(30)

  return {
    stream,
    end: () => {
      clearInterval(timer)
      stream.getTracks().forEach((t) => t.stop())
      me.srcObject = null
    },
  }
}

const linkFor = (path) => `${window.location.origin}${window.location.pathname}#/duet/${path}`

// path is empty on your own Duet page, or "userId/fileId" when opened from a shared link
export default function Duet({ path }) {
  const { takes, recording, toggleRecording, running, start, stop, camera } = useStudio()
  const [user, setUser] = useState(null)
  const [shared, setShared] = useState([])
  const [friend, setFriend] = useState('')
  const [link, setLink] = useState('')
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const [since] = useState(() => Date.now())
  // The duet recorded during this visit
  const mine = path ? takes.find((t) => t.id >= since) : null

  const friendVideo = useRef(null)
  const picture = useRef(null)

  const endPicture = () => {
    if (!picture.current) return
    picture.current.end()
    picture.current = null
    const video = friendVideo.current
    if (video) {
      video.pause()
      video.muted = false
    }
  }
  useEffect(() => () => endPicture(), [])

  const record = async () => {
    if (recording) {
      await toggleRecording()
      endPicture()
      return
    }
    if (picture.current) return
    const video = friendVideo.current
    // Muted because the recorder already plays your friend's sound
    video.muted = true
    video.currentTime = 0
    picture.current = sideBySide(video, camera.stream)
    try {
      await toggleRecording(picture.current.stream)
      await video.play().catch(() => {})
    } catch {
      endPicture()
      setNote('Could not start recording.')
    }
  }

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
            {friend && <video ref={friendVideo} src={friend} controls playsInline style={{ width: '100%', maxWidth: 360 }} />}
            <p className="hint">Wear headphones. Turn the camera on, then press record and sing along: your friend’s take starts with it. Press stop when you finish.</p>
            <button className="button" onClick={running ? stop : start} disabled={recording}>{running ? 'Turn camera off' : 'Turn camera on'}</button>
            <button className="button button-primary" onClick={record} disabled={!recording && (!friend || !running)}>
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
