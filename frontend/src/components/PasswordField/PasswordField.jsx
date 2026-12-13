import { useState } from 'react'
import './PasswordField.css'

function PasswordField({ id, label, value, onChange, error, autoComplete, hint }) {
  const [visible, setVisible] = useState(false)
  const description = [hint ? `${id}-hint` : '', error ? `${id}-error` : ''].filter(Boolean).join(' ') || undefined

  return (
    <div className="auth-field password-field">
      <label htmlFor={id}>{label}</label>
      <div className="password-control">
        <input
          className="password-input"
          id={id}
          name={id}
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={onChange}
          autoComplete={autoComplete}
          required
          aria-invalid={Boolean(error)}
          aria-describedby={description}
        />
        <button
          className="password-toggle"
          type="button"
          onClick={() => setVisible(!visible)}
          aria-label={`${visible ? 'Ocultar' : 'Mostrar'} ${label.toLowerCase()}`}
          aria-pressed={visible}
        >
          {visible ? 'Ocultar' : 'Mostrar'}
        </button>
      </div>
      {hint && <p id={`${id}-hint`} className="auth-field-hint">{hint}</p>}
      {error && <p id={`${id}-error`} className="auth-field-error">{error}</p>}
    </div>
  )
}

export default PasswordField
