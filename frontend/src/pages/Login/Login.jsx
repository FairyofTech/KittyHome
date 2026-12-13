import { useContext, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import AuthContext from '../../context/AuthContext.js'
import AuthLayout from '../../components/AuthLayout/AuthLayout.jsx'
import PasswordField from '../../components/PasswordField/PasswordField.jsx'
import { validateLogin } from '../../services/authValidation.js'
import './Login.css'

function Login() {
  const { login } = useContext(AuthContext)
  const navigate = useNavigate()
  const location = useLocation()
  const [fields, setFields] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const sending = useRef(false)

  async function handleSubmit(event) {
    event.preventDefault()
    if (sending.current) return
    const validation = validateLogin(fields)
    setErrors(validation)
    setServerError('')
    if (Object.keys(validation).length) {
      event.currentTarget.elements.namedItem(Object.keys(validation)[0])?.focus()
      return
    }

    sending.current = true
    setSubmitting(true)
    try {
      await login({ email: fields.email.trim().toLowerCase(), password: fields.password })
      navigate('/cats', { replace: true })
    } catch (error) {
      setServerError(error.message)
    } finally {
      sending.current = false
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout title="Qué bueno verte de nuevo" description="Iniciá sesión y continuá tu historia en KittyHome.">
      <form className="login-form" onSubmit={handleSubmit} noValidate aria-busy={submitting}>
        {location.state?.sessionExpired && <p className="auth-message" role="alert">Tu sesión venció. Iniciá sesión nuevamente.</p>}
        {location.state?.registered && <p className="auth-message" role="status">Tu cuenta fue creada. Ya podés iniciar sesión</p>}
        {serverError && <p className="auth-message" role="alert">{serverError}</p>}
        <fieldset className="auth-fields" disabled={submitting}>
          <div className="auth-field">
            <label htmlFor="email">Correo electrónico</label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={fields.email}
              onChange={(event) => setFields({ ...fields, email: event.target.value })}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? 'email-error' : undefined}
            />
            {errors.email && <p id="email-error" className="auth-field-error">{errors.email}</p>}
          </div>
          <PasswordField id="password" label="Contraseña" value={fields.password} onChange={(event) => setFields({ ...fields, password: event.target.value })} error={errors.password} autoComplete="current-password" />
          <button className="button-primary auth-submit" type="submit" disabled={submitting}>
            {submitting ? 'Iniciando sesión…' : 'Iniciar sesión'}
          </button>
        </fieldset>
        <p className="auth-form-link">¿Todavía no tenés cuenta? <Link to="/register">Creá tu cuenta</Link></p>
      </form>
    </AuthLayout>
  )
}

export default Login
