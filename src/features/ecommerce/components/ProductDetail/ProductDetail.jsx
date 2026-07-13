// features/ecommerce/components/ProductDetail/ProductDetail.jsx
import { CSS } from './ProductDetail.css.js'
import { useState, useEffect, useRef } from 'react'
import VideoSection from './VideoSection'
import ProductImages from './ProductImages'
import ProductInfo from './ProductInfo'
import AddToCart from './AddToCart'
import ProductFullDescription from './ProductFullDescription'
import CustomVideoPlayer from './CustomVideoPlayer'
import ReviewsSection from './ReviewsSection'

// ─── Icônes overlay ───────────────────────────────────────────────────────────

const IconVideo = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
    <rect x="1" y="3" width="10" height="10" stroke="currentColor" strokeWidth="1.2"/>
    <path d="M11 6.5L15 4.5V11.5L11 9.5V6.5Z" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="miter"/>
  </svg>
)
const IconImages = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
    <rect x="1" y="2" width="9" height="9" stroke="currentColor" strokeWidth="1.2"/>
    <rect x="6" y="7" width="9" height="7" stroke="currentColor" strokeWidth="1.2" fill="var(--pd-overlay-bg,#0a0a0a)"/>
    <circle cx="4" cy="5.5" r="1" fill="currentColor"/>
    <path d="M1 8.5L3.5 6L6 8.5" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="miter"/>
  </svg>
)
const IconChevronRight = () => (
  <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
    <path d="M4.5 2.5L8 6L4.5 9.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="square"/>
  </svg>
)
const IconChevronLeft = () => (
  <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
    <path d="M7.5 2.5L4 6L7.5 9.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="square"/>
  </svg>
)

const IconDescription = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
    <path d="M2.5 4H13.5M2.5 8H9.5M2.5 12H6.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="square"/>
    <rect x="10" y="10" width="4" height="4" stroke="currentColor" strokeWidth="1.2"/>
  </svg>
)

// ─── Styles ───────────────────────────────────────────────────────────────────

