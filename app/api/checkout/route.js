import { startCheckout, checkoutStatus, noStore } from '../../../lib/paid-registration.js'
export async function POST(request) {
  try { return await startCheckout(request) } catch { return Response.json({ error: 'Unable to start PayPal checkout. Please retry. If you already paid, check payment status before trying again.' }, { status: 503, headers: noStore }) }
}
export async function GET(request) {
  try { return await checkoutStatus(request) } catch { return Response.json({ error: 'Unable to verify payment right now. Please retry; do not pay again.' }, { status: 503, headers: noStore }) }
}
