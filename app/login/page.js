'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { authDestination, authLink, loginUser } from '../../lib/auth-client'
import AuthShell from '../components/auth-shell'
import PasswordField from '../components/password-field'

export default function LoginPage() {
  const router = useRouter()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [registerLink, setRegisterLink] = useState('/register')

  useEffect(() => {
    setRegisterLink(authLink('/register', window.location.search))
  }, [])

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setIsSubmitting(true)

    try {
      await loginUser(form)
      router.push(authDestination(window.location.search))
    } catch (submitError) {
      setError(submitError.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthShell
      eyebrow="Welcome back"
      title="Pick up where you left off."
      description="Log in to your questions, your saved answers, and your next step."
      registerHref={registerLink}
    >
      <form className="kk-auth-form" onSubmit={handleSubmit} aria-busy={isSubmitting}>
        <label className="kk-field">
          Email address
          <input
            type="email"
            name="email"
            autoComplete="email"
            value={form.email}
            onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
            placeholder="you@example.com"
            required
          />
        </label>
        <PasswordField
          name="password"
          value={form.password}
          onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
          required
        />
        <Link className="kk-form-link" href="/forgot-password">Forgot your password?</Link>
        {error && <p role="alert" className="kk-alert-error">{error}</p>}
        <button className="kk-btn" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Logging in…' : 'Log in'}
        </button>
      </form>
      <p className="kk-auth-switch">
        New to Kno U Kno? <Link href={registerLink}>Choose a plan</Link>
      </p>
    </AuthShell>
  )
}
