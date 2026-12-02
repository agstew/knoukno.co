'use client'

import { useId, useState } from 'react'

export default function PasswordField({ label = 'Password', autoComplete = 'current-password', ...props }) {
  const id = useId()
  const [visible, setVisible] = useState(false)

  return (
    <div className="kk-field">
      <label htmlFor={id}>{label}</label>
      <div className="kk-password">
        <input {...props} id={id} type={visible ? 'text' : 'password'} autoComplete={autoComplete} />
        <button
          type="button"
          aria-controls={id}
          aria-label={`${visible ? 'Hide' : 'Show'} ${label.toLowerCase()}`}
          onClick={() => setVisible(!visible)}
        >
          {visible ? 'Hide' : 'Show'}
        </button>
      </div>
    </div>
  )
}
