'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { getSession } from '../../lib/auth-client'

export default function PublicHeader({ loginHref = '/login', registerHref = '/register', beforeLeave }) {
  const menuButton = useRef(null)
  const [open, setOpen] = useState(false)
  const [signedIn, setSignedIn] = useState(false)

  useEffect(() => {
    const refresh = () => setSignedIn(Boolean(getSession()?.token))
    refresh()
    window.addEventListener('focus', refresh)
    window.addEventListener('storage', refresh)
    return () => {
      window.removeEventListener('focus', refresh)
      window.removeEventListener('storage', refresh)
    }
  }, [])

  return (
    <>
      <a className="kk-skip" href="#main-content">Skip to content</a>
      <header
        className="kk-header"
        onClickCapture={(event) => {
          if (event.target.closest('a') && beforeLeave && !beforeLeave()) {
            event.preventDefault()
            event.stopPropagation()
          }
        }}
      >
        <div className="kk-header-inner">
          <Link className="kk-brand" href="/" aria-label="Kno U Kno home">
            <span className="kk-brand-mark" aria-hidden="true">K<span>.</span></span>
            <span className="kk-brand-text">
              <strong>Kno U Kno</strong>
              <small>Know you know.</small>
            </span>
          </Link>

          <button
            ref={menuButton}
            className="kk-menu-btn"
            type="button"
            aria-expanded={open}
            aria-controls="public-navigation"
            onClick={() => setOpen(!open)}
          >
            {open ? 'Close' : 'Menu'}
            <span aria-hidden="true">{open ? '×' : '☰'}</span>
          </button>

          <nav
            id="public-navigation"
            className={`kk-nav ${open ? 'is-open' : ''}`}
            aria-label="Main navigation"
            onClick={() => setOpen(false)}
            onKeyDown={(event) => {
              if (event.key === 'Escape') {
                setOpen(false)
                menuButton.current?.focus()
              }
            }}
          >
            <Link href="/#how-it-works">How it works</Link>
            <Link href="/#explore">Curriculum</Link>
            <Link href="/#price">Plans</Link>
            {signedIn ? (
              <Link className="kk-btn kk-btn-sm" href="/business">Open dashboard</Link>
            ) : (
              <>
                <Link href={loginHref}>Log in</Link>
                <Link className="kk-btn kk-btn-sm" href={registerHref}>Get started</Link>
              </>
            )}
          </nav>
        </div>
      </header>
    </>
  )
}