const EXTRA_CSS = `
  /* ── Boutons overlay nav (vidéo ↔ images) ── */
  .pd-overlay-btn {
    --pd-overlay-bg: #0a0a0a;
    position: absolute;
    top: 10px;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 0 10px;
    height: 28px;
    background: var(--pd-overlay-bg);
    color: #e8e8e8;
    border: 1px solid rgba(255,255,255,0.12);
    border-radius: 0;
    font-family: 'DM Mono', 'Courier New', monospace;
    font-size: 8.5px;
    font-weight: 500;
    letter-spacing: 0.11em;
    text-transform: uppercase;
    cursor: pointer;
    z-index: 20;
    transition: background 0.18s ease, color 0.18s ease, border-color 0.18s ease;
    backdrop-filter: blur(8px);
    -webkit-backdrop-filter: blur(8px);
    user-select: none;
  }
  .pd-overlay-btn:hover         { background: #fff; color: #0a0a0a; border-color: #fff; }
  .pd-overlay-btn:hover .pd-overlay-btn-icon { color: #0a0a0a; }
  .pd-overlay-btn:active        { transform: scale(0.98); }
  .pd-overlay-btn--images       { right: 12px; }
  .pd-overlay-btn--video        { left: 12px; }

  .pd-overlay-btn-icon {
    display: flex; align-items: center;
    color: #999;
    transition: color 0.18s ease;
    flex-shrink: 0;
  }
  .pd-overlay-btn-label { flex: 1; white-space: nowrap; }
  .pd-overlay-btn-arrow {
    display: flex; align-items: center;
    color: #555;
    transition: color 0.18s ease, transform 0.18s ease;
    flex-shrink: 0;
  }
  .pd-overlay-btn:hover .pd-overlay-btn-arrow         { color: #0a0a0a; transform: translateX(2px); }
  .pd-overlay-btn--video:hover .pd-overlay-btn-arrow  { transform: translateX(-2px); }
  .pd-overlay-btn-count {
    display: inline-flex; align-items: center; justify-content: center;
    width: 16px; height: 16px;
    border: 1px solid rgba(255,255,255,0.2);
    font-size: 8px; font-weight: 600; letter-spacing: 0;
    color: #aaa; flex-shrink: 0;
    transition: border-color 0.18s ease, color 0.18s ease;
  }
  .pd-overlay-btn:hover .pd-overlay-btn-count { border-color: rgba(10,10,10,0.3); color: #0a0a0a; }
  .pd-overlay-btn-divider {
    width: 1px; height: 16px;
    background: rgba(255,255,255,0.15);
    flex-shrink: 0;
    transition: background 0.18s ease;
  }
  .pd-overlay-btn:hover .pd-overlay-btn-divider { background: rgba(10,10,10,0.15); }

  /* ── Hero overlay texte ── */
  .pd-hero-video-overlay {
    pointer-events: none;
    transition: opacity 0.38s ease;
  }
  .pd-hero-video-overlay.pd-overlay-hidden {
    opacity: 0;
    pointer-events: none;
  }

  .pd-hero-video-content {
    transition:
      opacity  0.42s cubic-bezier(0.22,1,0.36,1),
      transform 0.48s cubic-bezier(0.22,1,0.36,1);
  }
  .pd-hero-video-content.pd-text-hidden {
    opacity: 0;
    transform: translateY(22px);
  }

  /* ── Bloc infos produit (prix, catégorie, poids, dimensions) ── */
  .pd-product-details {
    margin-bottom: 32px;
  }

  /* ── PRIX avec promo (agrandi et plus visible) ── */
  .pd-price-block {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  .pd-price-barred {
    font-size: 20px !important;           /* augmenté de 15px → 20px */
    font-weight: 300 !important;
    color: rgba(232, 214, 214, 0.87) !important;
    line-height: 1;
  }
  .pd-price-barred__num {
    text-decoration: line-through;
  }
  .pd-currency-barred {
    font-size: 14px;           /* augmenté de 10px → 14px */
    margin-left: 4px;
    color: rgba(127, 98, 98, 0.35);
  }

  .pd-price-value {
    font-family: 'Inter', system-ui, sans-serif;
    font-size: 32px;
    font-weight: 500;
    color: #fff;
    letter-spacing: -0.02em;
  }
  .pd-currency {
    font-size: 16px;
    margin-left: 4px;
    font-weight: 400;
    color: rgba(255,255,255,0.5);
  }

  .pd-price-row {
    margin-bottom: 16px;
  }
  .pd-category-row {
    margin-bottom: 20px;
  }
  .pd-category-badge {
    display: inline-block;
    font-family: 'DM Mono', monospace;
    font-size: 8px;
    letter-spacing: 0.2em;
    text-transform: uppercase;
    color: #999;
    background: rgba(255,255,255,0.04);
    padding: 4px 8px;
    border: 0.5px solid rgba(255,255,255,0.1);
  }
  .pd-meta-row {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin-top: 8px;
  }
  .pd-meta-line {
    display: flex;
    align-items: baseline;
    gap: 12px;
    font-family: 'DM Mono', monospace;
    font-size: 11px;
  }
  .pd-meta-line-label {
    color: #666;
    min-width: 70px;
  }
  .pd-meta-line-value {
    color: #e8e8e8;
    font-weight: 450;
  }

  /* ── Section description : titre avec lignes latérales ── */
  .pd-description-wrapper {
    margin: 40px 0 32px;
  }
  .pd-desc-header {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 12px;
    margin-bottom: 24px;
  }
  .pd-desc-line {
    flex: 1;
    height: 1px;
    background: rgba(255,255,255,0.12);
  }
  .pd-desc-title {
    display: flex;
    align-items: center;
    gap: 8px;
    font-family: 'DM Mono', monospace;
    font-size: 9px;
    letter-spacing: 0.2em;
    text-transform: uppercase;
    color: #999;
  }
  .pd-desc-icon {
    display: flex;
    align-items: center;
    color: #999;
  }
  .pd-description-content {
    line-height: 1.7;
    font-size: 15px;
    font-weight: 380;
    color: rgba(255,255,255,0.88);
    text-align: center;
    letter-spacing: 0.01em;
  }

  /* ── Tags simples (sans en-tête) ── */
  .pd-tags-simple {
    margin-top: 24px;
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .pd-tag-simple {
    background: rgba(255,255,255,0.04);
    padding: 4px 10px;
    font-size: 9px;
    letter-spacing: 0.05em;
    text-transform: uppercase;
    border: 0.5px solid rgba(255,255,255,0.1);
    font-family: 'DM Mono', monospace;
    color: #aaa;
  }

  /* ── Conteneur flex pour les boutons côte à côte (dans AddToCart) ── */
  .pd-actions-row {
    display: flex;
    gap: 12px;
    align-items: center;
    margin-top: 20px;
  }
  .pd-promote-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 48px;
    height: 48px;
    background: transparent;
    border: 1px solid rgba(255,255,255,0.15);
    color: #ccc;
    cursor: pointer;
    transition: all 0.2s ease;
    flex-shrink: 0;
  }
  .pd-promote-btn:hover {
    border-color: rgba(255,255,255,0.5);
    color: #fff;
    background: rgba(255,255,255,0.05);
  }
  .pd-promote-btn:active {
    transform: scale(0.97);
  }

  /* Mobile : masquer AddToCart dans la colonne de droite */
  @media (max-width: 640px) {
    .pd-right .add-to-cart-wrapper {
      display: none;
    }
  }
`

