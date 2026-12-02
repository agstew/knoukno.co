import { readSmallJson, limitRequest } from './request-security.js'
import { MongoClient } from 'mongodb'
import { createHash, randomBytes, randomUUID } from 'node:crypto'
import { expectedLivePlan, inspectLivePlan, liveRequest, paidSubscription, approvalUrl } from './paypal-live.js'

const origin = 'https://www.knoukno.co'
const cookieName = 'knoukno_checkout'
export const noStore = { 'Cache-Control': 'no-store' }
export function checkoutKey(request) {
  const value = request.headers.get('cookie')?.split(';').map(x => x.trim()).find(x => x.startsWith(`${cookieName}=`))?.slice(cookieName.length + 1)
  return /^[a-f0-9]{64}$/.test(value || '') ? createHash('sha256').update(value).digest('hex') : null
}
export function sameOrigin(request) { return request.headers.get('origin') === origin }
export async function checkoutDb(callback) {
  if (!process.env.MONGODB_URI) throw new Error('Payment storage unavailable.')
  const client = new MongoClient(process.env.MONGODB_URI)
  try { await client.connect(); return await callback(client.db()) } finally { await client.close() }
}
export async function findCheckout(request, db) {
  const key = checkoutKey(request)
  if (!key) return null
  return db.collection('registration_checkouts').findOne({ _id: key })
}
export async function verifyCheckout(intent) {
  if (!intent?.subscriptionId) return false
  const expected = expectedLivePlan(intent.planName || 'Pro-Bonus')
  const subscription = await liveRequest(`/v1/billing/subscriptions/${encodeURIComponent(intent.subscriptionId)}`)
  if (subscription.status !== 'ACTIVE' || subscription.id !== intent.subscriptionId || subscription.custom_id !== intent.id || subscription.plan_id !== expected.id) return false
  const start = new Date(intent.createdAt).toISOString()
  const end = new Date().toISOString()
  const result = await liveRequest(`/v1/billing/subscriptions/${encodeURIComponent(intent.subscriptionId)}/transactions?start_time=${encodeURIComponent(start)}&end_time=${encodeURIComponent(end)}`)
  return paidSubscription(subscription, result.transactions || [], intent, expected)
}
export async function startCheckout(request) {
  if (!sameOrigin(request)) return Response.json({ error: 'Please start checkout from www.knoukno.co.' }, { status: 403, headers: noStore })
  const body = await readSmallJson(request)
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
  const planName = typeof body.planName === 'string' ? body.planName : 'Pro-Bonus'
  if (!['Member', 'Member-Bonus', 'Pro', 'Pro-Bonus'].includes(planName)) {
    return Response.json({ error: 'Select one of the four Kno U Kno plans.' }, { status: 400, headers: noStore })
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return Response.json({ error: 'Enter a valid email address.' }, { status: 400, headers: noStore })
  await limitRequest(request, 'checkout-start', { subject: email, limit: 20 })
  return checkoutDb(async db => {
    if (await db.collection('users').findOne({ email })) return Response.json({ error: 'This email already has an account. Please log in instead.' }, { status: 409, headers: noStore })
    let intent = await findCheckout(request, db)
    let cookie
    if (intent && (intent.email !== email || (intent.planName && intent.planName !== planName))) {
      return Response.json({ error: 'Continue with the email and plan used to start this checkout. Contact us if you need to change them.' }, { status: 409, headers: noStore })
    }
    if (!intent) {
      const token = randomBytes(32).toString('hex')
      intent = { _id: createHash('sha256').update(token).digest('hex'), id: randomUUID(), email, planName, createdAt: new Date() }
      await db.collection('registration_checkouts').insertOne(intent)
      cookie = `${cookieName}=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=2592000`
    }
    const headers = { ...noStore, ...(cookie ? { 'Set-Cookie': cookie } : {}) }
    // Persist the browser binding before making any remote call, so retries share an intent.
    if (cookie) return Response.json({ retry: true }, { headers })
    if (intent.subscriptionId) return Response.json({ approvalUrl: intent.approvalUrl }, { headers })
    // PayPal keeps idempotency keys for 72 hours; never recreate an uncertain old request.
    if (Date.now() - new Date(intent.createdAt).getTime() > 48 * 60 * 60 * 1000) return Response.json({ error: 'This checkout needs assistance. Contact knoukno006@gmail.com before starting another payment.' }, { status: 409, headers })
    const plan = await inspectLivePlan(planName)
    const subscription = await liveRequest('/v1/billing/subscriptions', { method: 'POST', headers: { 'PayPal-Request-Id': intent.id },     body: JSON.stringify({ plan_id: plan.id, custom_id: intent.id, application_context: { brand_name: 'Kno U Kno', shipping_preference: 'NO_SHIPPING', user_action: 'SUBSCRIBE_NOW', return_url: `${origin}/register?plan=${encodeURIComponent(planName)}&payment=return`, cancel_url: `${origin}/register?plan=${encodeURIComponent(planName)}&payment=cancelled` } }) })
    if (!/^I-[A-Z0-9]+$/.test(subscription.id || '')) throw new Error('Invalid subscription response.')
    const url = approvalUrl(subscription)
    await db.collection('registration_checkouts').updateOne({ _id: intent._id }, { $set: { subscriptionId: subscription.id, approvalUrl: url } })
    return Response.json({ approvalUrl: url }, { headers })
  })
}
export async function checkoutStatus(request) {
  if (!checkoutKey(request)) return Response.json({ state: 'new' }, { headers: noStore })
  await limitRequest(request, 'checkout-status', { subject: checkoutKey(request), limit: 60 })
  return checkoutDb(async db => {
    const intent = await findCheckout(request, db)
    if (!intent) return Response.json({ state: 'new' }, { headers: noStore })
    if (await db.collection('users').findOne({ paymentReceipt: intent.subscriptionId || 'none' })) return Response.json({ state: 'registered' }, { headers: noStore })
    const paid = await verifyCheckout(intent)
    return Response.json({ state: paid ? 'paid' : 'pending', email: intent.email, planName: intent.planName || 'Pro-Bonus', canResume: Boolean(intent.approvalUrl) }, { headers: noStore })
  })
}
export async function resetCheckout(request) {
  if (!sameOrigin(request)) return Response.json({ error: 'Please manage checkout from www.knoukno.co.' }, { status: 403, headers: noStore })
  const clearCookie = `${cookieName}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`
  const clearHeaders = { ...noStore, 'Set-Cookie': clearCookie }
  if (!checkoutKey(request)) return Response.json({ state: 'new' }, { headers: clearHeaders })
  return checkoutDb(async db => {
    const intent = await findCheckout(request, db)
    if (intent?.subscriptionId) {
      const paid = await verifyCheckout(intent)
      if (paid) return Response.json({ state: 'paid', error: 'Your payment is already confirmed. Finish creating your account instead.' }, { status: 409, headers: noStore })
    }
    return Response.json({ state: 'new' }, { headers: clearHeaders })
  })
}
