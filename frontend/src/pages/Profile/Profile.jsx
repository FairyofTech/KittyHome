import { useContext, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import AuthContext from '../../context/AuthContext.js'
import FavoritesContext from '../../context/FavoritesContext.js'
import Header from '../../components/Header/Header.jsx'
import Footer from '../../components/Footer/Footer.jsx'
import CatCard from '../../components/CatCard/CatCard.jsx'
import FavoritesNotice from '../../components/FavoritesNotice/FavoritesNotice.jsx'
import { getPreferences } from '../../services/preferenceService.js'
import { formatAgeRange } from '../../utils/catDisplay.js'
import './Profile.css'

function Profile() {
  const { user, expireSession } = useContext(AuthContext)
  const { favorites, status, errors, pendingIds, version, toggleFavorite } = useContext(FavoritesContext)
  const [preferences, setPreferences] = useState(null)
  const [preferenceError, setPreferenceError] = useState('')
  const [loadingPreferences, setLoadingPreferences] = useState(true)
  const [retry, setRetry] = useState(0)

  useEffect(() => {
    let active = true
    const controller = new AbortController()
    const timer = setTimeout(async () => {
      setLoadingPreferences(true)
      setPreferenceError('')
      try {
        const result = await getPreferences(controller.signal)
        if (active) setPreferences(result.preferences)
      } catch (failure) {
        if (!active || failure.name === 'AbortError') return
        if (failure.status === 401) expireSession()
        else setPreferenceError(failure.message)
      } finally {
        if (active) setLoadingPreferences(false)
      }
    }, 0)
    return () => { active = false; clearTimeout(timer); controller.abort() }
  }, [version, retry, expireSession])

  const noPreferences = preferences && ['preferred_sex', 'preferred_breed', 'min_age', 'max_age'].every((field) => preferences[field] === null)

  return (
    <div>
      <a className="skip-link" href="#profile-content">Saltar al contenido</a>
      <Header privateView />
      <main className="profile-page container" id="profile-content" tabIndex={-1}>
        <section className="profile-summary" aria-labelledby="profile-title">
          <span className="profile-avatar" aria-hidden="true">{[...user.name.trim()][0]?.toLocaleUpperCase('es')}</span>
          <div className="profile-identity"><h1 id="profile-title">Mi perfil</h1><p className="profile-name">{user.name}</p><p>{user.email}</p></div>
          <p className="profile-count" role="status"><strong>{status === 'ready' ? favorites.length : '…'}</strong><span>{status === 'ready' && favorites.length === 1 ? 'favorito' : 'favoritos'}</span></p>
        </section>
        <section className="profile-preferences" aria-labelledby="preferences-title">
          <div><h2 id="preferences-title">Mis gustos</h2><p>Pequeñas pistas para encontrar miradas que conecten con vos.</p></div>
          {loadingPreferences
            ? <p role="status">Consultando tus gustos…</p>
            : preferenceError
              ? <div className="profile-preference-error" role="alert"><p>{preferenceError}</p><button className="button-secondary" type="button" onClick={() => setRetry((value) => value + 1)}>Reintentar gustos</button></div>
              : preferences && <>
                <dl className="profile-preference-list">
                  <div><dt>Sexo preferido</dt><dd>{preferences.preferred_sex === null ? 'Sin preferencia' : preferences.preferred_sex === 'MALE' ? 'Macho' : 'Hembra'}</dd></div>
                  <div><dt>Edad preferida</dt><dd>{formatAgeRange(preferences.min_age, preferences.max_age)}</dd></div>
                  <div><dt>Raza preferida</dt><dd>{preferences.preferred_breed ?? 'Sin preferencia'}</dd></div>
                </dl>
                {noPreferences && <p className="profile-learning">KittyHome aprende de los gatitos que guardás en favoritos. Cuando encuentres miradas que te gusten, tus preferencias aparecerán aquí.</p>}
              </>}
        </section>
        <section className="profile-favorites" aria-labelledby="favorites-title">
          <div className="profile-section-heading"><h2 id="favorites-title">Mis favoritos</h2><Link to="/cats">Explorar gatitos</Link></div>
          <FavoritesNotice />
          {status === 'ready' && (favorites.length === 0
            ? <div className="profile-empty"><h3>Todavía hay muchas miradas por conocer</h3><p>Guardá los gatitos que te roben el corazón y volvé a encontrarlos aquí.</p><Link className="button-primary" to="/cats">Explorar el inventario</Link></div>
            : <div className="cat-card-grid">{favorites.map((favorite) => <CatCard key={favorite.id} cat={favorite.cat} addedAt={favorite.added_at} showStatus selected favoriteDisabled={status !== 'ready'} pending={pendingIds.has(favorite.cat.id)} error={errors[favorite.cat.id]} onToggleFavorite={toggleFavorite} />)}</div>)}
        </section>
      </main>
      <Footer />
    </div>
  )
}

export default Profile
