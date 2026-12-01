import TrialLink from './components/trial-link'
import Link from 'next/link'
import PublicHeader from './components/public-header'
import PublicFooter from './components/public-footer'
import QuestionPreview from './components/question-preview'

const topics = [
  ['Your starting point', 'Turn an idea into a direction.', 'Work out what you want to offer, the problem it solves, and what makes it worth pursuing.'],
  ['Your customers', 'Know who you’re building for.', 'Think through the people you want to serve and why they would choose your business.'],
  ['Money & operations', 'Make the everyday work clearer.', 'Explore pricing, costs, routines, and the decisions that keep a business moving.'],
  ['People & growth', 'Plan for what comes next.', 'Consider your team, your capacity, and what sustainable progress could look like.']
]
export default function HomePage() {
  return <div className="new-site"><PublicHeader /><main id="main-content">
    <section className="new-hero new-container"><div className="new-hero-copy"><p className="new-kicker">For the business you’re ready to build</p><h1>Big idea.<br />Clearer plan.<br /><span>Your next step.</span></h1><p className="new-hero-lead">You don’t need every answer to get started. Just the right questions—and a place to work through them.</p><div className="new-actions"><TrialLink className="new-button">Start my free trial</TrialLink><a className="new-text-link" href="#how-it-works">See how it works</a></div><p className="new-small">5 questions · 3 days · $0 to start</p></div><QuestionPreview /></section>
    <div className="new-benefits"><div className="new-container"><span>Built around <strong>your thinking.</strong></span><span>Practical prompts</span><span>Your answers, saved</span><span>Room to review & grow</span></div></div>
    <section id="how-it-works" className="new-section new-container"><div className="new-section-heading"><div><p className="new-kicker">Simple by design</p><h2>Less guesswork.<br />More getting started.</h2></div><p>Make space for the decisions that matter. Kno U Kno gives your thinking a structure, one useful question at a time.</p></div><div className="new-steps">
      <article><span className="new-step-icon" aria-hidden="true">?</span><h3>Find your question</h3><p>Start with prepared prompts about the real work of building a business.</p></article>
      <article><span className="new-step-icon" aria-hidden="true">✎</span><h3>Make the answer yours</h3><p>Use an example to get going, then write what makes sense for your own idea.</p></article>
      <article><span className="new-step-icon" aria-hidden="true">✓</span><h3>Keep your progress</h3><p>Save your answers, return to review them, and print a copy when you need it.</p></article>
    </div></section>
    <section id="explore" className="new-explore"><div className="new-container"><div className="new-section-heading"><div><p className="new-kicker">Questions for the whole picture</p><h2>A business is more<br />than a good idea.</h2></div><p>Explore the decisions behind it. From your first customer to your next hire, start turning “what if” into “what next.”</p></div><div className="new-topic-grid">{topics.map(([topic,title,description])=><article key={topic}><p className="new-topic-label">{topic}</p><h3>{title}</h3><p>{description}</p></article>)}</div><TrialLink className="new-button">Explore with a free trial</TrialLink></div></section>
    <section id="price" className="new-section new-container new-price-section"><div><p className="new-kicker">Start small. Think it through.</p><h2>Your first step<br />is on us.</h2><p>Try the experience before making a commitment. Create your account, name your business, and begin when you’re ready.</p><p className="new-small">Paid plans are not yet available.</p></div><article className="new-price-card"><div className="new-price-title"><h3>The free trial</h3><span>3 days</span></div><p className="new-price-amount">$0<span>to get started</span></p><ul><li>5 prepared questions with examples</li><li>Save your own answers</li><li>View and print your saved trial answers</li></ul><TrialLink className="new-button">Create my free account</TrialLink><p className="new-small">One trial per account. Starts when you activate it.</p></article></section>
    <section className="new-faq new-container"><div><p className="new-kicker">A few good questions</p><h2>Before you begin.</h2><p>Still wondering about something?<br /><a href="mailto:knoukno006@gmail.com">Get in touch</a>.</p></div><div>{[
      ['Do I need an existing business?', 'No. You can start with an idea, a business you are planning, or one you already run. Bring your own experience and work through the questions at your pace.'],
      ['When does my three-day trial start?', 'Create an account first. Your trial begins when you activate it on the trial page, not when you visit this website.'],
      ['What happens when the trial ends?', 'You can still view and print your saved trial answers. Editing trial answers is available during the three-day trial.'],
      ['Are these answers written for me?', 'The prompts and examples give you a starting point. You write your own answers for your business. The materials are for general learning, not personalized professional advice.']
    ].map(([q,a])=><details key={q}><summary>{q}<span aria-hidden="true">+</span></summary><p>{a}</p></details>)}</div></section>
    <section className="new-final new-container"><p className="new-kicker">Know you know.</p><h2>Give your idea<br />somewhere to grow.</h2><TrialLink className="new-button">Start free today</TrialLink><p>Already started? <Link href="/login">Log in to your account</Link></p></section>
  </main><PublicFooter /></div>
}
