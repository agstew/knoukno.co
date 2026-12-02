import PublicHeader from './public-header'
import PublicFooter from './public-footer'

export default function AuthShell({ children, title, description, eyebrow, loginHref, registerHref }) {
  return (
    <div className="kk-site">
      <PublicHeader loginHref={loginHref} registerHref={registerHref} />
      <main id="main-content" className="kk-container kk-auth-layout">
        <aside className="kk-auth-story">
          <p className="kk-kicker">Built for real founders</p>
          <h2>Build the business<br />you have in mind.</h2>
          <p>Work through structured business questions, write down your own thinking, and return anytime to grade, rank, and print your plan.</p>
          <ul>
            <li>Practical, real-world business questions</li>
            <li>Private workspace saved to your account</li>
            <li>Self-grading, ranking, and print-ready export</li>
          </ul>
          <div className="kk-auth-quote">
            <p>“The plan doesn’t have to be perfect. It just needs a place to start.”</p>
          </div>
        </aside>
        <section className="kk-auth-card">
          <p className="kk-kicker">{eyebrow}</p>
          <h1>{title}</h1>
          <p className="kk-auth-desc">{description}</p>
          {children}
        </section>
      </main>
      <PublicFooter />
    </div>
  )
}
