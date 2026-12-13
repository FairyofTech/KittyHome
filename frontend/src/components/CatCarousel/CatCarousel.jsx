import { useEffect, useState } from 'react'
import miloPhoto from '../../assets/kitten.jpg'
import lunaPhoto from '../../assets/luna.jpg'
import mielPhoto from '../../assets/miel.jpg'
import copitoPhoto from '../../assets/copito.jpg'
import './CatCarousel.css'

const photos = [
  { name: 'Milo', src: miloPhoto, alt: 'Gatito naranja de ojos grandes que mira a la cámara.', position: 'center 40%' },
  { name: 'Luna', src: lunaPhoto, alt: 'Gatita persa blanca de pelo esponjoso y mirada curiosa.', position: '60% center' },
  { name: 'Miel', src: mielPhoto, alt: 'Gatita naranja y blanca junto a una ventana luminosa.', position: 'center 28%' },
  { name: 'Copito', src: copitoPhoto, alt: 'Primer plano de un gato gris y blanco de mirada tranquila.', position: 'center' },
]

function getVisibleCount() {
  if (window.matchMedia('(min-width: 960px)').matches) return 3
  if (window.matchMedia('(min-width: 600px)').matches) return 2
  return 1
}

function CatCarousel() {
  const [visibleCount, setVisibleCount] = useState(getVisibleCount)
  const [startIndex, setStartIndex] = useState(0)
  const lastStart = photos.length - visibleCount
  const first = Math.min(startIndex, lastStart)
  const visiblePhotos = photos.slice(first, first + visibleCount)

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 960px)')
    const tablet = window.matchMedia('(min-width: 600px)')
    function updateVisibleCount() {
      setVisibleCount(getVisibleCount())
    }

    desktop.addEventListener('change', updateVisibleCount)
    tablet.addEventListener('change', updateVisibleCount)
    return () => {
      desktop.removeEventListener('change', updateVisibleCount)
      tablet.removeEventListener('change', updateVisibleCount)
    }
  }, [])

  function showPrevious() {
    setStartIndex(first === 0 ? lastStart : first - 1)
  }

  function showNext() {
    setStartIndex(first === lastStart ? 0 : first + 1)
  }

  return (
    <div className="cat-carousel" role="region" aria-roledescription="carrusel" aria-label="Fotografías ilustrativas de gatitos">
      <div id="cat-photos" className="cat-carousel-photos">
        {visiblePhotos.map((photo) => (
          <figure className="cat-carousel-photo" key={photo.name}>
            <img src={photo.src} alt={photo.alt} style={{ objectPosition: photo.position }} width="640" height="640" loading="lazy" />
            <figcaption>{photo.name}</figcaption>
          </figure>
        ))}
      </div>

      <div className="cat-carousel-controls">
        <button className="cat-carousel-arrow" type="button" onClick={showPrevious} aria-label="Fotografías anteriores" aria-controls="cat-photos">
          <span aria-hidden="true">←</span>
        </button>
        <div className="cat-carousel-indicators" role="group" aria-label="Elegir fotografías">
          {Array.from({ length: lastStart + 1 }, (_, index) => (
            <button
              className="cat-carousel-indicator"
              type="button"
              key={index}
              onClick={() => setStartIndex(index)}
              aria-label={visibleCount === 1
                ? `Mostrar foto ${index + 1} de ${photos.length}: ${photos[index].name}`
                : `Mostrar fotos ${index + 1} a ${index + visibleCount} de ${photos.length}`}
              aria-current={first === index ? 'true' : undefined}
              aria-controls="cat-photos"
            >
              <span />
            </button>
          ))}
        </div>
        <button className="cat-carousel-arrow" type="button" onClick={showNext} aria-label="Fotografías siguientes" aria-controls="cat-photos">
          <span aria-hidden="true">→</span>
        </button>
      </div>

      <p className="cat-carousel-status" aria-live="polite" aria-atomic="true">
        {visibleCount === 1 ? `Foto ${first + 1} de ${photos.length}` : `Fotos ${first + 1} a ${first + visibleCount} de ${photos.length}`}
        <span className="visually-hidden">: {visiblePhotos.map((photo) => photo.name).join(', ')}</span>
      </p>
    </div>
  )
}

export default CatCarousel
