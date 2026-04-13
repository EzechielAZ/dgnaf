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
          <div className="pd-image-empty-icon" />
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
              style={{ position: 'relative' }}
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
                    style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                  />
                  <div style={{
                    position: 'absolute',
                    inset: 0,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    pointerEvents: 'none',
                  }}>
                    <div style={{
                      width: 28,
                      height: 28,
                      borderRadius: '50%',
                      background: '#000',
                      border: '2px solid #fff',
                      outline: '2px solid #000',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: '0 0 0 2px #000',
                    }}>
                      <svg
                        width="10"
                        height="12"
                        viewBox="0 0 10 12"
                        fill="white"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path d="M0 0L10 6L0 12V0Z" />
                      </svg>
                    </div>
                  </div>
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