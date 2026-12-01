import Link from 'next/link'
import AuthShell from '../components/auth-shell'

export default function RegisterPage() {
  return <AuthShell eyebrow="Payment before registration" title="Choose your plan first." description="Payment must be confirmed before you create your Kno U Kno account.">
    <ol>
      <li>Choose a paid plan.</li>
      <li>Complete payment.</li>
      <li>Create your account after payment is confirmed.</li>
    </ol>
    <div role="status" className="new-form-error">
      <strong>Online checkout is currently unavailable.</strong>
      <p>New registration is paused until payments are available. Please check back later or contact us for help.</p>
    </div>
    <a className="new-button" href="mailto:knoukno006@gmail.com">Contact us</a>
    <p className="new-auth-switch">Already registered? <Link href="/login">Log in</Link></p>
  </AuthShell>
}
