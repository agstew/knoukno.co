import Link from 'next/link'

export default function PublicFooter() {
  return (
    <footer className="kk-footer">
      <div className="kk-container kk-footer-grid">
        <div>
          <Link href="/" className="kk-footer-brand">Kno U Kno<span>.</span></Link>
          <p>The questions come from us.<br />The answers come from you.</p>
          <a href="https://www.knoukno.co">www.knoukno.co</a>
        </div>
        <nav aria-label="Explore the website">
          <h2>Explore</h2>
          <Link href="/#how-it-works">How it works</Link>
          <Link href="/#explore">Curriculum</Link>
          <Link href="/#price">Plans</Link>
        </nav>
        <nav aria-label="Your account">
          <h2>Account</h2>
          <Link href="/login">Log in</Link>
          <Link href="/register">Plans &amp; registration</Link>
          <Link href="/forgot-password">Reset password</Link>
        </nav>
        <div>
          <h2>Contact</h2>
          <p>Questions about your plan or account?</p>
          <a href="mailto:knoukno006@gmail.com">knoukno006@gmail.com</a>
        </div>
      </div>
      <div className="kk-container kk-footer-bottom">
        <span>&copy; {new Date().getFullYear()} Kno U Kno. All rights reserved.</span>
        <span>Your thinking. Your business. Your next step.</span>
      </div>
    </footer>
  )
}
