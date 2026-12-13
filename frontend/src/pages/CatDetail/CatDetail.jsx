import { useContext, useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import AuthContext from '../../context/AuthContext.js'
import FavoritesContext from '../../context/FavoritesContext.js'
import Header from '../../components/Header/Header.jsx'
import Footer from '../../components/Footer/Footer.jsx'
import CatImage from '../../components/CatImage/CatImage.jsx'
import FavoritesNotice from '../../components/FavoritesNotice/FavoritesNotice.jsx'
import { getCat } from '../../services/catService.js'
import { formatAge } from '../../utils/catDisplay.js'
import './CatDetail.css'

function CatDetail() {
  const { id } = useParams()
  const location = useLocation()
  const { expireSession } = useContext(AuthContext)
  const { favorites, status, errors, pendingIds, toggleFavorite } = useContext(FavoritesContext)
  const [result, setResult] = useState({ id: null, cat: null, error: '', status: 'loading' })
  const [retry, setRetry] = useState(0)
  const validId = /^\d+$/.test(id) && Number(id) > 0 && Number(id) <= 2147483647
  const previousPath = location.state?.inventoryPath
  const inventoryPath = typeof previousPath === 'string' && (previousPath === '/cats' || previousPath.startsWith('/cats?')) ? previousPath : '/cats'

  useEffect(() => {
    if (!validId) return
    let active = true
    const controller = new AbortController()
    const timer = setTimeout(async () => {
      setResult({ id, cat: null, error: '', status: 'loading' })
      try {
        const { cat } = await getCat(id, controller.signal)
        if (active) setResult({ id, cat, error: '', status: 'ready' })
      } catch (failure) {
        if (!active || failure.name === 'AbortError') return
        if (failure.status === 401) expireSession()
        else setResult({ id, cat: null, error: failure.status === 404 ? 'No encontramos este gatito.' : failure.message, status: failure.status === 404 ? 'missing' : 'error' })
      }
    }, 0)
    return () => { active = false; clearTimeout(timer); controller.abort() }
  }, [id, validId, retry, expireSession])

  const cat = result.id === id ? result.cat : null
  const selected = cat && favorites.some((favorite) => favorite.cat.id === cat.id)
  const pending = cat && pendingIds.has(cat.id)

  return (
    <div>
      <a className="skip-link" href="#cat-detail-content">Saltar al contenido</a>
      <Header privateView />
      <main className="cat-detail container" id="cat-detail-content" tabIndex={-1}>
        <Link className="cat-detail-back" to={inventoryPath}>← Volver al inventario</Link>
        {!validId
          ? <div className="cat-detail-feedback" role="alert"><h1>No pudimos abrir este perfil</h1><p>El identificador del gatito no es válido.</p></div>
          : result.id !== id || result.status === 'loading'
            ? <p className="cat-detail-feedback" role="status">Cargando el perfil del gatito…</p>
            : !cat
              ? <div className="cat-detail-feedback" role="alert"><h1>{result.error}</h1>{result.status === 'error' && <button className="button-primary" type="button" onClick={() => setRetry((value) => value + 1)}>Reintentar</button>}</div>
              : <>
                <div className="cat-detail-layout">
                  <div className="cat-detail-photo"><CatImage cat={cat} /></div>
                  <div className="cat-detail-info">
                    <p className="cat-detail-status">{cat.status === 'ADOPTED' ? 'Adoptado' : 'Disponible para adopción'}</p>
                    <h1>{cat.name}</h1>
                    <dl className="cat-detail-traits">
                      <div><dt>Edad</dt><dd>{formatAge(cat.age)}</dd></div>
                      <div><dt>Sexo</dt><dd>{cat.sex === 'MALE' ? 'Macho' : 'Hembra'}</dd></div>
                      <div><dt>Raza</dt><dd>{cat.breed}</dd></div>
                      <div><dt>Color</dt><dd>{cat.color}</dd></div>
                    </dl>
                    <section><h2>Conocé a {cat.name}</h2><p>{cat.description}</p></section>
                    <section><h2>Su personalidad</h2><p>{cat.personality}</p></section>
                    <button className="button-primary cat-detail-favorite" type="button" aria-pressed={Boolean(selected)} aria-busy={Boolean(pending)} onClick={() => toggleFavorite(cat.id)} disabled={status !== 'ready' || pending || (cat.status === 'ADOPTED' && !selected)}>
                      {pending ? 'Guardando…' : selected ? 'Quitar de favoritos' : cat.status === 'ADOPTED' ? 'Este gatito ya fue adoptado' : 'Guardar en favoritos'}
                    </button>
                    {cat.status === 'ADOPTED' && <p className="cat-detail-note">Este gatito ya encontró un hogar. Si lo tenías guardado, podés quitarlo de tus favoritos.</p>}
                    {errors[cat.id] && <p className="cat-detail-error" role="alert">{errors[cat.id]}</p>}
                  </div>
                </div>
                <FavoritesNotice />
              </>}
      </main>
      <Footer />
    </div>
  )
}

export default CatDetail
