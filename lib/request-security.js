import { createHash } from 'node:crypto'
import { MongoClient } from 'mongodb'

export const privateHeaders = { 'Cache-Control': 'no-store' }
export class RequestError extends Error {
  constructor(message, status = 400, retryAfter) { super(message); this.status = status; this.retryAfter = retryAfter }
}
export function requestErrorResponse(error) {
  if (!(error instanceof RequestError)) return null
  return Response.json({ error: error.message }, { status: error.status, headers: { ...privateHeaders, ...(error.retryAfter ? { 'Retry-After': String(error.retryAfter) } : {}) } })
}
export async function readSmallJson(request, maxBytes = 8192) {
  if (!request.headers.get('content-type')?.toLowerCase().startsWith('application/json')) throw new RequestError('Send a JSON request.', 415)
  if (Number(request.headers.get('content-length')) > maxBytes) throw new RequestError('Request is too large.', 413)
  const reader = request.body?.getReader()
  if (!reader) throw new RequestError('Invalid request.')
  const chunks = []; let size = 0
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    size += value.byteLength
    if (size > maxBytes) { await reader.cancel(); throw new RequestError('Request is too large.', 413) }
    chunks.push(value)
  }
  let body
  try { body = JSON.parse(Buffer.concat(chunks).toString('utf8')) } catch { throw new RequestError('Invalid JSON request.') }
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw new RequestError('Invalid request.')
  return body
}
let collectionPromise
async function rateCollection() {
  if (!process.env.MONGODB_URI) throw new Error('Rate limiting storage is unavailable.')
  if (!collectionPromise) collectionPromise = (async () => {
    const client = new MongoClient(process.env.MONGODB_URI)
    try {
      await client.connect()
      const collection = client.db().collection('request_limits')
      await collection.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 })
      return collection
    } catch (error) { await client.close(); throw error }
  })().catch(error => { collectionPromise = undefined; throw error })
  return collectionPromise
}
export async function enforceLimit(key, limit, windowMs, { now = Date.now(), collection } = {}) {
  const bucket = Math.floor(now / windowMs)
  const id = createHash('sha256').update(`${key}:${bucket}`).digest('hex')
  const expiresAt = new Date((bucket + 2) * windowMs)
  const db = collection || await rateCollection()
  let record
  try { record = await db.findOneAndUpdate({ _id: id }, { $inc: { count: 1 }, $setOnInsert: { expiresAt } }, { upsert: true, returnDocument: 'after' }) }
  catch (error) {
    if (error.code !== 11000) throw error
    record = await db.findOneAndUpdate({ _id: id }, { $inc: { count: 1 } }, { returnDocument: 'after' })
  }
  if (!record || record.count > limit) throw new RequestError('Too many attempts. Please try again later.', 429, Math.max(1, Math.ceil(((bucket + 1) * windowMs - now) / 1000)))
}
export async function limitRequest(request, scope, { subject, limit = 15, windowMs = 900000 } = {}) {
  // Railway public ingress supplies X-Real-IP; account limits also apply independently of IP.
  const ip = (request.headers.get('x-real-ip') || 'unknown').trim().slice(0, 128)
  await enforceLimit(`${scope}:ip:${ip}`, 100, windowMs)
  if (subject) await enforceLimit(`${scope}:subject:${subject}`, limit, windowMs)
}
