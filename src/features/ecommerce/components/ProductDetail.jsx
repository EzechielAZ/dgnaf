import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'

// ─── SVG ICONS ────────────────────────────────────────────────────────────────
const IconImage = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2">
    <rect x="3" y="3" width="18" height="18" rx="2"/>
    <circle cx="8.5" cy="8.5" r="1.5"/>
    <polyline points="21 15 16 10 5 21"/>
  </svg>
)
const IconPlay = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
    <polygon points="5 3 19 12 5 21 5 3"/>
  </svg>
)
const IconPlayFill = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" stroke="none">
    <polygon points="5 3 19 12 5 21 5 3"/>
  </svg>
)
const IconCart = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/>
    <path d="M1 1h4l2.68 13.39a2 2 0 002 1.61h9.72a2 2 0 002-1.61L23 6H6"/>
  </svg>
)
const IconMinus = () => (
  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
    <line x1="5" y1="12" x2="19" y2="12"/>
  </svg>
)
const IconPlus = () => (
  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
    <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
  </svg>
)
const IconDot = () => (
  <svg width="6" height="6" viewBox="0 0 6 6" fill="currentColor"><circle cx="3" cy="3" r="3"/></svg>
)
const IconX = () => (
  <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
  </svg>
)
const IconWarn = () => (
  <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
    <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/>
    <line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
  </svg>
)
const IconZap = () => (
  <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor" stroke="none">
    <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
  </svg>
)
const IconStar = () => (
  <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" stroke="none">
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
  </svg>
)

