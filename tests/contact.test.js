import test from 'node:test'
import assert from 'node:assert/strict'
import { handleContact } from '../lib/contact.js'
import { RequestError } from '../lib/request-security.js'

const env = { NODE_ENV: 'production', RESEND_API_KEY: 'test-key', RESEND_FROM: 'sender@example.test' }
const request = (body, origin = 'https://www.knoukno.co') => new Request('https://www.knoukno.co/api/contact', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', Origin: origin },
  body: JSON.stringify(body),
})

test('contact form submits a message to the business with the visitor as reply-to', async () => {
  let sent
  const response = await handleContact(request({ email: ' Person@Example.com ', message: ' Need help ' }), {
    env,
    limit: async () => {},
    send: async (payload) => { sent = payload; return { data: { id: 'test-id' } } },
  })
  assert.equal(response.status, 200)
  assert.equal(response.headers.get('Cache-Control'), 'no-store')
  assert.equal(sent.to, 'knoukno006@gmail.com')
  assert.equal(sent.replyTo, 'person@example.com')
  assert.equal(sent.text, 'Need help')
})

test('contact form rejects invalid input and cross-origin requests without sending', async () => {
  const deps = { env, limit: async () => {}, send: async () => { throw new Error('Unexpected send') } }
  for (const body of [
    { email: 'bad email', message: 'Hello' },
    { email: 'person@example.com\nBcc: other@example.com', message: 'Hello' },
    { email: 'person@example.com', message: ' ' },
    { email: 'person@example.com', message: 'x'.repeat(5001) },
  ]) {
    assert.equal((await handleContact(request(body), deps)).status, 400)
  }
  assert.equal((await handleContact(request({ email: 'person@example.com', message: 'Hello' }, 'https://other.example'), deps)).status, 403)
  assert.equal((await handleContact(request({ email: 'person@example.com', message: 'x'.repeat(33000) }), deps)).status, 413)
})

test('rate limits and email delivery errors are surfaced', async () => {
  const input = { email: 'person@example.com', message: 'Hello' }
  const limited = await handleContact(request(input), { env, limit: async () => { throw new RequestError('Too many attempts.', 429, 60) } })
  assert.equal(limited.status, 429)
  assert.equal(limited.headers.get('Retry-After'), '60')
  const originalError = console.error
  console.error = () => {}
  try {
    const failed = await handleContact(request(input), { env, limit: async () => {}, send: async () => ({ error: { message: 'delivery failed' } }) })
    assert.equal(failed.status, 503)
    assert.match((await failed.json()).error, /Unable to send/)
    const unconfigured = await handleContact(request(input), { env: { NODE_ENV: 'production' } })
    assert.equal(unconfigured.status, 503)
    const storageUnavailable = await handleContact(request(input), { env, limit: async () => { throw new Error('Storage unavailable') } })
    assert.equal(storageUnavailable.status, 503)
  } finally {
    console.error = originalError
  }
})
