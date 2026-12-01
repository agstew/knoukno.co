import test from 'node:test'
import assert from 'node:assert/strict'
import { POST } from '../app/api/auth/register/route.js'

test('registration rejects unpaid requests and browser-supplied payment claims', async () => {
  for (const body of [{}, { fullName: 'Test', email: 'test@example.invalid', password: 'example-password' }, { paid: true, paymentStatus: 'COMPLETED', transactionId: 'fake' }]) {
    const response = await POST(new Request('https://www.knoukno.co/api/auth/register', { method: 'POST', body: JSON.stringify(body) }))
    assert.equal(response.status, 402)
    assert.equal(response.headers.get('cache-control'), 'no-store')
    const result = await response.json()
    assert.equal(result.code, 'PAYMENT_REQUIRED')
    assert.equal(result.token, undefined)
    assert.equal(result.user, undefined)
  }
})
