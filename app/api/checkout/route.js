import { requestErrorResponse } from '../../../lib/request-security.js'
import { startCheckout, checkoutStatus, resetCheckout, noStore } from '../../../lib/paid-registration.js'
export async function POST(request) {
  try { return await startCheckout(request) } catch (error) { return requestErrorResponse(error) || Response.json({ error: 'Unable to start PayPal checkout. Please retry. If you already paid, check payment status before trying again.' }, { status: 503, headers: noStore }) }
}
export async function GET(request) {
  try { return await checkoutStatus(request) } catch (error) { return requestErrorResponse(error) || Response.json({ error: 'Unable to verify payment right now. Please retry; do not pay again.' }, { status: 503, headers: noStore }) }
}
export async function DELETE(request) {
  try { return await resetCheckout(request) } catch (error) { return requestErrorResponse(error) || Response.json({ error: 'Unable to reset checkout right now. Please retry.' }, { status: 503, headers: noStore }) }
}
