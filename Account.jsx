import { useEffect, useState } from 'react'
import Panel from './Panel.jsx'
import { supabase, currentUser } from './cloud.js'

export default function Account() {
  const [user, setUser] = useState(null)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    currentUser().then(setUser)
  }, [])

  const signIn = async () => {
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) setMessage(error.message)
    else window.location.reload()
  }

  const signUp = async () => {
    const emailRedirectTo = window.location.origin + window.location.pathname
    const { data, error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo } })
    if (error) setMessage(error.message)
    else if (data.session) window.location.reload()
    else setMessage('Check your email to confirm, then log in.')
  }

  const signOut = async () => {
    await supabase.auth.signOut()
    window.location.reload()
  }

  return (
    <Panel title="Account">
      {user ? (
        <p>Saving online as {user.email} <button className="button" onClick={signOut}>Log out</button></p>
      ) : (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <input type="email" placeholder="Email" aria-label="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <input type="password" placeholder="Password (6+ characters)" aria-label="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
          <button className="button" onClick={signIn}>Log in</button>
          <button className="button" onClick={signUp}>Sign up</button>
          <p>{message || 'Not logged in: takes stay in this browser only.'}</p>
        </div>
      )}
    </Panel>
  )
}
