import { useCallback, useContext, useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import AuthContext from './AuthContext.js'
import FavoritesContext from './FavoritesContext.js'
import { getFavorites, addFavorite, removeFavorite } from '../services/favoriteService.js'

function FavoritesProvider({ children }) {
  const { expireSession } = useContext(AuthContext)
  const { pathname } = useLocation()
  const [favorites, setFavorites] = useState([])
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState('')
  const [errors, setErrors] = useState({})
  const [pendingIds, setPendingIds] = useState(new Set())
  const [version, setVersion] = useState(0)
  const busy = useRef(new Set())
  const mounted = useRef(false)
  const request = useRef(null)

  const refreshFavorites = useCallback(async () => {
    if (busy.current.size) return
    request.current?.abort()
    const controller = new AbortController()
    request.current = controller
    setStatus('loading')
    setError('')
    try {
      const result = await getFavorites(controller.signal)
      if (!mounted.current || controller.signal.aborted) return
      setFavorites(result.favorites)
      setStatus('ready')
    } catch (failure) {
      if (!mounted.current || controller.signal.aborted) return
      if (failure.status === 401) expireSession()
      else { setError(failure.message); setStatus('error') }
    }
  }, [expireSession])

  useEffect(() => {
    mounted.current = true
    return () => { mounted.current = false; request.current?.abort() }
  }, [])

  useEffect(() => {
    const timer = setTimeout(refreshFavorites, 0)
    return () => { clearTimeout(timer); request.current?.abort() }
  }, [pathname, refreshFavorites])

  async function toggleFavorite(catId) {
    if (status !== 'ready' || busy.current.has(catId)) return
    busy.current.add(catId)
    setPendingIds(new Set(busy.current))
    setErrors((current) => ({ ...current, [catId]: '' }))
    const selected = favorites.some((favorite) => favorite.cat.id === catId)
    try {
      if (selected) {
        await removeFavorite(catId)
        if (!mounted.current) return
        setFavorites((current) => current.filter((favorite) => favorite.cat.id !== catId))
      } else {
        const { favorite } = await addFavorite(catId)
        if (!mounted.current) return
        setFavorites((current) => [favorite, ...current])
      }
      setVersion((current) => current + 1)
    } catch (failure) {
      if (!mounted.current) return
      if (failure.status === 401) expireSession()
      else {
        setErrors((current) => ({ ...current, [catId]: failure.message }))
        if (failure.status === 404 || failure.status === 409) {
          busy.current.delete(catId)
          refreshFavorites()
        }
      }
    } finally {
      busy.current.delete(catId)
      if (mounted.current) setPendingIds(new Set(busy.current))
    }
  }

  return (
    <FavoritesContext.Provider value={{ favorites, status, error, errors, pendingIds, version, refreshFavorites, toggleFavorite }}>
      {children}
    </FavoritesContext.Provider>
  )
}

export default FavoritesProvider
