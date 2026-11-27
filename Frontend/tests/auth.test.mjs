import assert from 'node:assert/strict'
import test from 'node:test'
import { signIn } from '../src/services/auth.js'

const csrf = { headerName: 'X-XSRF-TOKEN', token: 'masked-test-value' }
const credentials = [' admin@example.test ', 'test-only password ']
function responses(t, replies) {
  const calls = []
  t.mock.method(globalThis, 'fetch', async (path, options) => {
    calls.push({ path, ...options })
    const reply = replies[calls.length - 1]
    assert.ok(reply, 'Unexpected API request')
    return Response.json(reply[1], { status: reply[0] })
  })
  return calls
}

test('sends the masked CSRF and cookies, then validates the access token against Spring', async (t) => {
  const identity = { userId: 'example-user', role: 'ADMIN' }
  const calls = responses(t, [[200, csrf], [200, { accessToken: 'test-token' }], [200, identity]])
  assert.deepEqual(await signIn(...credentials), { ...identity, accessToken: 'test-token' })
  assert.deepEqual(calls.map((c) => c.path), ['/api/v1/auth/csrf', '/api/v1/auth/login', '/api/v1/dashboard'])
  assert.ok(calls.every((c) => c.credentials === 'include' && c.cache === 'no-store'))
  assert.equal(calls[1].method, 'POST')
  assert.equal(calls[1].headers[csrf.headerName], csrf.token)
  assert.deepEqual(JSON.parse(calls[1].body), { email: 'admin@example.test', password: credentials[1] })
  assert.equal(calls[2].headers.Authorization, 'Bearer test-token')
})

test('stops on bad credentials before requesting the dashboard', async (t) => {
  const calls = responses(t, [[200, csrf], [401, { message: 'Invalid email or password' }]])
  await assert.rejects(signIn(...credentials), /INVALID_CREDENTIALS/)
  assert.equal(calls.length, 2)
})

test('rejects a principal without the administrator role', async (t) => {
  responses(t, [[200, csrf], [200, { accessToken: 'test-token' }], [200, { userId: 'example-user', role: 'GUEST' }]])
  await assert.rejects(signIn(...credentials), /ACCESS_DENIED/)
})
