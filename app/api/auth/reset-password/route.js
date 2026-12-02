import { readSmallJson, limitRequest, requestErrorResponse } from '../../../../lib/request-security.js'
import { resetUserPassword } from '../../../../lib/auth-server.js'

export async function POST(request) {
  let body
  try {
    body = await readSmallJson(request)
  } catch (error) {
    if (requestErrorResponse(error)) return requestErrorResponse(error)
    return Response.json({ error: 'Invalid request.' }, { status: 400 })
  }
  try {
    await limitRequest(request, 'reset-password', { subject: typeof body.token === 'string' ? body.token : 'invalid' })
    await resetUserPassword({ token: body?.token, password: body?.password })
    return Response.json({ message: 'Password updated. Please log in.' })
  } catch (error) {
    if (requestErrorResponse(error)) return requestErrorResponse(error)
    if (error.message === 'Invalid or expired reset link.' || error.message.startsWith('Password must be')) {
      return Response.json({ error: error.message }, { status: 400 })
    }
    console.error('Password reset failed:', error)
    return Response.json({ error: 'Unable to reset password. Please try again later.' }, { status: 500 })
  }
}