import { getCurrentUserFromToken } from '../../../../lib/auth-server.js'
export async function GET(request) {
  const headers = { 'Cache-Control': 'no-store' }
  try {
    const authorization = request.headers.get('authorization') || ''
    if (!/^Bearer\s+\S+$/i.test(authorization)) throw new Error('Invalid authentication.')
    const user = await getCurrentUserFromToken(authorization.replace(/^Bearer\s+/i, ''))
    return Response.json({ user }, { headers })
  } catch {
    return Response.json({ error: 'Please log in again.' }, { status: 401, headers })
  }
}
