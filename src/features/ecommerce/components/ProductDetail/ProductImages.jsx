// features/ecommerce/components/ProductDetail/ProductImages.js
import { useRef } from 'react'

export default function ProductImages({ mediaItems, selectedIndex, onSelect, product }) {
  const stripRef = useRef(null)

  const handleSelect = (idx) => {
    onSelect(idx)
    const strip = stripRef.current
    if (!strip) return
    const thumb = strip.children[idx]
    if (thumb) {
      thumb.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' })
    }
  }

  if (mediaItems.length === 0) {
    return (
      <div className="pd-images-container">
        <div className="pd-image-empty" style={{ aspectRatio: '1' }}>
          <div className="pd-image-empty-icon">
            {/* icône image vide */}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="pd-images-container">
      <div className="pd-strip-outer">
        <div className="pd-strip-track" ref={stripRef}>
          {mediaItems.map((media, idx) => (
            <button
              key={idx}
              className={`pd-strip-thumb ${selectedIndex === idx ? 'active' : ''}`}
              onClick={() => handleSelect(idx)}
              aria-label={media.type === 'video' ? 'Voir la vidéo' : `Voir l'image ${idx + 1}`}
            >
              {media.type === 'video' ? (
                <>
                  <img
                    src={
                      product.primaryImage?.image_url ||
                      product.images?.[0]?.image_url ||
                      product.image_principale
                    }
                    alt="Vidéo de présentation"
                  />
                  <div className="pd-video-play-overlay">▶</div>
                </>
              ) : (
                <img src={media.url} alt={media.alt} />
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}