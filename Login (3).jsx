import { useEffect, useState } from 'react'
import { supabase, currentUser } from './cloud.js'
import './login.css'

export default function Login({ onNavigate }) {
  const [user, setUser] = useState(null)
  const [joining, setJoining] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    currentUser().then(setUser)
  }, [])

  // A reload makes the app load this account's recordings
  const enter = () => {
    window.location.hash = '/videos'
    window.location.reload()
  }

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setMessage('')
    const emailRedirectTo = window.location.origin + window.location.pathname
    const { data, error } = joining
      ? await supabase.auth.signUp({ email, password, options: { emailRedirectTo } })
      : await supabase.auth.signInWithPassword({ email, password })
    setBusy(false)
    if (error) setMessage(error.message)
    else if (data.session) enter()
    else setMessage('Check your email to confirm, then log in.')
  }

  const google = async () => {
    const redirectTo = window.location.origin + window.location.pathname
    const { error } = await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo } })
    if (error) setMessage(error.message)
  }

  const switchTo = (next) => {
    setJoining(next)
    setMessage('')
  }

  const logOut = async () => {
    await supabase.auth.signOut()
    window.location.reload()
  }

  return (
    <main className="login">
      <section className="login-play" aria-hidden="true">
        <h1>Drop the needle.</h1>
        <div className="vinyl-wrap">
          <div className="vinyl" />
          <div className="tonearm">
            <div className="tonearm-base" />
            <div className="tonearm-arm">
              <div className="tonearm-head" />
            </div>
          </div>
        </div>
      </section>

      <section className="login-side">
        {user ? (
          <div className="login-box">
            <h2>You are logged in</h2>
            <p>{user.email}</p>
            <button className="button button-primary button-large" onClick={() => onNavigate('videos')}>
              Open my videos
            </button>
            <button className="button" onClick={logOut}>
              Log out
            </button>
          </div>
        ) : (
          <form className="login-box" onSubmit={submit}>
            <h2>{joining ? 'Create your account' : 'Welcome back'}</h2>

            <div className="login-tabs">
              {[
                ['Log in', false],
                ['Sign up', true],
              ].map(([label, value]) => (
                <button
                  key={label}
                  type="button"
                  className={`login-tab ${joining === value ? 'is-active' : ''}`}
                  aria-pressed={joining === value}
                  onClick={() => switchTo(value)}
                >
                  {label}
                </button>
              ))}
            </div>

            <button type="button" className="button button-large login-google" onClick={google}>
              Continue with Google
            </button>

            <p className="login-or">or use email</p>

            <label>
              Email
              <input
                type="email"
                required
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>

            <label>
              Password
              <input
                type={show ? 'text' : 'password'}
                required
                minLength={6}
                autoComplete={joining ? 'new-password' : 'current-password'}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </label>

            <label className="login-check">
              <input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} />
              Show password
            </label>

            <button className="button button-primary button-large" disabled={busy}>
              {busy ? 'Please wait…' : joining ? 'Create account' : 'Log in'}
            </button>

            <p role="status" className="login-message">
              {message}
            </p>

            <button type="button" className="login-link" onClick={() => onNavigate('dashboard')}>
              Continue without an account
            </button>
          </form>
        )}
      </section>
    </main>
  )
}
