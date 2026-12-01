'use client'
import TrialLink from './trial-link'
import { useState } from 'react'
import Link from 'next/link'
const questions = [
  { topic: 'Your idea', title: 'What problem will your business solve?', hint: 'Think of a specific person, a recurring frustration, and how your idea could help.', placeholder: 'My business helps…' },
  { topic: 'Your customers', title: 'Who needs what you want to offer?', hint: 'Describe your first customer. What matters to them when choosing a business like yours?', placeholder: 'My first customers are…' },
  { topic: 'Your next step', title: 'What can you try before making a big investment?', hint: 'Choose one small action that could teach you something useful about your idea.', placeholder: 'One thing I can try is…' }
]
export default function QuestionPreview() {
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState(['', '', ''])
  const question = questions[index]
  return <div className="new-preview">
    <div className="new-preview-top"><span>YOUR BUSINESS NOTEBOOK</span><span className="new-preview-badge">Interactive preview</span></div>
    <div className="new-preview-tabs" aria-label="Choose a sample question">{questions.map((q, i) => <button key={q.topic} type="button" aria-pressed={i === index} onClick={() => setIndex(i)}>{q.topic}</button>)}</div>
    <div className="new-preview-body"><p className="new-kicker">A question worth thinking about</p><h3 aria-live="polite">{question.title}</h3><p>{question.hint}</p><label htmlFor="preview-answer">Your thoughts</label><textarea id="preview-answer" rows={4} value={answers[index]} placeholder={question.placeholder} onChange={event => setAnswers(answers.map((a,i) => i === index ? event.target.value : a))} />
    <div className="new-preview-bottom"><small>Try it here. Preview answers aren’t saved.</small><TrialLink>Start your own notebook</TrialLink></div></div>
  </div>
}
