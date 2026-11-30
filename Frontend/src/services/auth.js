import { apiFetch, csrfHeader } from './api.js'

export async function signIn(email, password, signal) {
  const csrf = await csrfHeader(signal)
  const login = await apiFetch('/auth/login', {
    method: 'POST', signal,
    headers: { ...csrf, 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ email: email.trim(), password }),
  })
  if (login.status === 401) throw new Error('INVALID_CREDENTIALS')
  if (!login.ok) throw new Error('LOGIN_UNAVAILABLE')
  const { accessToken } = await login.json()
  if (typeof accessToken !== 'string' || !accessToken) throw new Error('LOGIN_UNAVAILABLE')

  const dashboard = await apiFetch('/dashboard', {
    signal, headers: { Authorization: 'Bearer ' + accessToken, Accept: 'application/json' },
  })
  if (dashboard.status === 401 || dashboard.status === 403) throw new Error('ACCESS_DENIED')
  if (!dashboard.ok) throw new Error('LOGIN_UNAVAILABLE')
  const identity = await dashboard.json()
  if (!identity?.userId || identity.role !== 'ADMIN') throw new Error('ACCESS_DENIED')
  return { accessToken, userId: identity.userId, role: identity.role }
}
