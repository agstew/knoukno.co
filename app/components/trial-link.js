'use client'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { getSession } from '../../lib/auth-client'
export default function TrialLink({ children, ...props }) {
  const [href, setHref] = useState('/register')
  useEffect(() => { if (getSession()?.token) setHref('/business') }, [])
  return <Link {...props} href={href}>{children}</Link>
}
