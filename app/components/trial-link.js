'use client'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { getSession } from '../../lib/auth-client'
export default function TrialLink({ children, ...props }) {
  const [href, setHref] = useState('/register?next=trial')
  useEffect(() => { if (getSession()?.token) setHref('/trial') }, [])
  return <Link {...props} href={href}>{children}</Link>
}
