import { friendlyPasswordMessage } from './authValidation.js'

const apiUrl = import.meta.env.VITE_API_URL?.replace(/\/+$/, '')

async function authRequest(path, options = {}) {
  let response
  try {
    response = await fetch(`${apiUrl}/api/auth${path}`, {
      ...options,
      credentials: 'include',
      headers: options.body ? { 'Content-Type': 'application/json' } : undefined,
    })
  } catch {
    throw new Error('No pudimos conectar con KittyHome. Revisá tu conexión e intentá nuevamente.')
  }

  let data
  try {
    data = await response.json()
  } catch {
    throw new Error('No pudimos interpretar la respuesta de KittyHome. Intentá nuevamente.')
  }

  if (!response.ok) {
    const message = typeof data?.message === 'string' ? data.message : 'No pudimos completar la solicitud.'
    const password = options.body ? JSON.parse(options.body).password : undefined
    const error = new Error(friendlyPasswordMessage(message, password))
    error.status = response.status
    throw error
  }
  return data
}

export function registerUser(fields) {
  return authRequest('/register', { method: 'POST', body: JSON.stringify(fields) })
}

export function loginUser(fields) {
  return authRequest('/login', { method: 'POST', body: JSON.stringify(fields) })
}

export function getCurrentUser() {
  return authRequest('/me')
}

export function logoutUser() {
  return authRequest('/logout', { method: 'POST' })
}
