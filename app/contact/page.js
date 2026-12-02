'use client'

import { useState } from 'react'
import AuthShell from '../components/auth-shell'

export default function ContactPage() {
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    setNotice('')
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, message }),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'Unable to send your message.')
      setNotice(result.message)
      setEmail('')
      setMessage('')
    } catch (reason) {
      setError(reason.message)
    } finally {
      setBusy(false)
    }
  }

  return <AuthShell eyebrow="CONTACT" title="How can we help?" description="Send us a message and include the email address where we can reply.">
    <form className="kk-auth-form" onSubmit={submit} aria-busy={busy}>
      <label className="kk-field">Your email
        <input type="email" autoComplete="email" required maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} />
      </label>
      <label className="kk-field">Message
        <textarea required minLength={3} maxLength={5000} rows={6} value={message} onChange={(event) => setMessage(event.target.value)} />
      </label>
      {error && <p role="alert" className="kk-alert-error">{error}</p>}
      {notice && <p role="status" className="kk-alert-status">{notice}</p>}
      <button className="kk-btn" type="submit" disabled={busy}>{busy ? 'Sending…' : 'Send message'}</button>
    </form>
    <p className="kk-auth-switch">You can also email <a href="mailto:knoukno006@gmail.com">knoukno006@gmail.com</a>.</p>
  </AuthShell>
}
