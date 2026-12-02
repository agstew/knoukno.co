import { Resend } from 'resend'
import { enforceLimit, limitRequest, privateHeaders, readSmallJson, requestErrorResponse } from './request-security.js'

export async function handleContact(request, {
  env = process.env,
  limit = async (req, email) => {
    await limitRequest(req, 'contact', { subject: email, limit: 3 })
    const ip = (req.headers.get('x-real-ip') || 'unknown').trim().slice(0, 128)
    await enforceLimit(`contact:send-ip:${ip}`, 5, 900000)
  },
  send = async (payload) => new Resend(env.RESEND_API_KEY).emails.send(payload),
} = {}) {
  const allowedOrigin = env.NODE_ENV === 'production' ? 'https://www.knoukno.co' : new URL(request.url).origin
  if (request.headers.get('origin') !== allowedOrigin) {
    return Response.json({ error: 'Please use the contact form on the website.' }, { status: 403, headers: privateHeaders })
  }
  try {
    const body = await readSmallJson(request, 32768)
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
    const message = typeof body.message === 'string' ? body.message.trim() : ''
    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return Response.json({ error: 'Enter a valid email address.' }, { status: 400, headers: privateHeaders })
    }
    if (message.length < 3 || message.length > 5000) {
      return Response.json({ error: 'Enter a message between 3 and 5,000 characters.' }, { status: 400, headers: privateHeaders })
    }
    if (!env.RESEND_API_KEY || !env.RESEND_FROM) throw new Error('Contact email is not configured.')
    await limit(request, email)
    const { data, error } = await send({
      from: env.RESEND_FROM,
      to: 'knoukno006@gmail.com',
      replyTo: email,
      subject: 'Kno U Kno contact request',
      text: message,
    })
    if (error || !data?.id) throw new Error('Contact email provider did not accept the message.')
    return Response.json({ message: 'Your message has been submitted.' }, { headers: privateHeaders })
  } catch (error) {
    const response = requestErrorResponse(error)
    if (response) return response
    console.error('Contact request failed; check email configuration, rate-limit storage, and provider status.')
    return Response.json({ error: 'Unable to send your message. Please try again or email us directly.' }, { status: 503, headers: privateHeaders })
  }
}
