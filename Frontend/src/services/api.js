const apiBase = (import.meta.env?.VITE_API_BASE_URL || '/api/v1').replace(/\/+$/, '')

export function apiFetch(path, options = {}) {
  return fetch(apiBase + path, { ...options, credentials: 'include', cache: 'no-store' })
}

export async function csrfHeader(signal) {
  const response = await apiFetch('/auth/csrf', { signal, headers: { Accept: 'application/json' } })
  if (!response.ok) throw new Error('CSRF_UNAVAILABLE')
  const { headerName, token } = await response.json()
  if (!/^X-[\w-]+$/i.test(headerName) || typeof token !== 'string' || !token) throw new Error('CSRF_UNAVAILABLE')
  return { [headerName]: token }
}
