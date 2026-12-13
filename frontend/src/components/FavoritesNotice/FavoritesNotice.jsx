import { useContext } from 'react'
import FavoritesContext from '../../context/FavoritesContext.js'
import './FavoritesNotice.css'

function FavoritesNotice() {
  const { status, error, refreshFavorites } = useContext(FavoritesContext)
  if (status === 'ready') return null
  return (
    <div className="favorites-notice" role={status === 'loading' ? 'status' : 'alert'}>
      {status === 'loading'
        ? <p>Cargando tus favoritos…</p>
        : <><p>No pudimos cargar tus favoritos. {error}</p><button type="button" className="button-secondary" onClick={refreshFavorites}>Reintentar favoritos</button></>}
    </div>
  )
}

export default FavoritesNotice
