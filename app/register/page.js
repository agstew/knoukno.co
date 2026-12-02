'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import AuthShell from '../components/auth-shell'
import PasswordField from '../components/password-field'
import { registerUser } from '../../lib/auth-client'
import { pricePlans } from '../../lib/site-data'

const defaultPaidPlans = pricePlans
  .filter((plan) => plan.name !== 'Free')
  .map((plan) => ({ ...plan, displayName: plan.name.replace('-', ' '), currency: 'USD' }))

export default function RegisterPage() {
  const router = useRouter()
  const [plans, setPlans] = useState(defaultPaidPlans)
  const [planSource, setPlanSource] = useState('')
  const [state, setState] = useState('loading')
  const [email, setEmail] = useState('')
  const [fullName, setFullName] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [cancelled, setCancelled] = useState(false)
  const [planName, setPlanName] = useState('Pro-Bonus')

  async function loadPlans() {
    try {
      const response = await fetch('/api/paypal/plans', { cache: 'no-store' })
      if (!response.ok) return
      const data = await response.json()
      if (Array.isArray(data.plans) && data.plans.length > 0) {
        setPlans(data.plans)
        setPlanSource(data.source || '')
      }
    } catch {
      // Keep default plans if live API is unreachable.
    }
  }

  async function check() {
    setBusy(true)
    setError('')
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
      setError(
        err.name === 'AbortError'
          ? 'Payment status timed out. Check again or contact us—do not pay twice.'
          : err.message
      )
      setState('verification-error')
    } finally {
      clearTimeout(timeout)
      setBusy(false)
    }
  }

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const requestedPlan = params.get('plan')
    if (['Member', 'Member-Bonus', 'Pro', 'Pro-Bonus'].includes(requestedPlan)) {
      setPlanName(requestedPlan)
    }
    setCancelled(params.get('payment') === 'cancelled')
    loadPlans()
    check()
  }, [])

  async function pay(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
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
        if (url.protocol !== 'https:' || url.hostname !== 'www.paypal.com') {
          throw new Error('Invalid checkout link.')
        }
        window.location.assign(url.href)
        return
      }
      throw new Error('Please allow cookies, then retry checkout.')
    } catch (err) {
      setError(
        err.name === 'AbortError'
          ? 'Checkout timed out. Please retry—do not pay twice.'
          : err.message
      )
    } finally {
      clearTimeout(timeout)
      setBusy(false)
    }
  }

  async function register(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      await registerUser({ fullName, email, password })
      router.push('/business')
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  async function startOver() {
    setBusy(true)
    setError('')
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

  const selectedPlan = plans.find((plan) => plan.name === planName) || plans[plans.length - 1]
  const selectedLabel = selectedPlan.displayName || selectedPlan.name.replace('-', ' ')
  const periodLabel = selectedPlan.period === 'Yearly' ? 'per year' : 'per month'

  return (
    <AuthShell
      eyebrow="Payment before registration"
      title={state === 'paid' ? 'Finish your account.' : `Start with ${selectedLabel}.`}
      description="Choose a live PayPal plan, complete payment with PayPal, then create your Kno U Kno account."
    >
      {state !== 'paid' && state !== 'registered' && (
        <fieldset className="kk-plan-options">
          <legend>Choose your plan</legend>
          {plans.map((plan) => {
            const label = plan.displayName || plan.name.replace('-', ' ')
            return (
              <button
                type="button"
                key={plan.name}
                className={planName === plan.name ? 'kk-plan-option is-selected' : 'kk-plan-option'}
                aria-pressed={planName === plan.name}
                onClick={() => setPlanName(plan.name)}
                disabled={busy || state === 'pending'}
              >
                <span>
                  <strong>{label}</strong>
                  <small>{plan.questions}</small>
                </span>
                <b>
                  {plan.firstPayment || plan.price}{' '}
                  <em>{plan.period === 'Yearly' ? '/ year' : '/ month'}</em>
                </b>
              </button>
            )
          })}
        </fieldset>
      )}

      {selectedPlan && (
        <section aria-label={`${selectedLabel} plan`} className="kk-selected-plan">
          <h2>{selectedLabel}</h2>
          <p>
            <strong>
              {selectedPlan.firstPayment || selectedPlan.price} {selectedPlan.currency || 'USD'} {periodLabel}
            </strong>
          </p>
          {selectedPlan.setupFee && (
            <p>
              {selectedPlan.setupFee === '$0.00'
                ? 'No setup fee.'
                : `One-time setup fee: ${selectedPlan.setupFee}.`}
            </p>
          )}
          <p>
            Renews {selectedPlan.period === 'Yearly' ? 'yearly' : 'monthly'} until canceled. Manage or cancel anytime in your PayPal account.
            {planSource === 'paypal-live' ? ' Verified live via PayPal API.' : ''}
          </p>
        </section>
      )}

      {state === 'loading' && <p role="status" className="kk-alert-status">Checking checkout status…</p>}
      {cancelled && state !== 'paid' && (
        <p role="status" className="kk-alert-status">
          You returned from checkout. Check payment status if you already approved payment.
        </p>
      )}
      {error && <p role="alert" className="kk-alert-error">{error}</p>}

      {(state === 'new' || state === 'pending') && (
        <>
          {state === 'pending' && (
            <p role="status" className="kk-alert-status">
              Payment has not been confirmed. If you already paid, check again—do not start another payment.
            </p>
          )}
          <form className="kk-auth-form" onSubmit={pay} aria-busy={busy}>
            <label className="kk-field">
              Account email
              <input
                type="email"
                name="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                readOnly={state === 'pending'}
                required
                maxLength={254}
              />
            </label>
            <p className="kk-field-hint">
              Use this browser to finish registration after PayPal returns you here. Your account email may differ from your PayPal email.
            </p>
            <button className="kk-btn" disabled={busy}>
              {busy ? 'Please wait…' : state === 'pending' ? 'Continue PayPal checkout' : 'Subscribe with PayPal'}
            </button>
          </form>
        </>
      )}

      {state === 'paid' && (
        <>
          <p role="status" className="kk-alert-success">
            Payment verified. Create your account for {email}.
          </p>
          <form className="kk-auth-form" onSubmit={register} aria-busy={busy}>
            <label className="kk-field">
              Full name
              <input
                name="name"
                autoComplete="name"
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                required
                maxLength={120}
              />
            </label>
            <PasswordField
              name="password"
              autoComplete="new-password"
              minLength={8}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
            <p className="kk-field-hint">Use at least 8 characters.</p>
            <button className="kk-btn" disabled={busy}>
              {busy ? 'Creating account…' : 'Create my account'}
            </button>
          </form>
        </>
      )}

      {state === 'registered' && (
        <p role="status" className="kk-alert-success">
          Your account has already been created. Log in to continue.
        </p>
      )}

      {['pending', 'verification-error'].includes(state) && (
        <div className="kk-actions" style={{ marginTop: 14 }}>
          <button className="kk-btn kk-btn-sm" type="button" onClick={check} disabled={busy}>
            Check payment status
          </button>
          {state === 'pending' && (
            <button className="kk-btn-ghost" type="button" onClick={startOver} disabled={busy}>
              Change plan or email
            </button>
          )}
        </div>
      )}

      <p className="kk-auth-switch">
        Already registered? <Link href="/login">Log in</Link>
      </p>
      <p className="kk-small-note">
        Paid but unable to finish? <a href="mailto:knoukno006@gmail.com">Contact us</a>. Do not pay again.
      </p>
    </AuthShell>
  )
}
