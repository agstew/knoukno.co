'use client'

import Link from 'next/link'
import { useState } from 'react'
import AuthShell from '../components/auth-shell'
import PasswordField from '../components/password-field'

export default function ResetPasswordPage() {
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    if (password !== confirmation) {
      setError('Passwords do not match.')
      return
    }
    const token = new URLSearchParams(window.location.search).get('token')
    if (!token) {
      setError('This reset link is invalid. Please request a new one.')
      return
    }
    setSubmitting(true)
    try {
      const response = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password }),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'Unable to reset password.')
      window.history.replaceState(null, '', '/reset-password')
      setPassword('')
      setConfirmation('')
      setMessage(result.message)
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthShell
      eyebrow="A fresh start"
      title="Choose a new password."
      description="Set a new password to get back to your business plan."
    >
      {message ? (
        <p role="status" className="kk-alert-success">
          {message} <Link href="/login">Log in with your new password</Link>
        </p>
      ) : (
        <form className="kk-auth-form" onSubmit={handleSubmit} aria-busy={submitting}>
          <PasswordField
            label="New password"
            name="password"
            autoComplete="new-password"
            minLength={6}
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
          <PasswordField
            label="Confirm password"
            name="confirmation"
            autoComplete="new-password"
            minLength={6}
            required
            value={confirmation}
            onChange={(event) => setConfirmation(event.target.value)}
          />
          <p className="kk-field-hint">Use at least 6 characters.</p>
          {error && <p role="alert" className="kk-alert-error">{error}</p>}
          <button className="kk-btn" type="submit" disabled={submitting}>
            {submitting ? 'Updating password…' : 'Update password'}
          </button>
        </form>
      )}
      <p className="kk-auth-switch">
        Link expired? <Link href="/forgot-password">Request a new reset link</Link>
      </p>
    </AuthShell>
  )
}
