import { readSmallJson, limitRequest, requestErrorResponse } from '../../../../lib/request-security.js'
import { sendPasswordResetEmail } from '../../../../lib/auth-server.js'

export async function POST(request) {
  try {
    const body = await readSmallJson(request)
    const email = typeof body?.email === 'string' ? body.email : ''

    if (!email.trim()) {
      return Response.json({ error: 'Please enter your email address.' }, { status: 400 })
    }

    await limitRequest(request, 'forgot-password', { subject: email.trim().toLowerCase(), limit: 5 })
    const result = await sendPasswordResetEmail({ email })
    return Response.json({ message: result.message })
  } catch (error) {
    const response = requestErrorResponse(error)
    if (response) return response
    return Response.json({ error: 'Unable to send reset email. Please try again later.' }, { status: 503 })
  }
}