// ─── Composant principal ─────────────────────────────────────────────────────

export default function ProductDetail({
  product,
  videos,
  onAddToCart,
  hasPurchased,
  purchaseOrderId,
  // Props pour les avis
  reviews = [],
  reviewStats = { average: 0, total: 0, distribution: { 1:0,2:0,3:0,4:0,5:0 } },
  loadingReviews = false,
  reviewPagination = { page: 1, totalPages: 1, limit: 10, sort: 'newest', rating: null },
  userReviewVotes = {},
  onLoadReviews,
  onSubmitReview,
  onVoteReview,
  user
}) {
  const [selectedMediaIndex, setSelectedMediaIndex] = useState(0)
  const [heroTextHidden,     setHeroTextHidden]     = useState(false)

  const inStock    = product.stock > 0
  const isLowStock = product.stock > 0 && product.stock <= 5

  // Récupérer la vidéo de présentation du produit
  const mainVideo = videos?.find(v => v.type === 'presentation_produit' && v.statut === 'publie') || videos?.[0] || null
  const additionalVideos = videos?.filter(v => v.id !== mainVideo?.id) || []

  const images = (product.images?.length > 0)
    ? product.images.map(img => ({
        type: 'image',
        url:  img.image_url,
        alt:  img.alt_text || product.nom,
      }))
    : product.image_principale
      ? [{ type: 'image', url: product.image_principale, alt: product.nom }]
      : []

  const mediaItems = [
    ...(mainVideo ? [{ ...mainVideo, type: 'video' }] : []),
    ...images,
  ]

  const currentMedia  = mediaItems[selectedMediaIndex]
  const isVideoActive = currentMedia?.type === 'video'

  useEffect(() => {
    if (!isVideoActive) setHeroTextHidden(false)
  }, [isVideoActive])

  useEffect(() => {
    if (!isVideoActive) {
      const video = document.querySelector('.cvp-video')
      if (video) video.pause()
    }
  }, [isVideoActive])

  const handleSelectMedia = (index) => setSelectedMediaIndex(index)
  const goToImages = () => { if (mediaItems.length > 1) setSelectedMediaIndex(1) }
  const goToVideo  = () => { if (mainVideo) setSelectedMediaIndex(0) }

  const handleTouchStart = (e) => {
    e.currentTarget.dataset.startX = e.touches[0].clientX
  }
  const handleTouchEnd = (e) => {
    const startX = parseFloat(e.currentTarget.dataset.startX)
    const endX   = e.changedTouches[0].clientX
    const diff   = startX - endX
    if (Math.abs(diff) < 60) return
    if (diff > 0 && selectedMediaIndex < mediaItems.length - 1) setSelectedMediaIndex(i => i + 1)
    else if (diff < 0 && selectedMediaIndex > 0)                setSelectedMediaIndex(i => i - 1)
  }

  const poster = product.primaryImage?.image_url || product.image_principale || ''
  const formattedPrice = new Intl.NumberFormat('fr-FR').format(product.prix_vente)

  const handlePromote = () => {
    const url = window.location.href
    navigator.clipboard.writeText(url)
    alert(`🔗 Lien copié : ${url}`)
  }

  // ─── Logique d'affichage du prix avec promo ──────────────────────────────
  const hasPromo =
    product.real_price != null &&
    product.promo_price != null &&
    Number(product.real_price) > Number(product.promo_price)

  // Le prix affiché (courant) est toujours le prix de vente (prix_vente)
  const currentPrice = product.prix_vente
  const currentPriceFormatted = new Intl.NumberFormat('fr-FR').format(currentPrice)

  return (
    <>
      <style>{CSS}</style>
      <style>{EXTRA_CSS}</style>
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
                        <CustomVideoPlayer
                          src={media.url}
                          poster={poster}
                          autoPlay={idx === selectedMediaIndex}
                          loop
                          onUserInteract={() => setHeroTextHidden(true)}
                        />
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

            {isVideoActive && images.length > 0 && (
              <button onClick={goToImages} className="pd-overlay-btn pd-overlay-btn--images">
                <span className="pd-overlay-btn-icon"><IconImages /></span>
                <span className="pd-overlay-btn-divider"/>
                <span className="pd-overlay-btn-label">Images</span>
                <span className="pd-overlay-btn-count">{images.length}</span>
                <span className="pd-overlay-btn-arrow"><IconChevronRight /></span>
              </button>
            )}

            {!isVideoActive && mainVideo && (
              <button onClick={goToVideo} className="pd-overlay-btn pd-overlay-btn--video">
                <span className="pd-overlay-btn-arrow"><IconChevronLeft /></span>
                <span className="pd-overlay-btn-icon"><IconVideo /></span>
                <span className="pd-overlay-btn-divider"/>
                <span className="pd-overlay-btn-label">Vidéo</span>
              </button>
            )}

            <div className={`pd-hero-video-overlay${heroTextHidden ? ' pd-overlay-hidden' : ''}`}>
              <div className={`pd-hero-video-content${heroTextHidden ? ' pd-text-hidden' : ''}`}>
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

        <div className="pd-container">
          <div className="pd-grid">
            <div className="pd-left">
              <ProductImages
                mediaItems={mediaItems}
                selectedIndex={selectedMediaIndex}
                onSelect={handleSelectMedia}
                product={product}
              />

              {/* Détails produit structurés */}
              <div className="pd-product-details">
                <div className="pd-price-row">
                  <div className="pd-price-block">
                    {hasPromo && (
                      <div className="pd-price-barred">
                        <span className="pd-price-barred__num">
                          {Number(product.real_price).toLocaleString()}
                        </span>
                        <span className="pd-currency-barred">FCFA</span>
                      </div>
                    )}
                    <div className="pd-price-value">
                      {currentPriceFormatted}
                      <span className="pd-currency">FCFA</span>
                    </div>
                  </div>
                </div>
                {product.category && (
                  <div className="pd-category-row">
                    <div className="pd-category-badge">{product.category.nom}</div>
                  </div>
                )}
                <div className="pd-meta-row">
                  {product.poids > 0 && (
                    <div className="pd-meta-line">
                      <span className="pd-meta-line-label">POIDS</span>
                      <span className="pd-meta-line-value">{product.poids} kg</span>
                    </div>
                  )}
                  {(product.longueur || product.largeur || product.hauteur) && (
                    <div className="pd-meta-line">
                      <span className="pd-meta-line-label">DIMENSIONS</span>
                      <span className="pd-meta-line-value">
                        {product.longueur || '?'} × {product.largeur || '?'} × {product.hauteur || '?'} cm
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Description : titre avec lignes latérales et icône */}
              <div className="pd-description-wrapper">
                <div className="pd-desc-header">
                  <div className="pd-desc-line" />
                  <div className="pd-desc-title">
                    <span className="pd-desc-icon"><IconDescription /></span>
                    <span>DESCRIPTION</span>
                  </div>
                  <div className="pd-desc-line" />
                </div>
                <div className="pd-description-content">
                  <ProductFullDescription description={product.full_description} />
                </div>
              </div>

              {additionalVideos.length > 0 && (
                <VideoSection videos={additionalVideos} />
              )}

              {/* SECTION AVIS CLIENTS */}
              <ReviewsSection
                productId={product.id}
                reviews={reviews}
                hasPurchased={hasPurchased}
                reviewStats={reviewStats}
                loading={loadingReviews}
                pagination={reviewPagination}
                userVotes={userReviewVotes}
                onLoadReviews={onLoadReviews}
                onSubmitReview={onSubmitReview}
                onVoteReview={onVoteReview}
                user={user}
              />
            </div>

            <div className="pd-right">
              <ProductInfo 
                product={product} 
                inStock={inStock} 
                isLowStock={isLowStock}
                videoId={mainVideo?.id}
                hasPurchased={hasPurchased}
              />

              {/* Tags simplifiés (sans titre ni TVA) */}
              {product.tags?.length > 0 && (
                <div className="pd-tags-simple">
                  {product.tags.map((tag, i) => (
                    <span key={i} className="pd-tag-simple">{tag}</span>
                  ))}
                </div>
              )}

              {/* AddToCart – masqué sur mobile via CSS */}
              <div className="add-to-cart-wrapper">
                <AddToCart 
                  product={product} 
                  onAddToCart={onAddToCart} 
                  onPromote={handlePromote}
                  hasPurchased={hasPurchased}
                  purchaseOrderId={purchaseOrderId}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}