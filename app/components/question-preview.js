'use client'

import { useState } from 'react'
import TrialLink from './trial-link'

const sampleQuestions = [
  {
    topic: 'Your idea',
    title: 'What problem will your business solve?',
    hint: 'Think of a specific person, a recurring frustration, and how your idea could help.',
    placeholder: 'My business helps…',
  },
  {
    topic: 'Your customers',
    title: 'Who needs what you want to offer?',
    hint: 'Describe your first customer and why they would choose your business over alternatives.',
    placeholder: 'My first customers are…',
  },
  {
    topic: 'Your next step',
    title: 'What can you validate before investing heavily?',
    hint: 'Pick one concrete step that proves demand before you spend on equipment or leases.',
    placeholder: 'My first test will be…',
  },
]

export default function QuestionPreview() {
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState(['', '', ''])
  const question = sampleQuestions[index]

  return (
    <div id="preview" className="kk-preview">
      <div className="kk-preview-top">
        <span>BUSINESS NOTEBOOK</span>
        <span className="kk-preview-badge">Interactive preview</span>
      </div>
      <div className="kk-preview-tabs" aria-label="Choose a sample question">
        {sampleQuestions.map((item, i) => (
          <button
            key={item.topic}
            type="button"
            aria-pressed={i === index}
            onClick={() => setIndex(i)}
          >
            {item.topic}
          </button>
        ))}
      </div>
      <div className="kk-preview-body">
        <p className="kk-kicker">Sample prompt</p>
        <h3 aria-live="polite">{question.title}</h3>
        <p className="kk-preview-hint">{question.hint}</p>
        <label htmlFor="preview-answer">Your thoughts</label>
        <textarea
          id="preview-answer"
          rows={4}
          value={answers[index]}
          placeholder={question.placeholder}
          onChange={(event) =>
            setAnswers(answers.map((val, i) => (i === index ? event.target.value : val)))
          }
        />
        <div className="kk-preview-footer">
          <small>Preview answers aren’t saved.</small>
          <TrialLink>Start your own notebook →</TrialLink>
        </div>
      </div>
    </div>
  )
}
