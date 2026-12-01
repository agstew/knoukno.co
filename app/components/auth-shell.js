import PublicHeader from './public-header'
import PublicFooter from './public-footer'
export default function AuthShell({ children, title, description, eyebrow, loginHref, registerHref }) {
  return <div className="new-site"><PublicHeader loginHref={loginHref} registerHref={registerHref} /><main id="main-content" className="new-auth-layout new-container">
    <aside className="new-auth-story"><span className="new-kicker">A little clarity goes a long way</span><h2>Build the business<br />you have in mind.</h2><p>Work through the questions that matter. Write down your thinking. Come back with a clearer next step.</p><ul><li>Practical business questions</li><li>A space for your own answers</li><li>Five questions to start, free for three days</li></ul><div className="new-story-note"><span aria-hidden="true">“</span><p>The plan doesn’t have to be perfect.<br />It just needs a place to start.</p></div></aside>
    <section className="new-auth-card"><p className="new-kicker">{eyebrow}</p><h1>{title}</h1><p className="new-auth-description">{description}</p>{children}</section>
  </main><PublicFooter /></div>
}