// ─── PRODUCT DETAIL ───────────────────────────────────────────────────────────
export default function ProductDetail({ product, videos, onAddToCart }) {
  const [quantity,      setQuantity]      = useState(1)
  const [selectedVideo, setSelectedVideo] = useState(videos?.[0] || null)
  const [adding,        setAdding]        = useState(false)
  const [added,         setAdded]         = useState(false)
  const navigate = useNavigate()

  const inStock    = product.stock > 0
  const isLowStock = product.stock > 0 && product.stock <= 5

  const handleAddToCart = async () => {
    if (!inStock || adding) return
    setAdding(true)
    await onAddToCart(product, quantity)
    setAdding(false)
    setAdded(true)
    setTimeout(() => {
      setAdded(false)
      navigate('/boutique?added=true')
    }, 1200)
  }

  return (
    <>
      <style>{CSS}</style>
      <div className="pd-root">

        <div className="pd-grid">

          {/* ══ COLONNE GAUCHE ══════════════════════════════════ */}
          <div className="pd-left">

            {/* Image principale */}
            <div className="pd-image-wrap">
              {product.image_principale ? (
                <img
                  src={product.image_principale}
                  alt={product.nom}
                  className="pd-image"
                />
              ) : (
                <div className="pd-image-empty">
                  <div className="pd-image-empty-icon"><IconImage /></div>
                </div>
              )}

              {/* Glow ambiance */}
              <div className="pd-image-glow" />

              {/* Badge stock flottant */}
              <div className="pd-image-badges">
                <span className={`pd-stock-badge ${inStock ? (isLowStock ? 'low' : 'ok') : 'out'}`}>
                  {inStock
                    ? isLowStock ? <><IconWarn /> {product.stock} restants</> : <><IconDot /> En stock</>
                    : <><IconX /> Rupture</>
                  }
                </span>
                {product.marge && (
                  <span className="pd-marge-badge">
                    <IconZap /> +{product.marge?.toLocaleString()} FCFA
                  </span>
                )}
              </div>
            </div>

            {/* Vidéos */}
            {videos && videos.length > 0 && (
              <div className="pd-videos">
                <div className="pd-section-head">
                  <span className="pd-section-icon"><IconPlay /></span>
                  <span className="pd-section-label">Vidéos de présentation</span>
                  <span className="pd-section-count">{videos.length}</span>
                </div>
                <div className="pd-section-sep" />

                <div className="pd-video-list">
                  {videos.map((video) => {
                    const active = selectedVideo?.id === video.id
                    return (
                      <button
                        key={video.id}
                        className={`pd-video-item ${active ? 'pd-video-active' : ''}`}
                        onClick={() => setSelectedVideo(video)}
                      >
                        <div className={`pd-video-thumb ${active ? 'pd-video-thumb-active' : ''}`}>
                          <IconPlayFill />
                        </div>
                        <div className="pd-video-info">
                          <span className="pd-video-title">{video.titre}</span>
                          <span className="pd-video-sub">Cliquez pour visionner</span>
                        </div>
                        {active && <span className="pd-video-pip" />}
                      </button>
                    )
                  })}
                </div>

                {/* Lecteur */}
                {selectedVideo && (
                  <div className="pd-player">
                    <div className="pd-player-inner">
                      <div className="pd-player-icon"><IconPlayFill /></div>
                      <p className="pd-player-title">{selectedVideo.titre}</p>
                      <p className="pd-player-sub">Intégration lecteur à venir</p>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* ══ COLONNE DROITE ══════════════════════════════════ */}
          <div className="pd-right">

            {/* Catégorie */}
            {product.categorie && (
              <span className="pd-category">{product.categorie}</span>
            )}

            {/* Titre */}
            <h1 className="pd-title">{product.nom}</h1>

            {/* Prix + stock */}
            <div className="pd-price-row">
              <div className="pd-price">
                {product.prix_vente?.toLocaleString()}
                <span className="pd-currency">FCFA</span>
              </div>
              <span className={`pd-stock-inline ${inStock ? (isLowStock ? 'low' : 'ok') : 'out'}`}>
                {inStock
                  ? isLowStock ? <><IconWarn /> {product.stock} restants</> : <><IconDot /> En stock</>
                  : <><IconX /> Rupture</>
                }
              </span>
            </div>

            {/* Marge */}
            {product.marge && (
              <div className="pd-marge-row">
                <IconZap />
                <span>Commission revendeur : </span>
                <strong>+{product.marge?.toLocaleString()} FCFA</strong>
              </div>
            )}

            <div className="pd-divider" />

            {/* Description */}
            <div className="pd-desc-block">
              <div className="pd-section-head">
                <span className="pd-section-label">Description</span>
              </div>
              <p className="pd-desc">
                {product.description_detaillee || product.description_courte}
              </p>
            </div>

            <div className="pd-divider" />

            {/* Points */}
            <div className="pd-points-banner">
              <span className="pd-points-icon"><IconStar /></span>
              <div>
                <p className="pd-points-title">Gagnez des points</p>
                <p className="pd-points-sub">Regardez les vidéos de présentation de ce produit pour accumuler des points de fidélité.</p>
              </div>
            </div>

            {/* Quantité + CTA */}
            {inStock && (
              <>
                <div className="pd-divider" />
                <div className="pd-cta-block">

                  <div className="pd-qty-row">
                    <span className="pd-qty-label">Quantité</span>
                    <div className="pd-qty-ctrl">
                      <button
                        className="pd-qty-btn"
                        onClick={() => setQuantity(q => Math.max(1, q - 1))}
                        disabled={quantity <= 1}
                      >
                        <IconMinus />
                      </button>
                      <span className="pd-qty-val">{quantity}</span>
                      <button
                        className="pd-qty-btn"
                        onClick={() => setQuantity(q => Math.min(product.stock, q + 1))}
                        disabled={quantity >= product.stock}
                      >
                        <IconPlus />
                      </button>
                    </div>
                    <span className="pd-qty-max">max {product.stock}</span>
                  </div>

                  <button
                    className={`pd-cart-btn ${added ? 'pd-cart-added' : ''}`}
                    onClick={handleAddToCart}
                    disabled={adding || added}
                  >
                    {adding ? (
                      <span className="pd-spinner" />
                    ) : added ? (
                      <>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                          <path d="M20 6L9 17l-5-5"/>
                        </svg>
                        Ajouté au panier
                      </>
                    ) : (
                      <>
                        <IconCart />
                        Ajouter au panier
                        {quantity > 1 && <span className="pd-cart-qty">× {quantity}</span>}
                      </>
                    )}
                  </button>

                </div>
              </>
            )}

            {/* Rupture CTA */}
            {!inStock && (
              <div className="pd-rupture">
                <IconX />
                <span>Produit en rupture de stock</span>
              </div>
            )}

          </div>
        </div>
      </div>
    </>
  )
}

// ─── CSS ──────────────────────────────────────────────────────────────────────
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=Bricolage+Grotesque:opsz,wght@12..96,300;400;500;600;700;800&display=swap');

  @keyframes pd-fade-up  { from{opacity:0;transform:translateY(10px)} to{opacity:1;transform:translateY(0)} }
  @keyframes pd-fade-in  { from{opacity:0} to{opacity:1} }
  @keyframes pd-spin     { to{transform:rotate(360deg)} }
  @keyframes pd-check    { 0%{transform:scale(.6)} 70%{transform:scale(1.15)} 100%{transform:scale(1)} }

  /* ── Root ─────────────────────────────────────────────────── */
  .pd-root {
    font-family: 'Bricolage Grotesque', sans-serif;
    animation: pd-fade-up 0.4s ease both;
  }

  /* ── Grid 2 colonnes ──────────────────────────────────────── */
  .pd-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 40px;
    align-items: start;
  }

  /* ══ COLONNE GAUCHE ═════════════════════════════════════════ */

  /* Image */
  .pd-image-wrap {
    position: relative;
    aspect-ratio: 1;
    background: #100D1E;
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 16px;
    overflow: hidden;
    margin-bottom: 12px;
  }

  .pd-image {
    width: 100%; height: 100%;
    object-fit: cover;
    display: block;
    transition: transform 0.6s ease;
  }
  .pd-image-wrap:hover .pd-image { transform: scale(1.03); }

  .pd-image-empty {
    width: 100%; height: 100%;
    display: flex; align-items: center; justify-content: center;
  }
  .pd-image-empty-icon {
    width: 64px; height: 64px;
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(255,255,255,0.06);
    border-radius: 14px;
    display: flex; align-items: center; justify-content: center;
    color: rgba(255,255,255,0.1);
  }

  .pd-image-glow {
    position: absolute; inset: 0;
    background: radial-gradient(ellipse at 80% 10%, rgba(108,63,200,1), transparent 60%);
    opacity: 0.06; pointer-events: none;
  }

  /* Badges flottants */
  .pd-image-badges {
    position: absolute; top: 12px; left: 12px; right: 12px;
    display: flex; justify-content: space-between; align-items: flex-start;
    z-index: 2;
  }

  .pd-stock-badge, .pd-stock-inline {
    display: inline-flex; align-items: center; gap: 5px;
    font-size: 9px; font-weight: 700;
    font-family: 'Space Mono', monospace;
    letter-spacing: 0.05em;
    padding: 3px 9px; border-radius: 4px; line-height: 1;
  }
  .pd-stock-badge.ok, .pd-stock-inline.ok   { color:#4ADE80; background:rgba(74,222,128,0.08);  border:1px solid rgba(74,222,128,0.14); }
  .pd-stock-badge.low,.pd-stock-inline.low  { color:#F97316; background:rgba(249,115,22,0.08);  border:1px solid rgba(249,115,22,0.14); }
  .pd-stock-badge.out,.pd-stock-inline.out  { color:rgba(239,68,68,0.65); background:rgba(239,68,68,0.06); border:1px solid rgba(239,68,68,0.1); }

  .pd-marge-badge {
    display: inline-flex; align-items: center; gap: 4px;
    font-size: 9px; font-weight: 700;
    font-family: 'Space Mono', monospace;
    color: #F97316;
    background: rgba(249,115,22,0.08);
    border: 1px solid rgba(249,115,22,0.14);
    border-radius: 4px; padding: 3px 9px; line-height: 1;
  }

  /* Videos block */
  .pd-videos {
    background: #0C0918;
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 14px;
    padding: 16px;
    animation: pd-fade-up 0.4s ease both;
    animation-delay: 80ms;
  }

  /* Section head réutilisable */
  .pd-section-head {
    display: flex; align-items: center; gap: 8px;
    margin-bottom: 10px;
  }
  .pd-section-icon {
    display: flex; color: rgba(255,255,255,0.22);
  }
  .pd-section-label {
    font-size: 10.5px; font-weight: 700;
    font-family: 'Space Mono', monospace;
    text-transform: uppercase; letter-spacing: 0.08em;
    color: rgba(255,255,255,0.28);
    flex: 1;
  }
  .pd-section-count {
    font-size: 9px; font-weight: 700;
    font-family: 'Space Mono', monospace;
    color: #A78BFA;
    background: rgba(108,63,200,0.08);
    border: 1px solid rgba(108,63,200,0.16);
    border-radius: 4px; padding: 2px 7px;
    letter-spacing: 0.04em;
  }
  .pd-section-sep {
    height: 1px; background: rgba(255,255,255,0.04);
    margin-bottom: 10px;
  }

  /* Video list */
  .pd-video-list { display: flex; flex-direction: column; gap: 4px; }

  .pd-video-item {
    position: relative;
    display: flex; align-items: center; gap: 11px;
    padding: 10px 10px;
    border-radius: 9px;
    background: transparent; border: none;
    cursor: pointer; text-align: left;
    transition: background 0.15s;
    width: 100%;
  }
  .pd-video-item:hover { background: rgba(255,255,255,0.04); }
  .pd-video-active     { background: rgba(108,63,200,0.08) !important; }

  .pd-video-thumb {
    width: 36px; height: 36px; flex-shrink: 0;
    background: rgba(255,255,255,0.04);
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 8px;
    display: flex; align-items: center; justify-content: center;
    color: rgba(255,255,255,0.2);
    transition: background 0.15s, border-color 0.15s, color 0.15s;
  }
  .pd-video-thumb-active {
    background: rgba(108,63,200,0.15);
    border-color: rgba(108,63,200,0.3);
    color: #A78BFA;
  }

  .pd-video-info { flex: 1; min-width: 0; }
  .pd-video-title {
    display: block;
    font-size: 12px; font-weight: 600;
    color: rgba(255,255,255,0.6);
    white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    line-height: 1.3; margin-bottom: 2px;
    transition: color 0.15s;
  }
  .pd-video-active .pd-video-title { color: #fff; }
  .pd-video-sub {
    font-size: 10px;
    color: rgba(255,255,255,0.18);
    font-family: 'Space Mono', monospace;
    letter-spacing: 0.02em;
  }

  /* Pip actif */
  .pd-video-pip {
    position: absolute; left: 0; top: 50%;
    transform: translateY(-50%);
    width: 2px; height: 18px;
    background: linear-gradient(180deg, #6C3FC8, #2B6FE8);
    border-radius: 0 2px 2px 0;
  }

  /* Player */
  .pd-player {
    margin-top: 10px;
    background: #080610;
    border: 1px solid rgba(255,255,255,0.06);
    border-radius: 10px;
    overflow: hidden;
    animation: pd-fade-in 0.25s ease both;
  }
  .pd-player-inner {
    display: flex; flex-direction: column;
    align-items: center; justify-content: center;
    padding: 32px 20px; gap: 8px;
  }
  .pd-player-icon {
    width: 44px; height: 44px;
    background: rgba(108,63,200,0.1);
    border: 1px solid rgba(108,63,200,0.2);
    border-radius: 12px;
    display: flex; align-items: center; justify-content: center;
    color: #6C3FC8; margin-bottom: 4px;
  }
  .pd-player-title {
    font-size: 12.5px; font-weight: 600;
    color: rgba(255,255,255,0.5);
    text-align: center; line-height: 1.4;
  }
  .pd-player-sub {
    font-size: 10px;
    font-family: 'Space Mono', monospace;
    color: rgba(255,255,255,0.14);
    letter-spacing: 0.03em;
  }

  /* ══ COLONNE DROITE ═════════════════════════════════════════ */
  .pd-right {
    display: flex; flex-direction: column; gap: 0;
    animation: pd-fade-up 0.4s ease both;
    animation-delay: 40ms;
    padding-top: 4px;
  }

  .pd-category {
    font-size: 9.5px; font-weight: 700;
    font-family: 'Space Mono', monospace;
    letter-spacing: 0.09em; text-transform: uppercase;
    color: rgba(108,63,200,0.9);
    margin-bottom: 10px; display: block;
  }

  .pd-title {
    font-size: 28px; font-weight: 800;
    color: #fff; letter-spacing: -0.03em;
    line-height: 1.1; margin-bottom: 18px;
  }

  /* Prix row */
  .pd-price-row {
    display: flex; align-items: center;
    gap: 14px; margin-bottom: 10px;
    flex-wrap: wrap;
  }
  .pd-price {
    font-family: 'Space Mono', monospace;
    font-size: 28px; font-weight: 700;
    color: #fff; letter-spacing: -0.02em; line-height: 1;
  }
  .pd-currency {
    font-size: 12px; font-weight: 400;
    color: rgba(255,255,255,0.3);
    margin-left: 5px; letter-spacing: 0.04em;
    font-family: 'Bricolage Grotesque', sans-serif;
  }

  /* Marge */
  .pd-marge-row {
    display: inline-flex; align-items: center; gap: 6px;
    font-size: 11px; font-weight: 600;
    color: #F97316;
    background: rgba(249,115,22,0.07);
    border: 1px solid rgba(249,115,22,0.14);
    border-radius: 6px; padding: 6px 12px;
    margin-bottom: 18px;
    font-family: 'Space Mono', monospace;
    letter-spacing: 0.02em;
  }
  .pd-marge-row strong { font-weight: 800; }

  .pd-divider {
    height: 1px;
    background: rgba(255,255,255,0.05);
    margin: 18px 0;
  }

  /* Description */
  .pd-desc-block { }
  .pd-desc {
    font-size: 13px;
    color: rgba(255,255,255,0.38);
    line-height: 1.75;
    white-space: pre-line;
    font-weight: 400;
  }

  /* Points banner */
  .pd-points-banner {
    display: flex; align-items: flex-start; gap: 12px;
    background: rgba(251,191,36,0.04);
    border: 1px solid rgba(251,191,36,0.1);
    border-radius: 10px;
    padding: 13px 14px;
  }
  .pd-points-icon {
    width: 28px; height: 28px; flex-shrink: 0;
    background: rgba(251,191,36,0.08);
    border: 1px solid rgba(251,191,36,0.14);
    border-radius: 7px;
    display: flex; align-items: center; justify-content: center;
    color: #FBBF24;
  }
  .pd-points-title {
    font-size: 12px; font-weight: 700;
    color: rgba(251,191,36,0.8);
    margin-bottom: 3px; letter-spacing: 0.01em;
  }
  .pd-points-sub {
    font-size: 11px;
    color: rgba(251,191,36,0.38);
    line-height: 1.5;
  }

  /* Qty + CTA */
  .pd-cta-block { display: flex; flex-direction: column; gap: 12px; }

  .pd-qty-row {
    display: flex; align-items: center; gap: 12px;
  }
  .pd-qty-label {
    font-size: 11.5px; font-weight: 600;
    color: rgba(255,255,255,0.28);
    font-family: 'Space Mono', monospace;
    letter-spacing: 0.04em; text-transform: uppercase;
    flex-shrink: 0;
  }
  .pd-qty-ctrl {
    display: flex; align-items: center;
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(255,255,255,0.08);
    border-radius: 8px; overflow: hidden;
  }
  .pd-qty-btn {
    width: 32px; height: 32px;
    background: transparent; border: none;
    display: flex; align-items: center; justify-content: center;
    cursor: pointer; color: rgba(255,255,255,0.3);
    transition: background 0.15s, color 0.15s;
  }
  .pd-qty-btn:hover:not(:disabled) {
    background: rgba(255,255,255,0.07);
    color: rgba(255,255,255,0.7);
  }
  .pd-qty-btn:disabled { opacity: 0.25; cursor: not-allowed; }
  .pd-qty-val {
    min-width: 36px;
    font-size: 13px; font-weight: 700;
    font-family: 'Space Mono', monospace;
    color: #fff; text-align: center; line-height: 1;
    border-left: 1px solid rgba(255,255,255,0.06);
    border-right: 1px solid rgba(255,255,255,0.06);
    padding: 0 4px;
  }
  .pd-qty-max {
    font-size: 9.5px;
    font-family: 'Space Mono', monospace;
    color: rgba(255,255,255,0.15);
    letter-spacing: 0.04em;
  }

  /* Cart button */
  .pd-cart-btn {
    width: 100%; height: 48px;
    background: linear-gradient(135deg, #6C3FC8 0%, #2B6FE8 100%);
    border: none; border-radius: 12px;
    font-family: 'Bricolage Grotesque', sans-serif;
    font-size: 14px; font-weight: 700;
    color: #fff; letter-spacing: 0.01em;
    cursor: pointer;
    display: flex; align-items: center; justify-content: center; gap: 9px;
    box-shadow: 0 4px 20px rgba(108,63,200,0.3);
    transition: filter 0.15s, transform 0.15s, box-shadow 0.15s;
  }
  .pd-cart-btn:hover:not(:disabled) {
    filter: brightness(1.1);
    transform: translateY(-1px);
    box-shadow: 0 6px 28px rgba(108,63,200,0.42);
  }
  .pd-cart-btn:active:not(:disabled) {
    transform: scale(0.98);
    filter: brightness(0.97);
  }
  .pd-cart-btn:disabled { opacity: 0.7; cursor: default; }

  .pd-cart-added {
    background: rgba(74,222,128,0.08) !important;
    border: 1px solid rgba(74,222,128,0.18) !important;
    color: #4ADE80 !important;
    box-shadow: none !important;
  }

  .pd-cart-qty {
    font-size: 11px; font-weight: 700;
    font-family: 'Space Mono', monospace;
    background: rgba(255,255,255,0.15);
    border-radius: 4px; padding: 2px 6px;
    letter-spacing: 0.02em;
  }

  .pd-spinner {
    width: 14px; height: 14px;
    border: 2px solid rgba(255,255,255,0.2);
    border-top-color: #fff;
    border-radius: 50%;
    animation: pd-spin 0.7s linear infinite;
    display: inline-block;
  }

  /* Rupture */
  .pd-rupture {
    display: flex; align-items: center; gap: 8px;
    padding: 12px 14px;
    background: rgba(239,68,68,0.05);
    border: 1px solid rgba(239,68,68,0.1);
    border-radius: 9px;
    font-size: 12px; font-weight: 600;
    font-family: 'Space Mono', monospace;
    color: rgba(239,68,68,0.45);
    letter-spacing: 0.04em;
    margin-top: 18px;
  }

  /* ── Responsive ───────────────────────────────────────────── */
  @media (max-width: 900px) {
    .pd-grid { grid-template-columns: 1fr; gap: 24px; }
    .pd-title { font-size: 22px; }
    .pd-price { font-size: 22px; }
  }

  @media (max-width: 640px) {
    .pd-title       { font-size: 20px; }
    .pd-price       { font-size: 20px; }
    .pd-cart-btn    { height: 44px; font-size: 13px; }
    .pd-qty-row     { flex-wrap: wrap; }
  }
`