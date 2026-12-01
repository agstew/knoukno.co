'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { authDestination, authLink, registerUser } from '../../lib/auth-client'
import AuthShell from '../components/auth-shell'
import PasswordField from '../components/password-field'

export default function RegisterPage() {
  const router = useRouter()
  const [form, setForm] = useState({ fullName: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [loginLink, setLoginLink] = useState('/login')

  useEffect(() => {
    setLoginLink(authLink('/login', window.location.search))
  }, [])

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setIsSubmitting(true)

    try {
      await registerUser(form)
      router.push(authDestination(window.location.search))
    } catch (submitError) {
      setError(submitError.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return <AuthShell eyebrow="Your next chapter starts here" title="Make room for your idea." description="Create your account. Start your free trial whenever you’re ready." loginHref={loginLink}>
    <form className="new-auth-form" onSubmit={handleSubmit} aria-busy={isSubmitting}>
      <label className="new-field">Full name<input type="text" name="name" autoComplete="name" value={form.fullName} onChange={event => setForm(current => ({ ...current, fullName: event.target.value }))} placeholder="Your name" required /></label>
      <label className="new-field">Email address<input type="email" name="email" autoComplete="email" value={form.email} onChange={event => setForm(current => ({ ...current, email: event.target.value }))} placeholder="you@example.com" required /></label>
      <PasswordField name="password" autoComplete="new-password" aria-describedby="password-guidance" minLength={6} value={form.password} onChange={event => setForm(current => ({ ...current, password: event.target.value }))} required />
      <p className="new-field-hint" id="password-guidance">Use at least 6 characters. Choose a password you don’t use elsewhere.</p>
      {error && <p role="alert" className="new-form-error">{error}</p>}
      <button className="new-button" type="submit" disabled={isSubmitting}>{isSubmitting ? 'Creating account…' : 'Create my account'}</button>
    </form>
    <p className="new-auth-switch">Already registered? <Link href={loginLink}>Log in instead</Link></p>
  </AuthShell>
}
