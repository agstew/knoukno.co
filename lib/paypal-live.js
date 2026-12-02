import { pricePlans } from './site-data.js'

const API_ORIGIN = 'https://api-m.paypal.com'
const planVariables = {
  Member: 'PAYPAL_LIVE_MEMBER_PLAN_ID',
  'Member-Bonus': 'PAYPAL_LIVE_MEMBER_BONUS_PLAN_ID',
  Pro: 'PAYPAL_LIVE_PRO_PLAN_ID',
  'Pro-Bonus': 'PAYPAL_LIVE_PRO_BONUS_PLAN_ID',
}

export class PayPalLiveError extends Error {}

export function livePayPalConfig(env = process.env) {
  if (!env.PAYPAL_LIVE_CLIENT_ID || !env.PAYPAL_LIVE_CLIENT_SECRET) {
    throw new PayPalLiveError('Live PayPal credentials are not configured.')
  }
  return { clientId: env.PAYPAL_LIVE_CLIENT_ID, secret: env.PAYPAL_LIVE_CLIENT_SECRET }
}

export function expectedLivePlan(name, env = process.env) {
  if (!Object.hasOwn(planVariables, name)) throw new PayPalLiveError('Select a valid live subscription plan.')
  const id = env[planVariables[name]]
  if (typeof id !== 'string' || !/^P-[A-Za-z0-9]+$/.test(id)) {
    throw new PayPalLiveError(`Configure ${planVariables[name]} with a live plan ID.`)
  }
  const plan = pricePlans.find((item) => item.name === name)
  return {
    id,
    name,
    amount: plan.price.slice(1),
    setupFee: plan.setupFee ? plan.setupFee.slice(1) : '0.00',
    firstPayment: plan.firstPayment ? plan.firstPayment.slice(1) : plan.price.slice(1),
    interval: plan.period === 'Yearly' ? 'YEAR' : 'MONTH',
  }
}

function isAmount(value, expected) {
  return typeof value === 'string' && /^\d+(?:\.\d{1,2})?$/.test(value) &&
    Math.round(Number(value) * 100) === Math.round(Number(expected) * 100)
}

export function validateLivePlan(actual, expected) {
  const cycles = actual?.billing_cycles
  const cycle = cycles?.[0]
  const price = cycle?.pricing_scheme?.fixed_price
  const fee = actual?.payment_preferences?.setup_fee
  const tax = actual?.taxes
  const setupFeeMatches = !fee
    ? Math.round(Number(expected.setupFee || '0') * 100) === 0
    : fee.currency_code === 'USD' && isAmount(fee.value, expected.setupFee || '0')
  if (actual?.id !== expected.id || actual.status !== 'ACTIVE' ||
      !Array.isArray(cycles) || cycles.length !== 1 ||
      cycle?.tenure_type !== 'REGULAR' || cycle.total_cycles !== 0 ||
      cycle.frequency?.interval_unit !== expected.interval || cycle.frequency?.interval_count !== 1 ||
      price?.currency_code !== 'USD' || !isAmount(price.value, expected.amount) ||
      !setupFeeMatches ||
      (tax && !isAmount(tax.percentage, '0'))) {
    throw new PayPalLiveError(`The live PayPal plan for ${expected.name} does not match the advertised terms.`)
  }
}

async function requestJson(url, options, fetchImpl) {
  const response = await fetchImpl(url, { ...options, cache: 'no-store', signal: AbortSignal.timeout(15000) })
  if (!response.ok) throw new PayPalLiveError(`Live PayPal request failed (HTTP ${response.status}).`)
  return response.json()
}

async function accessToken(config, fetchImpl) {
  const token = await requestJson(`${API_ORIGIN}/v1/oauth2/token`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${Buffer.from(`${config.clientId}:${config.secret}`).toString('base64')}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: 'grant_type=client_credentials',
  }, fetchImpl)
  if (typeof token.access_token !== 'string' || !token.access_token) {
    throw new PayPalLiveError('Live PayPal did not return an access token.')
  }
  return token.access_token
}

export async function inspectLivePlan(name, { env = process.env, fetchImpl = fetch } = {}) {
  const config = livePayPalConfig(env)
  const expected = expectedLivePlan(name, env)
  const token = await accessToken(config, fetchImpl)
  const plan = await requestJson(`${API_ORIGIN}/v1/billing/plans/${expected.id}`, {
    headers: { Authorization: `Bearer ${token}` },
  }, fetchImpl)
  validateLivePlan(plan, expected)
  return { name: expected.name, id: expected.id, amount: expected.amount, interval: expected.interval }
}

