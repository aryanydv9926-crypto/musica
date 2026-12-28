import { currentUser, cloudLoad, cloudSave, cloudRemove } from './cloud.js'

// Takes (with audio) go in IndexedDB, small preferences in localStorage
const open = () =>
  new Promise((resolve, reject) => {
    const req = indexedDB.open('musica', 1)
    req.onupgradeneeded = () => req.result.createObjectStore('takes', { keyPath: 'id' })
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })

const run = async (mode, action) => {
  const db = await open()
  return new Promise((resolve, reject) => {
    const tx = db.transaction('takes', mode)
    const req = action(tx.objectStore('takes'))
    tx.oncomplete = () => resolve(req.result)
    tx.onerror = tx.onabort = () => reject(tx.error)
  })
}

// Logged in: takes live in Supabase. Logged out: in this browser.
export const loadTakes = async () => {
  const user = await currentUser()
  return user ? cloudLoad(user) : (await run('readonly', (s) => s.getAll())).reverse()
}
export const saveTake = async (take) => {
  const user = await currentUser()
  return user ? cloudSave(user, take) : run('readwrite', (s) => s.put(take))
}
export const removeTake = async (id) => {
  const user = await currentUser()
  return user ? cloudRemove(user, id) : run('readwrite', (s) => s.delete(id))
}

export const loadPref = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(`musica:${key}`)) ?? fallback
  } catch {
    return fallback
  }
}
export const savePref = (key, value) => {
  try {
    localStorage.setItem(`musica:${key}`, JSON.stringify(value))
  } catch {
    // Storage is blocked or full: the app still works
  }
}
