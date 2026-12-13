function validateEmail(email) {
  const normalized = email.trim().toLowerCase()
  return [...normalized].length <= 150 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)
}

export function validateLogin({ email, password }) {
  const errors = {}
  if (!validateEmail(email)) errors.email = 'Ingresá un correo válido de hasta 150 caracteres.'
  if (!password.trim()) errors.password = 'Ingresá tu contraseña.'
  else if (new TextEncoder().encode(password).length > 72) errors.password = 'Tu contraseña es demasiado larga. Intentá utilizar una más corta'
  return errors
}

export function validateRegister({ name, email, password, confirmPassword }) {
  const errors = validateLogin({ email, password })
  if (!name.trim() || [...name.trim()].length > 100) errors.name = 'El nombre debe tener entre 1 y 100 caracteres.'
  if (!password.trim() || [...password].length < 8) errors.password = 'Utilizá al menos 8 caracteres'
  if (new TextEncoder().encode(password).length > 72) errors.password = 'Tu contraseña es demasiado larga. Intentá utilizar una más corta'
  if (password !== confirmPassword) errors.confirmPassword = 'Las contraseñas no coinciden'
  return errors
}

export function friendlyPasswordMessage(message, password) {
  if (/contraseñas no coinciden/i.test(message)) return 'Las contraseñas no coinciden'
  if (/72 bytes|UTF-8|8 caracteres/.test(message)) {
    if (typeof password === 'string' && new TextEncoder().encode(password).length > 72) {
      return 'Tu contraseña es demasiado larga. Intentá utilizar una más corta'
    }
    return 'Utilizá al menos 8 caracteres'
  }
  return message
}
