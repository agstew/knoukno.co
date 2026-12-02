import Link from 'next/link'
import PublicHeader from './components/public-header'
import PublicFooter from './components/public-footer'
import QuestionPreview from './components/question-preview'
import TrialLink from './components/trial-link'

const pillars = [
  {
    tag: '01 · Law & Structure',
    title: 'Put the business on solid ground.',
    description: 'Work through entity choice, registration, taxes, permits, and contracts before you commit.',
  },
  {
    tag: '02 · Customers & Market',
    title: 'Know who you are building for.',
    description: 'Clarify the problem you solve, who pays for it, and why customers choose you.',
  },
  {
    tag: '03 · Money & Operations',
    title: 'Make the daily math clear.',
    description: 'Plan pricing, cash flow, margins, routines, and systems that keep operations running.',
  },
  {
    tag: '04 · People & Growth',
    title: 'Prepare for your next hire.',
    description: 'Define roles, capacity, onboarding, and sustainable growth milestones at your own pace.',
  },
]

const faqs = [
  [
    'Do I need an existing business to start?',
    'No. You can start with an early idea, a business you are planning to launch, or one you already run.',
  ],
  [
    'Are the answers written for me?',
    'We provide structured business prompts and concrete examples to get you started. You write your own answers so the plan reflects your real business.',
  ],
  [
    'How does payment and billing work?',
    'Plans are billed through the live PayPal Subscriptions API. Complete payment with PayPal before creating your account, and manage or cancel anytime in your PayPal account.',
  ],
]

export default function HomePage() {
  return (
    <div className="kk-site">
      <PublicHeader />
      <main id="main-content">
        <section className="kk-hero">
          <div className="kk-container kk-hero-grid">
            <div>
              <p className="kk-kicker">Business Learning Platform</p>
              <h1>
                Build a business you<br />
                <span>actually understand.</span>
              </h1>
              <p className="kk-hero-lead">
                Kno U Kno gives you the practical questions experienced operators ask—plus a private notebook to write, grade, rank, and print your own answers.
              </p>
              <div className="kk-actions">
                <TrialLink className="kk-btn">Choose a plan</TrialLink>
                <a className="kk-btn kk-btn-outline" href="#how-it-works">See how it works</a>
              </div>
              <p className="kk-hero-note">Your questions. Your answers. Your next step.</p>
            </div>
            <QuestionPreview />
          </div>
        </section>

        <div className="kk-strip">
          <div className="kk-container kk-strip-inner">
            <span className="kk-strip-item"><span className="kk-strip-dot" aria-hidden="true" />Practical prompts</span>
            <span className="kk-strip-item"><span className="kk-strip-dot" aria-hidden="true" />Answers saved to MongoDB</span>
            <span className="kk-strip-item"><span className="kk-strip-dot" aria-hidden="true" />Self-grading &amp; ranking</span>
            <span className="kk-strip-item"><span className="kk-strip-dot" aria-hidden="true" />Print-ready business plan</span>
          </div>
        </div>

        <section id="how-it-works" className="kk-section">
          <div className="kk-container">
            <div className="kk-section-head">
              <div>
                <p className="kk-kicker">How it works</p>
                <h2>Less guesswork.<br />Clearer decisions.</h2>
              </div>
              <p>
                Skip generic templates. Work through focused business questions in order, capture your thinking, and sharpen your plan over time.
              </p>
            </div>
            <div className="kk-steps">
              <article className="kk-step-card">
                <span className="kk-step-num" aria-hidden="true">01</span>
                <h3>Pick your question</h3>
                <p>Start with prepared prompts covering formation, customers, finances, operations, and hiring.</p>
              </article>
              <article className="kk-step-card">
                <span className="kk-step-num" aria-hidden="true">02</span>
                <h3>Write your real answer</h3>
                <p>Use the included example for context, then write the answer that fits your specific business.</p>
              </article>
              <article className="kk-step-card">
                <span className="kk-step-num" aria-hidden="true">03</span>
                <h3>Grade, rank &amp; print</h3>
                <p>Save your progress, grade your own readiness, rank top answers, and print your plan anytime.</p>
              </article>
            </div>
          </div>
        </section>

        <section id="explore" className="kk-section kk-curriculum">
          <div className="kk-container">
            <div className="kk-section-head">
              <div>
                <p className="kk-kicker">Curriculum</p>
                <h2>A business is more<br />than a good idea.</h2>
              </div>
              <p>
                Explore the real decisions behind launching and running a company—from legal structure to cash flow and hiring.
              </p>
            </div>
            <div className="kk-pillars">
              {pillars.map((pillar) => (
                <article className="kk-pillar" key={pillar.tag}>
                  <p className="kk-pillar-tag">{pillar.tag}</p>
                  <h3>{pillar.title}</h3>
                  <p>{pillar.description}</p>
                </article>
              ))}
            </div>
            <TrialLink className="kk-btn">Get started</TrialLink>
          </div>
        </section>

        <section id="price" className="kk-section">
          <div className="kk-container">
            <div className="kk-plans-banner">
              <div>
                <p className="kk-kicker">Plans &amp; PayPal Checkout</p>
                <h2>Plan your next step.</h2>
                <p>
                  Choose from Member, Member Bonus, Pro, or Pro Bonus—powered live by the PayPal Subscriptions API—before creating your account.
                </p>
              </div>
              <Link className="kk-btn" href="/register">View plans</Link>
            </div>
          </div>
        </section>

        <section className="kk-section">
          <div className="kk-container kk-faq-grid">
            <div>
              <p className="kk-kicker">Questions</p>
              <h2>Before you begin.</h2>
              <p>
                Still have a question? <a href="mailto:knoukno006@gmail.com">Email us anytime</a>.
              </p>
            </div>
            <div className="kk-faq-list">
              {faqs.map(([question, answer]) => (
                <details key={question}>
                  <summary>
                    {question}
                    <span aria-hidden="true">+</span>
                  </summary>
                  <p>{answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="kk-container">
          <div className="kk-final-cta">
            <p className="kk-kicker">Know you know.</p>
            <h2>Give your business idea a structured place to grow.</h2>
            <TrialLink className="kk-btn">Choose a plan</TrialLink>
            <p className="kk-final-sub">
              Already have an account? <Link href="/login">Log in</Link>
            </p>
          </div>
        </section>
      </main>
      <PublicFooter />
    </div>
  )
}
