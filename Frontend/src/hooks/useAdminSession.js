import { useSyncExternalStore } from 'react'

let session = null
let expiresTimer
const listeners = new Set()

function clearSession() {
  clearTimeout(expiresTimer)
  session = null
  listeners.forEach((listener) => listener())
}

export function startAdminSession(identity) {
  // Spring authenticates the token. Its exp claim only schedules the local UI timeout.
  const payload = identity.accessToken.split('.')[1]
  const claims = JSON.parse(atob(payload.replaceAll('-', '+').replaceAll('_', '/')))
  const expiresAt = Number(claims.exp) * 1000
  if (!Number.isFinite(expiresAt) || expiresAt <= Date.now()) throw new Error('ACCESS_DENIED')
  clearTimeout(expiresTimer)
  session = { ...identity, expiresAt }
  expiresTimer = setTimeout(clearSession, Math.max(0, expiresAt - Date.now()))
  listeners.forEach((listener) => listener())
}

function subscribe(listener) {
  listeners.add(listener)
  const check = () => { if (session && Date.now() >= session.expiresAt) clearSession() }
  document.addEventListener('visibilitychange', check)
  window.addEventListener('pageshow', check)
  return () => {
    listeners.delete(listener)
    document.removeEventListener('visibilitychange', check)
    window.removeEventListener('pageshow', check)
  }
}

export function useAdminSession() {
  return useSyncExternalStore(subscribe, () => session, () => null)
}
