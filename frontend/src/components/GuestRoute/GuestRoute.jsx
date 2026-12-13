import { useContext } from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import AuthContext from '../../context/AuthContext.js'
import AuthLayout from '../AuthLayout/AuthLayout.jsx'

function GuestRoute() {
  const { status, error, checkSession } = useContext(AuthContext)

  if (status === 'checking' || status === 'error') {
    return (
      <AuthLayout title={status === 'checking' ? 'Verificando tu sesión…' : 'No pudimos comprobar tu sesión'}>
        <div className="auth-session-feedback">
          {status === 'checking'
            ? <p role="status">Un momento, por favor.</p>
            : <><p className="auth-message" role="alert">{error}</p><button className="button-primary" type="button" onClick={checkSession}>Reintentar</button></>}
        </div>
      </AuthLayout>
    )
  }

  return status === 'authenticated' ? <Navigate to="/cats" replace /> : <Outlet />
}

export default GuestRoute
