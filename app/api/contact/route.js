import { handleContact } from '../../../lib/contact.js'

export async function POST(request) {
  return handleContact(request)
}
