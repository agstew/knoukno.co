'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { getSession } from '../../lib/auth-client'

export default function PublicHeader({ loginHref = '/login', registerHref = '/register?next=trial', beforeLeave }) {
  const menuButton = useRef(null)
  const [open, setOpen] = useState(false)
  const [signedIn, setSignedIn] = useState(false)
  useEffect(() => {
    const refresh = () => setSignedIn(Boolean(getSession()?.token))
    refresh()
    window.addEventListener('focus', refresh)
    window.addEventListener('storage', refresh)
    return () => { window.removeEventListener('focus', refresh); window.removeEventListener('storage', refresh) }
  }, [])
  return <>
    <a className="new-skip" href="#main-content">Skip to content</a>
    <header className="new-header" onClickCapture={event => { if (event.target.closest('a') && beforeLeave && !beforeLeave()) { event.preventDefault(); event.stopPropagation() } }}>
      <Link className="new-brand" href="/" aria-label="Kno U Kno home"><span className="new-brand-mark" aria-hidden="true">K<span>.</span></span><span>Kno U Kno<small>Know you know.</small></span></Link>
      <button ref={menuButton} className="new-menu" type="button" aria-expanded={open} aria-controls="public-navigation" onClick={() => setOpen(!open)}>{open ? 'Close menu' : 'Menu'}<span aria-hidden="true">{open ? '×' : '☰'}</span></button>
      <nav id="public-navigation" className={`new-nav ${open ? 'is-open' : ''}`} aria-label="Main navigation" onClick={() => setOpen(false)} onKeyDown={event => { if (event.key === 'Escape') { setOpen(false); menuButton.current?.focus() } }}>
        <Link href="/#how-it-works">How it works</Link><Link href="/#explore">Explore questions</Link><Link href="/#price">Plans</Link>
        {signedIn ? <Link className="new-button new-button-small" href="/business">Open dashboard</Link> : <><Link href={loginHref}>Log in</Link><Link className="new-button new-button-small" href={registerHref}>Start free</Link></>}
      </nav>
    </header>
  </>
}
