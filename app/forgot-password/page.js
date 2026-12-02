'use client'

import Link from 'next/link'
import { useState } from 'react'
import AuthShell from '../components/auth-shell'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState({ isSubmitted: false, message: '', error: '' })
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setIsSubmitting(true)
    setStatus({ isSubmitted: false, message: '', error: '' })

    try {
      const response = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })

      const payload = await response.json()

      if (!response.ok) {
        throw new Error(payload.error || 'Unable to send reset link.')
      }

      setStatus({
        isSubmitted: true,
        message: payload.message || 'If an account exists, a reset link has been sent.',
        error: '',
      })
    } catch (submitError) {
      setStatus({
        isSubmitted: false,
        message: '',
        error: submitError.message,
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthShell
      eyebrow="Account help"
      title="Let’s get you back in."
      description="Enter the email you used to register. We’ll send a link to choose a new password."
    >
      {status.isSubmitted ? (
        <div role="status" className="kk-alert-success">
          <strong>Check your inbox.</strong>
          <p>{status.message}</p>
          <p>Check your spam folder too. Reset links expire after one hour.</p>
          <Link href="/login">Back to login</Link>
        </div>
      ) : (
        <form className="kk-auth-form" onSubmit={handleSubmit} aria-busy={isSubmitting}>
          <label className="kk-field">
            Email address
            <input
              name="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              required
            />
          </label>
          {status.error && <p role="alert" className="kk-alert-error">{status.error}</p>}
          <button className="kk-btn" type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Sending reset link…' : 'Send reset link'}
          </button>
        </form>
      )}
      <p className="kk-auth-switch">
        Remember your password? <Link href="/login">Log in</Link>
      </p>
    </AuthShell>
  )
}
