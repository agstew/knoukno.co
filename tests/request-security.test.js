import test from 'node:test'
import assert from 'node:assert/strict'
import { readSmallJson, enforceLimit, requestErrorResponse } from '../lib/request-security.js'
import { GET as me } from '../app/api/auth/me/route.js'
import { POST as login } from '../app/api/auth/login/route.js'
function request(body, headers = { 'Content-Type': 'application/json' }) { return new Request('https://www.knoukno.co/api/auth/login', { method: 'POST', headers, body }) }
test('rejects oversized, malformed and non-object input before processing', async () => {
  for (const body of ['null', '[]', 'invalid', '"text"']) await assert.rejects(readSmallJson(request(body)), /Invalid/)
  await assert.rejects(readSmallJson(request('x'.repeat(9000))), error => error.status === 413)
  await assert.rejects(readSmallJson(request('{}', {})), error => error.status === 415)
  assert.deepEqual(await readSmallJson(request('{"email":"test@example.invalid"}')), { email: 'test@example.invalid' })
})
test('atomic rate buckets reject excess attempts and reset in a new window', async () => {
  const map = new Map()
  const collection = { async findOneAndUpdate(filter) { const count = (map.get(filter._id) || 0) + 1; map.set(filter._id, count); return { count } } }
  await enforceLimit('test', 2, 1000, { now: 100, collection })
  await enforceLimit('test', 2, 1000, { now: 100, collection })
  await assert.rejects(enforceLimit('test', 2, 1000, { now: 100, collection }), error => {
    const response = requestErrorResponse(error)
    assert.equal(response.status, 429)
    assert.equal(response.headers.get('Retry-After'), '1')
    return true
  })
  await enforceLimit('test', 2, 1000, { now: 1100, collection })
  assert.equal([...map.keys()].every(key => /^[a-f0-9]{64}$/.test(key)), true)
})
test('auth failures do not leak token parser or database errors', async () => {
  const response = await me(new Request('https://www.knoukno.co/api/auth/me', { headers: { authorization: 'Bearer invalid' } }))
  assert.equal(response.status, 401)
  assert.equal(response.headers.get('Cache-Control'), 'no-store')
  assert.deepEqual(await response.json(), { error: 'Please log in again.' })
  const badLogin = await login(request('{"email":{},"password":[]}'))
  assert.equal(badLogin.status, 401)
  assert.deepEqual(await badLogin.json(), { error: 'Invalid email or password.' })
})

test('production authentication refuses a missing or development signing secret', async () => {
  const { verifyToken } = await import('../lib/auth-server.js')
  const oldMode = process.env.NODE_ENV
  const oldSecret = process.env.JWT_SECRET
  try {
    process.env.NODE_ENV = 'production'
    delete process.env.JWT_SECRET
    assert.throws(() => verifyToken('invalid'), /configuration/)
    process.env.JWT_SECRET = 'knoukno-dev-secret'
    assert.throws(() => verifyToken('invalid'), /configuration/)
  } finally {
    if (oldMode === undefined) delete process.env.NODE_ENV; else process.env.NODE_ENV = oldMode
    if (oldSecret === undefined) delete process.env.JWT_SECRET; else process.env.JWT_SECRET = oldSecret
  }
})
