// A tiny external store. Only components that show hand data re-render when it changes.
import { useSyncExternalStore } from 'react'

const EMPTY = { model: 'idle', count: 0, left: null, right: null, attempt: 0 }

let state = EMPTY
let signature = JSON.stringify(EMPTY)
const listeners = new Set()

export function publish(patch) {
  const next = { ...state, ...patch }
  const nextSignature = JSON.stringify(next)
  if (nextSignature === signature) return
  state = next
  signature = nextSignature
  listeners.forEach((listener) => listener())
}

export const clearHands = () => publish({ count: 0, left: null, right: null })
export const resetTracking = () => publish({ model: 'idle', count: 0, left: null, right: null })
export const retryModel = () => publish({ attempt: state.attempt + 1 })

const subscribe = (listener) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export const useTracking = () => useSyncExternalStore(subscribe, () => state)
