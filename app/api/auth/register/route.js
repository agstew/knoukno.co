import { readSmallJson, limitRequest, requestErrorResponse } from '../../../../lib/request-security.js'
import { createUserAccount } from '../../../../lib/auth-server.js'
import { checkoutKey, checkoutDb, findCheckout, verifyCheckout, sameOrigin, noStore } from '../../../../lib/paid-registration.js'
export async function POST(request) {
  if (!checkoutKey(request)) return Response.json({ code: 'PAYMENT_REQUIRED', error: 'Complete payment before registration.' }, { status: 402, headers: noStore })
  if (!sameOrigin(request)) return Response.json({ error: 'Please register from www.knoukno.co.' }, { status: 403, headers: noStore })
  try {
    await limitRequest(request, 'register', { subject: checkoutKey(request) })
    const body = await readSmallJson(request)
    if (typeof body.fullName !== 'string' || !body.fullName.trim() || body.fullName.length > 120 || typeof body.password !== 'string' || body.password.length < 8 || Buffer.byteLength(body.password, 'utf8') > 72) return Response.json({ error: 'Enter your name and a password of at least 8 characters (maximum 72 bytes).' }, { status: 400, headers: noStore })
    return await checkoutDb(async db => {
      const intent = await findCheckout(request, db)
      if (!intent || !(await verifyCheckout(intent))) return Response.json({ code: 'PAYMENT_REQUIRED', error: 'Payment has not been confirmed yet. Check payment status and try again.' }, { status: 402, headers: noStore })
      const result = await createUserAccount({ fullName: body.fullName, email: intent.email, password: body.password, paymentReceipt: intent.subscriptionId, planName: intent.planName || 'Pro-Bonus' })
      return Response.json(result, { status: 201, headers: noStore })
    })
  } catch (error) {
    if (requestErrorResponse(error)) return requestErrorResponse(error)
    const known = ['An account with that email already exists.', 'This payment has already been used. Please log in.'].includes(error.message)
    return Response.json({ error: known ? error.message : 'Registration could not finish. Retry or contact us; do not pay again.' }, { status: known ? 409 : 503, headers: noStore })
  }
}
