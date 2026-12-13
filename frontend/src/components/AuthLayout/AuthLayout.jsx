import { Link } from 'react-router-dom'
import mielPhoto from '../../assets/miel.jpg'
import './AuthLayout.css'

function AuthLayout({ title, description, children }) {
  return (
    <main className="auth-layout">
      <div className="auth-layout-top">
        <Link className="brand" to="/" aria-label="KittyHome, volver al inicio">
          <svg className="auth-layout-logo" viewBox="0 0 40 40" fill="none" aria-hidden="true">
            <path d="M9 17 8 6l11 7h2l11-7-1 11c3 3 4 6 3 10-2 6-8 8-14 8S8 33 6 27c-1-4 0-7 3-10Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
            <path d="M14 22h.01M26 22h.01" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
            <path d="m18 27 2 2 2-2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span>KittyHome<span className="brand-dot">.</span></span>
        </Link>
        <Link className="auth-layout-back" to="/">← Volver a KittyHome</Link>
      </div>
      <section className="auth-layout-card" aria-labelledby="auth-title">
        <figure className="auth-layout-photo">
          <img src={mielPhoto} alt="Miel, una gatita naranja y blanca junto a una ventana." width="960" height="1440" />
          <figcaption>Un hogar para cada ronroneo.</figcaption>
        </figure>
        <div className="auth-layout-panel">
          <h1 id="auth-title">{title}</h1>
          {description && <p className="auth-layout-description">{description}</p>}
          {children}
        </div>
      </section>
    </main>
  )
}

export default AuthLayout
