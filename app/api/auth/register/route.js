// Fail closed until checkout can provide a verified, single-use payment receipt.
// Never accept payment status or a transaction ID supplied by the browser as proof.
export async function POST() {
  return Response.json({
    code: 'PAYMENT_REQUIRED',
    error: 'Payment is required before registration. Online checkout is currently unavailable. Please try again later.',
  }, { status: 402, headers: { 'Cache-Control': 'no-store' } })
}
