import Link from 'next/link'
export default function PublicFooter() {
  return <footer className="new-footer"><div className="new-container new-footer-grid">
    <div><Link href="/" className="new-footer-brand">Kno U Kno<span>.</span></Link><p>The questions come from us.<br />The answers come from you.</p><a href="https://www.knoukno.co">www.knoukno.co</a></div>
    <nav aria-label="Explore the website"><h2>Explore</h2><Link href="/#how-it-works">How it works</Link><Link href="/#explore">Business questions</Link><Link href="/#price">Free trial & plans</Link></nav>
    <nav aria-label="Your account"><h2>Your account</h2><Link href="/login">Log in</Link><Link href="/register?next=trial">Create an account</Link><Link href="/forgot-password">Reset password</Link></nav>
    <div><h2>Let’s talk</h2><p>Have a question about Kno U Kno?</p><a href="mailto:knoukno006@gmail.com">knoukno006@gmail.com</a></div>
  </div><div className="new-container new-footer-bottom"><span>© {new Date().getFullYear()} Kno U Kno</span><span>Your thinking. Your business. Your next step.</span></div></footer>
}
