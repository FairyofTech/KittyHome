import { useCallback, useEffect, useRef, useState } from 'react'
import AuthContext from './AuthContext.js'
import { getCurrentUser, loginUser, logoutUser } from '../services/authService.js'

function savePublicUser(user) {
  try {
    localStorage.setItem('kittyhome.user', JSON.stringify({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    }))
  } catch {
    console.warn('Unable to save user data in localStorage.')
  }
}

function removePublicUser() {
  try {
    localStorage.removeItem('kittyhome.user')
  } catch {
    console.warn('Unable to remove user data from localStorage.')
  }
}

function AuthProvider({ children }) {
  const [session, setSession] = useState({ status: 'checking', user: null, error: '' })
  const pendingCheck = useRef(null)
  const revision = useRef(0)

  const checkSession = useCallback(() => {
    if (pendingCheck.current) return pendingCheck.current

    const currentRevision = revision.current
    setSession({ status: 'checking', user: null, error: '' })
    const request = getCurrentUser()
      .then(({ user }) => {
        if (revision.current !== currentRevision) return
        savePublicUser(user)
        setSession({ status: 'authenticated', user, error: '' })
      })
      .catch((error) => {
        if (revision.current !== currentRevision) return
        if (error.status === 401) {
          removePublicUser()
          setSession({ status: 'anonymous', user: null, error: '' })
        } else {
          setSession({ status: 'error', user: null, error: error.message })
        }
      })
      .finally(() => {
        if (pendingCheck.current === request) pendingCheck.current = null
      })
    pendingCheck.current = request
    return request
  }, [])

  useEffect(() => {
    checkSession()
  }, [checkSession])

  const expireSession = useCallback(() => {
    revision.current += 1
    removePublicUser()
    setSession({ status: 'anonymous', user: null, error: '', notice: 'Tu sesión venció. Iniciá sesión nuevamente.' })
  }, [])

  async function login(fields) {
    const { user } = await loginUser(fields)
    // Una comprobación anterior no puede reemplazar este resultado.
    revision.current += 1
    savePublicUser(user)
    setSession({ status: 'authenticated', user, error: '' })
  }

  async function logout() {
    try {
      await logoutUser()
    } catch (error) {
      if (error.status !== 401) throw error
    }
    revision.current += 1
    removePublicUser()
    setSession({ status: 'anonymous', user: null, error: '' })
  }

  return (
    <AuthContext.Provider value={{ ...session, checkSession, login, logout, expireSession }}>
      {children}
    </AuthContext.Provider>
  )
}

export default AuthProvider
