import { authenticateUser } from '../../../../lib/auth-server.js'
import { readSmallJson, limitRequest, requestErrorResponse, privateHeaders, RequestError } from '../../../../lib/request-security.js'
export async function POST(request) {
  try {
    const body = await readSmallJson(request)
    if (typeof body.email !== 'string' || body.email.length > 254 || typeof body.password !== 'string' || body.password.length > 1024) throw new RequestError('Invalid email or password.', 401)
    await limitRequest(request, 'login', { subject: body.email.trim().toLowerCase() })
    const result = await authenticateUser({ email: body.email, password: body.password })
    return Response.json(result, { headers: privateHeaders })
  } catch (error) {
    const response = requestErrorResponse(error)
    if (response) return response
    if (error.message === 'Invalid email or password.') return Response.json({ error: 'Invalid email or password.' }, { status: 401, headers: privateHeaders })
    return Response.json({ error: 'Unable to log in right now. Please try again later.' }, { status: 503, headers: privateHeaders })
  }
}
