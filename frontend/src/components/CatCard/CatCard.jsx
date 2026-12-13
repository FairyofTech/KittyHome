import { Link } from 'react-router-dom'
import CatImage from '../CatImage/CatImage.jsx'
import { formatAge } from '../../utils/catDisplay.js'
import './CatCard.css'

function CatCard({ cat, selected, favoriteDisabled, pending, error, onToggleFavorite, returnTo = '/cats', addedAt, showStatus = false }) {
  return (
    <article className="cat-card" aria-labelledby={`cat-name-${cat.id}`}>
      <div className="cat-card-image">
        <CatImage cat={cat} lazy />
        <button
          className="cat-card-heart"
          type="button"
          aria-label={`${selected ? 'Quitar a' : 'Agregar a'} ${cat.name} ${selected ? 'de' : 'a'} favoritos`}
          aria-pressed={selected}
          aria-busy={pending}
          aria-describedby={error ? `cat-error-${cat.id}` : undefined}
          disabled={favoriteDisabled || pending || (cat.status === 'ADOPTED' && !selected)}
          onClick={() => onToggleFavorite(cat.id)}
        >
          <svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 27 5 16C-2 7 10 1 16 9c6-8 18-2 11 7L16 27Z" /></svg>
        </button>
      </div>
      <div className="cat-card-content">
        <h2 id={`cat-name-${cat.id}`}>{cat.name}</h2>
        <p className="cat-card-traits">{formatAge(cat.age)}<span aria-hidden="true"> · </span>{cat.sex === 'MALE' ? 'Macho' : 'Hembra'}</p>
        <p className="cat-card-breed">{cat.breed}</p>
        {showStatus && <p className="cat-card-status">{cat.status === 'ADOPTED' ? 'Adoptado' : 'Disponible para adopción'}</p>}
        {addedAt && <p className="cat-card-date">Guardado el <time dateTime={addedAt}>{new Date(addedAt).toLocaleDateString('es', { day: 'numeric', month: 'long', year: 'numeric' })}</time></p>}
        {error && <p className="cat-card-error" id={`cat-error-${cat.id}`} role="alert">{error}</p>}
        <Link className="button-secondary cat-card-profile" to={`/cats/${cat.id}`} state={{ inventoryPath: returnTo }}>Ver perfil</Link>
      </div>
    </article>
  )
}

export default CatCard