export async function fetchLivePlans({ env = process.env, fetchImpl = fetch } = {}) {
  const config = livePayPalConfig(env)
  const token = await accessToken(config, fetchImpl)
  const names = Object.keys(planVariables)
  const results = await Promise.all(names.map(async (name) => {
    const id = env[planVariables[name]]
    const fallback = pricePlans.find((item) => item.name === name)
    if (typeof id !== 'string' || !/^P-[A-Za-z0-9]+$/.test(id)) return null
    const raw = await requestJson(`${API_ORIGIN}/v1/billing/plans/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    }, fetchImpl)
    const cycle = raw?.billing_cycles?.[0]
    const fixed = cycle?.pricing_scheme?.fixed_price
    const fee = raw?.payment_preferences?.setup_fee
    const amount = fixed?.value ? Number(fixed.value).toFixed(2) : fallback.price.slice(1)
    const setupAmount = fee?.value ? Number(fee.value).toFixed(2) : '0.00'
    const firstAmount = (Number(amount) + Number(setupAmount)).toFixed(2)
    const unit = cycle?.frequency?.interval_unit === 'YEAR' ? 'Yearly' : 'Monthly'
    return {
      name,
      displayName: raw?.name || name.replace('-', ' '),
      paypalPlanId: raw.id,
      status: raw.status,
      price: `$${amount}`,
      setupFee: `$${setupAmount}`,
      firstPayment: `$${firstAmount}`,
      currency: fixed?.currency_code || 'USD',
      period: unit,
      questions: fallback?.questions || '',
      features: fallback?.features || [],
      source: 'paypal-live',
    }
  }))
  return results.filter(Boolean)
}

export async function verifyLiveWebhook({ headers, event, env = process.env, fetchImpl = fetch }) {
  const config = livePayPalConfig(env)
  const webhookId = env.PAYPAL_LIVE_WEBHOOK_ID
  if (typeof webhookId !== 'string' || !webhookId.trim()) {
    throw new PayPalLiveError('Live PayPal webhook ID is not configured.')
  }
  if (!event || typeof event !== 'object' || Array.isArray(event) ||
      typeof event.id !== 'string' || !event.id ||
      typeof event.event_type !== 'string' || !event.event_type) {
    throw new PayPalLiveError('Invalid PayPal webhook event.')
  }
  const requiredHeaders = {
    auth_algo: 'paypal-auth-algo',
    cert_url: 'paypal-cert-url',
    transmission_id: 'paypal-transmission-id',
    transmission_sig: 'paypal-transmission-sig',
    transmission_time: 'paypal-transmission-time',
  }
  const signature = {}
  for (const [field, header] of Object.entries(requiredHeaders)) {
    const value = headers?.get(header)
    if (!value || !value.trim()) throw new PayPalLiveError(`Missing PayPal webhook header: ${header}.`)
    signature[field] = value
  }
  const token = await accessToken(config, fetchImpl)
  const result = await requestJson(`${API_ORIGIN}/v1/notifications/verify-webhook-signature`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...signature, webhook_id: webhookId, webhook_event: event }),
  }, fetchImpl)
  if (result.verification_status !== 'SUCCESS') {
    throw new PayPalLiveError('PayPal webhook signature verification failed.')
  }
  return event
}

export async function liveRequest(path, options = {}, { env = process.env, fetchImpl = fetch } = {}) {
  const token = await accessToken(livePayPalConfig(env), fetchImpl)
  return requestJson(`${API_ORIGIN}${path}`, { ...options, headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', ...options.headers } }, fetchImpl)
}

export function paidSubscription(subscription, transactions, intent, expected) {
  if (subscription.id !== intent.subscriptionId || subscription.custom_id !== intent.id || subscription.plan_id !== expected.id || subscription.status !== 'ACTIVE') return false
  return transactions.some(item => item.status === 'COMPLETED' && item.id &&
    item.amount_with_breakdown?.gross_amount?.currency_code === 'USD' &&
    isAmount(item.amount_with_breakdown.gross_amount.value, expected.firstPayment || expected.amount) &&
    Date.parse(item.time) >= new Date(intent.createdAt).getTime() - 60000)
}

export function approvalUrl(subscription) {
  const value = subscription.links?.find(link => link.rel === 'approve')?.href
  const url = new URL(value)
  if (url.protocol !== 'https:' || url.hostname !== 'www.paypal.com' || url.username || url.password || url.port) throw new PayPalLiveError('Invalid PayPal approval URL.')
  return url.href
}
