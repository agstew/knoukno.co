import { fetchLivePlans } from '../../../../lib/paypal-live.js'
import { pricePlans } from '../../../../lib/site-data.js'

let cached = null

export async function GET() {
  const headers = { 'Cache-Control': 'no-store' }
  if (cached && cached.expiresAt > Date.now()) {
    return Response.json(cached.payload, { headers })
  }
  try {
    const plans = await fetchLivePlans()
    if (plans.length > 0) {
      const payload = { source: 'paypal-live', plans }
      cached = { payload, expiresAt: Date.now() + 60_000 }
      return Response.json(payload, { headers })
    }
  } catch (error) {
    console.error('PayPal live plans fetch failed:', error.message)
  }
  const fallbackPlans = pricePlans
    .filter((plan) => plan.name !== 'Free')
    .map((plan) => ({
      ...plan,
      displayName: plan.name.replace('-', ' '),
      currency: 'USD',
      source: 'fallback',
    }))
  return Response.json({ source: 'fallback', plans: fallbackPlans }, { headers })
}
