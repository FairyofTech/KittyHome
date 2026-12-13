import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AuthLayout from '../../components/AuthLayout/AuthLayout.jsx'
import PasswordField from '../../components/PasswordField/PasswordField.jsx'
import { registerUser } from '../../services/authService.js'
import { validateRegister } from '../../services/authValidation.js'
import './Register.css'

function Register() {
  const navigate = useNavigate()
  const [fields, setFields] = useState({ name: '', email: '', password: '', confirmPassword: '' })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const sending = useRef(false)

  async function handleSubmit(event) {
    event.preventDefault()
    if (sending.current) return
    const validation = validateRegister(fields)
    setErrors(validation)
    setServerError('')
    if (Object.keys(validation).length) {
      event.currentTarget.elements.namedItem(Object.keys(validation)[0])?.focus()
      return
    }

    sending.current = true
    setSubmitting(true)
    try {
      await registerUser({
        name: fields.name.trim(),
        email: fields.email.trim().toLowerCase(),
        password: fields.password,
        confirmPassword: fields.confirmPassword,
      })
      navigate('/login', { replace: true, state: { registered: true } })
    } catch (error) {
      setServerError(error.message)
    } finally {
      sending.current = false
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout title="Tu historia empieza aquí" description="Creá tu cuenta y conocé el lado más tierno de KittyHome.">
      <form className="register-form" onSubmit={handleSubmit} noValidate aria-busy={submitting}>
        {serverError && <p className="auth-message" role="alert">{serverError}</p>}
        <fieldset className="auth-fields" disabled={submitting}>
          <div className="auth-field">
            <label htmlFor="name">Nombre completo</label>
            <input
              id="name"
              name="name"
              type="text"
              autoComplete="name"
              required
              value={fields.name}
              onChange={(event) => setFields({ ...fields, name: event.target.value })}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? 'name-error' : undefined}
            />
            {errors.name && <p id="name-error" className="auth-field-error">{errors.name}</p>}
          </div>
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
          <PasswordField
            id="password"
            label="Contraseña"
            value={fields.password}
            onChange={(event) => setFields({ ...fields, password: event.target.value })}
            error={errors.password}
            autoComplete="new-password"
            hint="Utilizá al menos 8 caracteres"
          />
          <PasswordField id="confirmPassword" label="Confirmación de contraseña" value={fields.confirmPassword} onChange={(event) => setFields({ ...fields, confirmPassword: event.target.value })} error={errors.confirmPassword} autoComplete="new-password" />
          <button className="button-primary auth-submit" type="submit" disabled={submitting}>
            {submitting ? 'Creando tu cuenta…' : 'Crear mi cuenta'}
          </button>
        </fieldset>
        <p className="auth-form-link">¿Ya tenés cuenta? <Link to="/login">Iniciá sesión</Link></p>
      </form>
    </AuthLayout>
  )
}

export default Register
