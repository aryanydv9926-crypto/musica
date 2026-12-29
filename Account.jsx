import { useEffect, useState } from 'react'
import Panel from './Panel.jsx'
import { currentUser } from './cloud.js'

export default function Account() {
  const [user, setUser] = useState(null)

  useEffect(() => {
    currentUser().then(setUser)
  }, [])

  return (
    <Panel title="Account">
      <p>{user ? `Saving online as ${user.email}` : 'Not logged in: takes stay in this browser only.'}</p>
      <a className="button" href="#/login">{user ? 'Manage account' : 'Log in'}</a>
    </Panel>
  )
}
