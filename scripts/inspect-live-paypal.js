import { inspectLivePlan } from '../lib/paypal-live.js'

try {
  for (const name of (process.argv.length > 2 ? process.argv.slice(2) : ['Member', 'Pro', 'Pro-Bonus'])) {
    const plan = await inspectLivePlan(name)
    console.log(`${plan.name}: active USD $${plan.amount} per ${plan.interval.toLowerCase()}; terms verified.`)
  }
  console.log('Plan verification does not enable checkout or confirm paid access.')
} catch (error) {
  console.error(`Live PayPal plan verification failed: ${error.message}`)
  process.exitCode = 1
}
