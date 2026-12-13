import { useContext, useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import AuthContext from '../../context/AuthContext.js'
import FavoritesContext from '../../context/FavoritesContext.js'
import Header from '../../components/Header/Header.jsx'
import Footer from '../../components/Footer/Footer.jsx'
import CatCard from '../../components/CatCard/CatCard.jsx'
import CatFilters from '../../components/CatFilters/CatFilters.jsx'
import FavoritesNotice from '../../components/FavoritesNotice/FavoritesNotice.jsx'
import { getCats } from '../../services/catService.js'
import { getPreferences } from '../../services/preferenceService.js'
import { formatAgeRange } from '../../utils/catDisplay.js'
import './Cats.css'

function Cats() {
  const { user, expireSession } = useContext(AuthContext)
  const { favorites, status, errors, pendingIds, toggleFavorite } = useContext(FavoritesContext)
  const [searchParams, setSearchParams] = useSearchParams()
  const [cats, setCats] = useState([])
  const [breeds, setBreeds] = useState([])
  const [initialTotal, setInitialTotal] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [retry, setRetry] = useState(0)
  const [applying, setApplying] = useState(false)
  const [preferenceMessage, setPreferenceMessage] = useState('')
  const inventoryLoaded = useRef(false)
  const preferenceRequest = useRef(null)
  const mounted = useRef(false)
  const minAge = searchParams.get('minAge')
  const maxAge = searchParams.get('maxAge')
  let age = ''
  if (minAge === '0' && maxAge === '6') age = 'young'
  else if (minAge === '7' && maxAge === '12') age = 'middle'
  else if (minAge === '13' && maxAge === null) age = 'older'
  else if (minAge !== null || maxAge !== null) age = 'custom'
  const filters = { name: searchParams.get('name') || '', sex: searchParams.get('sex') || '', breed: searchParams.get('breed') || '', age }
  const query = new URLSearchParams()
  for (const key of ['name', 'sex', 'breed', 'minAge', 'maxAge']) {
    const value = searchParams.get(key)
    if (value !== null && value.trim() !== '') query.set(key, value.trim())
  }
  const queryString = query.toString()
  const recommended = searchParams.get('recommended') === '1'
  const returnTo = `/cats${searchParams.size ? `?${searchParams.toString()}` : ''}`

  useEffect(() => {
    mounted.current = true
    return () => { mounted.current = false; preferenceRequest.current?.abort() }
  }, [])

  useEffect(() => {
    let active = true
    const controller = new AbortController()
    const timer = setTimeout(async () => {
      setLoading(true)
      setError('')
      try {
        let result
        if (!inventoryLoaded.current) {
          const initial = await getCats({}, controller.signal)
          if (!active) return
          const unique = new Map(initial.cats.map((cat) => [cat.breed.trim().toLowerCase(), cat.breed.trim()]))
          setBreeds([...unique.values()].sort((a, b) => a.localeCompare(b, 'es')))
          setInitialTotal(initial.cats.length)
          inventoryLoaded.current = true
          if (!queryString) result = initial
        }
        if (!result) result = await getCats(Object.fromEntries(new URLSearchParams(queryString)), controller.signal)
        if (active) setCats(result.cats)
      } catch (failure) {
        if (!active || failure.name === 'AbortError') return
        if (failure.status === 401) expireSession()
        else setError(failure.message)
      } finally {
        if (active) setLoading(false)
      }
    }, new URLSearchParams(queryString).get('name') ? 300 : 0)
    return () => { active = false; clearTimeout(timer); controller.abort() }
  }, [queryString, retry, expireSession])

  function changeFilters(next) {
    const params = new URLSearchParams()
    for (const key of ['name', 'sex', 'breed']) if (next[key]) params.set(key, next[key])
    if (next.age === 'young') { params.set('minAge', '0'); params.set('maxAge', '6') }
    if (next.age === 'middle') { params.set('minAge', '7'); params.set('maxAge', '12') }
    if (next.age === 'older') params.set('minAge', '13')
    if (next.age === 'custom') {
      if (minAge !== null) params.set('minAge', minAge)
      if (maxAge !== null) params.set('maxAge', maxAge)
    }
    setPreferenceMessage('')
    setSearchParams(params, { replace: true })
  }

  function clearFilters() {
    setPreferenceMessage('')
    setSearchParams({}, { replace: true })
  }

  async function applyPreferences() {
    if (preferenceRequest.current) return
    const controller = new AbortController()
    preferenceRequest.current = controller
    setApplying(true)
    setPreferenceMessage('')
    try {
      const { preferences } = await getPreferences(controller.signal)
      if (!mounted.current) return
      const params = new URLSearchParams()
      for (const [field, key] of [['preferred_sex', 'sex'], ['min_age', 'minAge'], ['max_age', 'maxAge'], ['preferred_breed', 'breed']]) {
        if (preferences[field] !== null && preferences[field] !== undefined) params.set(key, String(preferences[field]))
      }
      if (!params.size) setPreferenceMessage('Guardá algunos gatitos en favoritos para que KittyHome conozca tus gustos.')
      else {
        params.set('recommended', '1')
        setSearchParams(params, { replace: true })
      }
    } catch (failure) {
      if (!mounted.current || failure.name === 'AbortError') return
      if (failure.status === 401) expireSession()
      else setPreferenceMessage(failure.message)
    } finally {
      preferenceRequest.current = null
      if (mounted.current) setApplying(false)
    }
  }

  return (
    <div className="cats-page">
      <a className="skip-link" href="#cats-content">Saltar al contenido</a>
      <Header privateView />
      <main id="cats-content" className="cats-inventory container" tabIndex={-1}>
        <div className="cats-intro">
          <p className="cats-greeting">Hola, {user.name}</p>
          <h1>Tu próximo compañero puede estar aquí</h1>
          <p>Conocé sus miradas, descubrí sus características y guardá a quienes te roben el corazón.</p>
        </div>
        <CatFilters filters={filters} breeds={breeds} customAgeLabel={formatAgeRange(minAge, maxAge)} disabled={initialTotal === null || applying} onChange={changeFilters} onClear={clearFilters} />
        <div className="cats-preferences">
          <button className="button-secondary" type="button" onClick={applyPreferences} disabled={applying || initialTotal === null} aria-busy={applying}>{applying ? 'Consultando tus gustos…' : 'Según mis gustos'}</button>
          {recommended && <p role="status">Estás explorando según tus gustos. <button type="button" onClick={clearFilters} disabled={applying}>Ver todos los gatitos</button></p>}
          {preferenceMessage && <p role="status">{preferenceMessage}</p>}
        </div>
        <FavoritesNotice />
        {loading
          ? <p className="cats-status" role="status">Cargando gatitos…</p>
          : error
            ? <div className="cats-status" role="alert"><p>{error}</p><button className="button-primary" type="button" onClick={() => setRetry((value) => value + 1)}>Reintentar</button></div>
            : <>
              <p className="cats-result-count" role="status">{cats.length} {cats.length === 1 ? 'gatito encontrado' : 'gatitos encontrados'}</p>
              {cats.length === 0
                ? <div className="cats-status"><h2>{recommended ? 'Por ahora no hay gatitos que coincidan con tus gustos' : initialTotal === 0 ? 'Pronto habrá nuevas miradas por conocer' : 'No encontramos gatitos con esos filtros'}</h2><p>{initialTotal === 0 && !recommended ? 'Volvé a visitarnos más adelante.' : 'Podés explorar el inventario completo y conocer otras miradas.'}</p>{queryString && <button className="button-secondary" type="button" onClick={clearFilters}>Ver todos los gatitos</button>}</div>
                : <div className="cats-grid cat-card-grid">{cats.map((cat) => <CatCard key={cat.id} cat={cat} selected={favorites.some((favorite) => favorite.cat.id === cat.id)} favoriteDisabled={status !== 'ready'} pending={pendingIds.has(cat.id)} error={errors[cat.id]} onToggleFavorite={toggleFavorite} returnTo={returnTo} />)}</div>}
            </>}
      </main>
      <Footer />
    </div>
  )
}

export default Cats
