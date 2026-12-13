import { useState } from 'react'
import './CatImage.css'

function CatImage({ cat, lazy = false }) {
  const [failedSource, setFailedSource] = useState(null)
  const failed = !cat.image_url || failedSource === cat.image_url
  return (
    <div className="cat-image">
      {failed
        ? <div className="cat-image-fallback" role="img" aria-label={`Fotografía de ${cat.name} no disponible`}><span aria-hidden="true">♡</span><p>Fotografía no disponible</p></div>
        : <img src={cat.image_url} alt={`Fotografía de ${cat.name}`} width="640" height="480" loading={lazy ? 'lazy' : 'eager'} onError={() => setFailedSource(cat.image_url)} />}
    </div>
  )
}

export default CatImage
