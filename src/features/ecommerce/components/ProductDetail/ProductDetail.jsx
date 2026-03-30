// features/ecommerce/components/ProductDetail/ProductDetail.jsx
import { CSS } from './ProductDetail.css.js'   // ← Import corrigé (extension .js explicite)
import { useState, useRef, useEffect } from 'react'
import VideoSection from './VideoSection'
import ProductImages from './ProductImages'
import ProductInfo from './ProductInfo'
import AddToCart from './AddToCart'
import ProductFullDescription from './ProductFullDescription'

export default function ProductDetail({ product, videos, onAddToCart }) {
  const [selectedMediaIndex, setSelectedMediaIndex] = useState(0)
  const videoRef = useRef(null)

  const inStock = product.stock > 0
  const isLowStock = product.stock > 0 && product.stock <= 5

  const mainVideo = videos?.[0] || null
  const additionalVideos = videos?.slice(1) || []

  // Médias (VIDÉO EN PREMIER)
  const images = (product.images?.length > 0)
    ? product.images.map(img => ({
        type: 'image',
        url: img.image_url,
        alt: img.alt_text || product.nom
      }))
    : product.image_principale
      ? [{ type: 'image', url: product.image_principale, alt: product.nom }]
      : []

  const mediaItems = [
    ...(mainVideo ? [{ type: 'video', ...mainVideo }] : []),
    ...images
  ]

  const currentMedia = mediaItems[selectedMediaIndex]
  const isVideoActive = currentMedia?.type === 'video'

  // Gestion intelligente de la vidéo
  useEffect(() => {
    if (videoRef.current) {
      if (isVideoActive) {
        videoRef.current.currentTime = 0
        videoRef.current.play().catch(() => {})
      } else {
        videoRef.current.pause()
      }
    }
  }, [isVideoActive])

  const handleSelectMedia = (index) => {
    setSelectedMediaIndex(index)
  }

  const goToImages = () => {
    if (mediaItems.length > 1) setSelectedMediaIndex(1)
  }

  const goToVideo = () => {
    if (mainVideo) setSelectedMediaIndex(0)
  }

  // Swipe (mobile + desktop)
  const handleTouchStart = (e) => {
    e.currentTarget.dataset.startX = e.touches[0].clientX
  }
  const handleTouchEnd = (e) => {
    const startX = parseFloat(e.currentTarget.dataset.startX)
    const endX = e.changedTouches[0].clientX
    const diff = startX - endX
    if (Math.abs(diff) < 60) return
    if (diff > 60 && selectedMediaIndex < mediaItems.length - 1) {
      setSelectedMediaIndex(i => i + 1)
    } else if (diff < -60 && selectedMediaIndex > 0) {
      setSelectedMediaIndex(i => i - 1)
    }
  }

  return (
    <>
      <style>{CSS}</style>
      <div className="pd-root">

        {mediaItems.length > 0 && (
          <div className="pd-hero-video">
            <div
              className="pd-hero-track-container"
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
            >
              <div
                className="pd-hero-track"
                style={{ transform: `translateX(-${selectedMediaIndex * 100}%)` }}
              >
                {mediaItems.map((media, idx) => (
                  <div key={idx} className="pd-hero-slide">
                    {media.type === 'video' ? (
                      <div className="pd-hero-video-player">
                        <video
                          ref={videoRef}
                          controls
                          autoPlay
                          muted
                          loop
                          playsInline
                          poster={product.primaryImage?.image_url || product.image_principale || ''}
                          className="pd-hero-video-element"
                        >
                          <source src={media.url} type="video/mp4" />
                        </video>
                      </div>
                    ) : (
                      <img
                        src={media.url}
                        alt={media.alt}
                        className="pd-hero-image-element"
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Boutons overlay */}
            {isVideoActive && mediaItems.length > 1 && (
              <button
                onClick={goToImages}
                className="pd-hero-action-btn pd-hero-btn-images"
              >
                Voir {images.length} images <span className="pd-chevron">→</span>
              </button>
            )}

            {!isVideoActive && mainVideo && (
              <button
                onClick={goToVideo}
                className="pd-hero-action-btn pd-hero-btn-video"
              >
                ← Voir la vidéo
              </button>
            )}

            {/* Overlay texte avec animation pro */}
            <div className="pd-hero-video-overlay">
              <div
                key={selectedMediaIndex}
                className="pd-hero-video-content"
              >
                {isVideoActive ? (
                  <>
                    <span className="pd-hero-badge">VIDÉO DE PRÉSENTATION</span>
                    <h1 className="pd-hero-title">{mainVideo.titre}</h1>
                    {mainVideo.description && (
                      <p className="pd-hero-desc">{mainVideo.description}</p>
                    )}
                  </>
                ) : (
                  <>
                    <span className="pd-hero-badge">PRODUIT</span>
                    <h1 className="pd-hero-title">{product.nom}</h1>
                    {product.description_courte && (
                      <p className="pd-hero-desc">{product.description_courte}</p>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        )}

        {/* CONTENU PRODUIT */}
        <div className="pd-container">
          <div className="pd-grid">
            <div className="pd-left">
              <ProductImages
                mediaItems={mediaItems}
                selectedIndex={selectedMediaIndex}
                onSelect={handleSelectMedia}
                product={product}
              />

              <ProductFullDescription description={product.full_description} />

              {additionalVideos.length > 0 && (
                <VideoSection videos={additionalVideos} />
              )}
            </div>

            <div className="pd-right">
              <ProductInfo product={product} inStock={inStock} isLowStock={isLowStock} />
              <AddToCart product={product} onAddToCart={onAddToCart} />
            </div>
          </div>
        </div>
      </div>
    </>
  )
}