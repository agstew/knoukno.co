'use client'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import AuthShell from '../components/auth-shell'
import PasswordField from '../components/password-field'
import { registerUser } from '../../lib/auth-client'
import { pricePlans } from '../../lib/site-data'

export default function RegisterPage() {
  const router = useRouter()
  const [state, setState] = useState('loading')
  const [email, setEmail] = useState('')
  const [fullName, setFullName] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [cancelled, setCancelled] = useState(false)
  const [planName, setPlanName] = useState('Pro-Bonus')
  const paidPlans = pricePlans.filter((plan) => plan.name !== 'Free')
  const displayPlanName = (name) => name.replace('-', ' ')
  async function check() {
    setBusy(true); setError('')
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 25000)
    try {
      const response = await fetch('/api/checkout', { cache: 'no-store', signal: controller.signal })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error)
      setState(data.state)
      if (data.email) setEmail(data.email)
      if (data.planName) setPlanName(data.planName)
    } catch (err) {
      setError(err.name === 'AbortError' ? 'Payment status timed out. Check again or contact us—do not pay twice.' : err.message)
      setState('verification-error')
    }
    finally { clearTimeout(timeout); setBusy(false) }
  }
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const requestedPlan = params.get('plan')
    if (['Member', 'Member-Bonus', 'Pro', 'Pro-Bonus'].includes(requestedPlan)) setPlanName(requestedPlan)
    setCancelled(params.get('payment') === 'cancelled')
    check()
  }, [])
  async function pay(event) {
    event.preventDefault(); setBusy(true); setError('')
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 25000)
    try {
      for (let attempt = 0; attempt < 2; attempt++) {
        const response = await fetch('/api/checkout', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, planName }),
          cache: 'no-store',
          signal: controller.signal,
        })
        const data = await response.json()
        if (!response.ok) throw new Error(data.error)
        if (data.retry) continue
        const url = new URL(data.approvalUrl)
        if (url.protocol !== 'https:' || url.hostname !== 'www.paypal.com') throw new Error('Invalid checkout link.')
        window.location.assign(url.href); return
      }
      throw new Error('Please allow cookies, then retry checkout.')
    } catch (err) {
      setError(err.name === 'AbortError' ? 'Checkout timed out. Please retry—do not pay twice.' : err.message)
    } finally {
      clearTimeout(timeout)
      setBusy(false)
    }
  }
  async function register(event) {
    event.preventDefault(); setBusy(true); setError('')
    try { await registerUser({ fullName, email, password }); router.push('/business') }
    catch (err) { setError(err.message); setBusy(false) }
  }
  async function startOver() {
    setBusy(true); setError('')
    try {
      const response = await fetch('/api/checkout', { method: 'DELETE', cache: 'no-store' })
      const data = await response.json()
      if (!response.ok) {
        if (data.state === 'paid') setState('paid')
        throw new Error(data.error || 'Could not reset checkout.')
      }
      setState('new')
      setCancelled(false)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }
  const selectedPlan = paidPlans.find((plan) => plan.name === planName) || paidPlans[paidPlans.length - 1]
  return <AuthShell eyebrow="Payment before registration" title={state === 'paid' ? 'Finish your account.' : `Start with ${displayPlanName(selectedPlan.name)}.`} description="Choose a plan, complete your payment with PayPal, then create your Kno U Kno account.">
    {state !== 'paid' && state !== 'registered' && <fieldset className="new-plan-options">
      <legend>Choose your plan</legend>
      {paidPlans.map((plan) => <button
        type="button"
        key={plan.name}
        className={planName === plan.name ? 'new-plan-option is-selected' : 'new-plan-option'}
        aria-pressed={planName === plan.name}
        onClick={() => setPlanName(plan.name)}
        disabled={busy || state === 'pending'}
      >
        <span><strong>{displayPlanName(plan.name)}</strong><small>{plan.questions}</small></span>
        <b>{plan.firstPayment || plan.price} <em>{plan.period === 'Yearly' ? '/ year' : '/ month'}</em></b>
      </button>)}
    </fieldset>}
    {selectedPlan && <section aria-label={`${displayPlanName(selectedPlan.name)} plan`} className="new-selected-plan">
      <h2>{displayPlanName(selectedPlan.name)}</h2>
      <p><strong>{selectedPlan.firstPayment || selectedPlan.price} USD {selectedPlan.period === 'Yearly' ? 'per year' : 'per month'}</strong></p>
      {selectedPlan.setupFee && <p>{selectedPlan.setupFee === '$0.00' ? 'No setup fee.' : `One-time setup fee: ${selectedPlan.setupFee}.`}</p>}
      <p>Renews {selectedPlan.period === 'Yearly' ? 'yearly' : 'monthly'} until canceled. Manage or cancel your subscription in your PayPal account.</p>
    </section>}
    {state === 'loading' && <p role="status">Checking checkout status…</p>}
    {cancelled && state !== 'paid' && <p role="status">You returned from checkout. Check payment status if you already approved payment.</p>}
    {error && <p role="alert" className="new-form-error">{error}</p>}
    {(state === 'new' || state === 'pending') && <>
      {state === 'pending' && <p role="status">Payment has not been confirmed. If you already paid, check again—do not start another payment.</p>}
      <form className="new-auth-form" onSubmit={pay} aria-busy={busy}>
        <label className="new-field">Account email<input type="email" name="email" autoComplete="email" value={email} onChange={event => setEmail(event.target.value)} readOnly={state === 'pending'} required maxLength={254} /></label>
        <p className="new-field-hint">Use this browser to finish registration after PayPal returns you here. Your account email may differ from your PayPal email.</p>
        <button className="new-button" disabled={busy}>{busy ? 'Please wait…' : state === 'pending' ? 'Continue PayPal checkout' : 'Subscribe with PayPal'}</button>
      </form>
    </>}
    {state === 'paid' && <><p role="status">Payment verified. Create your account for {email}.</p><form className="new-auth-form" onSubmit={register} aria-busy={busy}>
      <label className="new-field">Full name<input name="name" autoComplete="name" value={fullName} onChange={event => setFullName(event.target.value)} required maxLength={120} /></label>
      <PasswordField name="password" autoComplete="new-password" minLength={8} value={password} onChange={event => setPassword(event.target.value)} required />
      <p className="new-field-hint">Use at least 8 characters.</p>
      <button className="new-button" disabled={busy}>{busy ? 'Creating account…' : 'Create my account'}</button>
    </form></>}
    {state === 'registered' && <p role="status">Your account has already been created. Log in to continue.</p>}
    {['pending', 'verification-error'].includes(state) && <div className="new-actions" style={{ marginTop: 14 }}>
      <button className="new-button" type="button" onClick={check} disabled={busy}>Check payment status</button>
      {state === 'pending' && <button className="new-text-link" type="button" onClick={startOver} disabled={busy} style={{ background: 'none', border: 0, cursor: 'pointer' }}>Change plan or email</button>}
    </div>}
    <p className="new-auth-switch">Already registered? <Link href="/login">Log in</Link></p>
    <p className="new-small">Paid but unable to finish? <a href="mailto:knoukno006@gmail.com">Contact us</a>. Do not pay again.</p>
  </AuthShell>
}
