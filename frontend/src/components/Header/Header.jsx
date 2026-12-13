import { useContext, useRef, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import AuthContext from '../../context/AuthContext.js'
import './Header.css'

function Header({ privateView = false }) {
  const { status, logout } = useContext(AuthContext)
  const navigate = useNavigate()
  const [logoutError, setLogoutError] = useState('')
  const [loggingOut, setLoggingOut] = useState(false)
  const sending = useRef(false)
  const authenticated = status === 'authenticated'
  async function handleLogout() {
    if (sending.current) return
    sending.current = true
    setLoggingOut(true)
    setLogoutError('')
    try {
      await logout()
      navigate('/login', { replace: true })
    } catch {
      setLogoutError('No pudimos confirmar el cierre de sesión. Intentá nuevamente.')
    } finally {
      sending.current = false
      setLoggingOut(false)
    }
  }

  return (
    <header className="site-header">
      <div className="site-header-inner container">
        <a className="brand" href={privateView ? '/' : '#inicio'} aria-label="KittyHome, inicio">
          <svg className="brand-icon" viewBox="0 0 40 40" fill="none" aria-hidden="true">
            <path d="M9 17 8 6l11 7h2l11-7-1 11c3 3 4 6 3 10-2 6-8 8-14 8S8 33 6 27c-1-4 0-7 3-10Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
            <path d="M14 22h.01M26 22h.01" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
            <path d="m18 27 2 2 2-2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span>KittyHome<span className="brand-dot">.</span></span>
        </a>
        <nav className="header-nav" aria-label="Navegación principal">
          {privateView
            ? <><NavLink to="/cats">Gatitos</NavLink><NavLink to="/profile">Mi perfil</NavLink></>
            : <><a href="#sobre-nosotros">Sobre nosotros</a><a href="#gatitos">Gatitos</a><a href="#como-funciona">Cómo funciona</a></>}
        </nav>
        {privateView
          ? <button className="button-secondary header-login" type="button" onClick={handleLogout} disabled={loggingOut}>{loggingOut ? 'Cerrando…' : 'Cerrar sesión'}</button>
          : <Link className="button-secondary header-login" to={authenticated ? '/cats' : '/login'}>{authenticated ? 'Ver gatitos' : 'Iniciar sesión'}</Link>}
      </div>
      {privateView && logoutError && <p className="header-feedback container" role="alert">{logoutError}</p>}
    </header>
  )
}

export default Header
