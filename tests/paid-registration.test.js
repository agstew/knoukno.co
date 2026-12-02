import test from 'node:test'
import assert from 'node:assert/strict'
import { paidSubscription, approvalUrl } from '../lib/paypal-live.js'
import { createUserAccount } from '../lib/auth-server.js'
const intent = { id: 'intent', subscriptionId: 'I-TEST', createdAt: new Date('2026-12-01T00:00:00Z') }
const expected = { id: 'P-TEST', amount: '299.00' }
const subscription = { id: 'I-TEST', plan_id: 'P-TEST', custom_id: 'intent', status: 'ACTIVE' }
const payment = { id: 'transaction', status: 'COMPLETED', time: '2026-12-01T01:00:00Z', amount_with_breakdown: { gross_amount: { currency_code: 'USD', value: '299.00' } } }
test('only a completed payment for the bound subscription unlocks registration', () => {
  assert.equal(paidSubscription(subscription, [payment], intent, expected), true)
  for (const change of [{ id: 'I-OTHER' }, { custom_id: 'other' }, { plan_id: 'P-OTHER' }, { status: 'APPROVED' }, { status: 'CANCELLED' }]) assert.equal(paidSubscription({ ...subscription, ...change }, [payment], intent, expected), false)
  assert.equal(paidSubscription(subscription, [], intent, expected), false)
  for (const change of [{ status: 'PENDING' }, { status: 'REFUNDED' }, { time: '2024-01-01' }, { id: '' }, { amount_with_breakdown: { gross_amount: { currency_code: 'USD', value: '1.00' } } }, { amount_with_breakdown: { gross_amount: { currency_code: 'EUR', value: '299.00' } } }]) assert.equal(paidSubscription(subscription, [{ ...payment, ...change }], intent, expected), false)
})
test('Member Bonus verification accepts the $139 initial setup payment', () => {
  const memberBonusExpected = { id: 'P-MEMBER-BONUS', amount: '39.00', firstPayment: '139.00' }
  const memberBonusSubscription = { id: 'I-TEST', plan_id: 'P-MEMBER-BONUS', custom_id: 'intent', status: 'ACTIVE' }
  const memberBonusPayment = { ...payment, amount_with_breakdown: { gross_amount: { currency_code: 'USD', value: '139.00' } } }
  assert.equal(paidSubscription(memberBonusSubscription, [memberBonusPayment], intent, memberBonusExpected), true)
})
test('approval redirects only go to PayPal', () => {
  assert.equal(approvalUrl({ links: [{ rel: 'approve', href: 'https://www.paypal.com/checkoutnow?token=test' }] }), 'https://www.paypal.com/checkoutnow?token=test')
  for (const href of ['https://evil.test/', 'http://www.paypal.com/', 'https://www.paypal.com@evil.test/']) assert.throws(() => approvalUrl({ links: [{ rel: 'approve', href }] }))
})
test('concurrent registration cannot reuse the same receipt for two accounts', async () => {
  const receipt = `I-${Date.now()}`
  const results = await Promise.allSettled(['one','two'].map(name => createUserAccount({ fullName: name, email: `${name}-${receipt}@example.invalid`, password: 'test-only-password', paymentReceipt: receipt })))
  assert.equal(results.filter(r => r.status === 'fulfilled').length, 1)
  assert.equal(results.filter(r => r.status === 'rejected').length, 1)
})
