import { useState } from 'react'
import { Link } from 'react-router-dom'

// ─── SVG ICONS ────────────────────────────────────────────────────────────────
const IconImage = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2">
    <rect x="3" y="3" width="18" height="18" rx="2"/>
    <circle cx="8.5" cy="8.5" r="1.5"/>
    <polyline points="21 15 16 10 5 21"/>
  </svg>
)
const IconEye = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
    <circle cx="12" cy="12" r="3"/>
  </svg>
)
const IconExternalLink = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6M15 3h6v6M10 14L21 3"/>
  </svg>
)
const IconCart = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/>
    <path d="M1 1h4l2.68 13.39a2 2 0 002 1.61h9.72a2 2 0 002-1.61L23 6H6"/>
  </svg>
)
const IconCheck = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
    <path d="M20 6L9 17l-5-5"/>
  </svg>
)
const IconWarn = () => (
  <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
    <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/>
    <line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
  </svg>
)
const IconDot = () => (
  <svg width="6" height="6" viewBox="0 0 6 6" fill="currentColor">
    <circle cx="3" cy="3" r="3"/>
  </svg>
)
const IconX = () => (
  <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
  </svg>
)
const IconZap = () => (
  <svg width="9" height="9" viewBox="0 0 24 24" fill="currentColor">
    <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
  </svg>
)

// ─── PRODUCT CARD ─────────────────────────────────────────────────────────────
export default function ProductCard({ product, onAddToCart, index = 0 }) {
  const [hovered, setHovered] = useState(false)
  const [adding,  setAdding]  = useState(false)
  const [added,   setAdded]   = useState(false)
  const [error,   setError]   = useState(null)

  const inStock    = product.stock > 0
  const isLowStock = product.stock > 0 && product.stock <= 5

  const handleAddToCart = async () => {
    if (!inStock || adding) return
    
    setAdding(true)
    setError(null)
    
    try {
      await onAddToCart(product)
      setAdded(true)
      setTimeout(() => setAdded(false), 2000)
    } catch (err) {
      setError(err.message || 'Erreur lors de l\'ajout au panier')
      setTimeout(() => setError(null), 3000)
    } finally {
      setAdding(false)
    }
  }

  return (
    <>
      <style>{CSS}</style>
      <div
        className={`pc-wrap ${hovered ? 'pc-hover' : 'pc-rest'}`}
        style={{ animationDelay: `${index * 50}ms` }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        <div className="pc-inner">

          {/* ── Thumbnail ─────────────────────────────────────── */}
          <div className="pc-thumb">
            {product.image_principale ? (
              <img
                src={product.image_principale}
                alt={product.nom}
                className={`pc-img ${hovered ? 'pc-img-zoom' : ''}`}
              />
            ) : (
              <div className="pc-thumb-empty">
                <div className="pc-thumb-icon"><IconImage /></div>
              </div>
            )}

            {/* Glow ambiance */}
            <div className="pc-thumb-glow" />

            {/* Badges */}
            <div className="pc-badges">
              <span className={`pc-badge-stock ${inStock ? (isLowStock ? 'low' : 'ok') : 'out'}`}>
                {inStock ? (
                  isLowStock ? <><IconWarn /> {product.stock} restants</> : <><IconDot /> En stock</>
                ) : (
                  <><IconX /> Rupture</>
                )}
              </span>

              {product.marge > 0 && (
                <span className="pc-badge-marge">
                  <IconZap />
                  +{product.marge?.toLocaleString()} FCFA
                </span>
              )}
            </div>

            {/* Quick view overlay — desktop only */}
            <div className={`pc-overlay ${hovered ? 'pc-overlay-show' : ''}`}>
              <Link to={`/produit/${product.id}`} className="pc-quickview">
                <IconEye />
                Voir le produit
              </Link>
            </div>
          </div>

          {/* ── Body ──────────────────────────────────────────── */}
          <div className="pc-body">

            {product.categorie && (
              <span className="pc-category">{product.categorie}</span>
            )}

            <h3 className="pc-name">{product.nom}</h3>

            {product.description_courte && (
              <p className="pc-desc">{product.description_courte}</p>
            )}

            {/* Divider */}
            <div className="pc-divider" />

            {/* Price */}
            <div className="pc-price-row">
              <div className="pc-price">
                {product.prix_vente?.toLocaleString()}
                <span className="pc-currency">FCFA</span>
              </div>
              {product.marge > 0 && (
                <div className="pc-marge-inline">
                  <IconZap />
                  +{product.marge?.toLocaleString()}
                </div>
              )}
            </div>

            {/* Error message */}
            {error && (
              <div className="pc-error">
                <IconWarn /> {error}
              </div>
            )}

            {/* CTA */}
            <div className="pc-cta">
              <Link to={`/produit/${product.id}`} className="pc-btn-detail" title="Voir les détails">
                <IconExternalLink />
              </Link>

              <button
                className={`pc-btn-cart ${added ? 'st-added' : inStock ? 'st-ok' : 'st-out'}`}
                onClick={handleAddToCart}
                disabled={!inStock || adding}
                title={!inStock ? 'Produit en rupture' : 'Ajouter au panier'}
              >
                {adding ? (
                  <span className="pc-spinner" />
                ) : added ? (
                  <><span className="pc-check-pop"><IconCheck /></span> Ajouté</>
                ) : inStock ? (
                  <><IconCart /> Ajouter</>
                ) : (
                  <><IconX /> Rupture</>
                )}
              </button>
            </div>

          </div>
        </div>
      </div>
    </>
  )
}

// ─── CSS ──────────────────────────────────────────────────────────────────────
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=Bricolage+Grotesque:opsz,wght@12..96,300;400;500;600;700;800&display=swap');

  @property --pc-angle { syntax:'<angle>'; initial-value:0deg; inherits:false; }

  @keyframes pc-border-spin { to { --pc-angle: 360deg; } }
  @keyframes pc-fade-up { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
  @keyframes pc-spin    { to { transform: rotate(360deg); } }
  @keyframes pc-check   { 0%{transform:scale(.5)} 70%{transform:scale(1.2)} 100%{transform:scale(1)} }
  @keyframes pc-overlay { from{opacity:0} to{opacity:1} }
  @keyframes pc-error-shake {
    0%, 100% { transform: translateX(0); }
    25% { transform: translateX(-3px); }
    75% { transform: translateX(3px); }
  }

  /* ── Wrap ─────────────────────────────────────────────────── */
  .pc-wrap {
    position: relative;
    border-radius: 14px;
    animation: pc-fade-up 0.4s ease both;
    cursor: pointer;
  }

  .pc-rest {
    border: 1px solid rgba(255,255,255,0.07);
    transition: border-color 0.2s;
  }
  .pc-rest:hover { border-color: rgba(255,255,255,0.1); }

  .pc-hover {
    padding: 1px;
    border: none;
    background: conic-gradient(from var(--pc-angle), #6C3FC8 0%, #2B6FE8 28%, #6C3FC8 55%, transparent 68%);
    animation: pc-fade-up 0.4s ease both, pc-border-spin 3s linear infinite;
  }

  .pc-hover::before {
    content: '';
    position: absolute; inset: -1px;
    border-radius: inherit;
    background: conic-gradient(from var(--pc-angle), #6C3FC8, #2B6FE8, transparent);
    filter: blur(12px);
    opacity: 0.09;
    z-index: -1;
    animation: pc-border-spin 3s linear infinite;
  }

  .pc-inner {
    background: #0C0918;
    border-radius: 13px;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    height: 100%;
    font-family: 'Bricolage Grotesque', sans-serif;
    position: relative;
    z-index: 0;
  }

  /* ── Thumb ────────────────────────────────────────────────── */
  .pc-thumb {
    position: relative;
    aspect-ratio: 1;
    background: #100D1E;
    overflow: hidden;
    flex-shrink: 0;
  }

  .pc-img {
    width: 100%; height: 100%;
    object-fit: cover;
    transition: transform 0.5s ease;
    display: block;
  }
  .pc-img-zoom { transform: scale(1.05); }

  .pc-thumb-empty {
    width: 100%; height: 100%;
    display: flex; align-items: center; justify-content: center;
  }
  .pc-thumb-icon {
    width: 52px; height: 52px;
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(255,255,255,0.06);
    border-radius: 12px;
    display: flex; align-items: center; justify-content: center;
    color: rgba(255,255,255,0.1);
  }

  .pc-thumb-glow {
    position: absolute; inset: 0;
    background: radial-gradient(ellipse at 80% 10%, rgba(108,63,200,1), transparent 65%);
    opacity: 0.05;
    pointer-events: none;
  }

  /* ── Badges ───────────────────────────────────────────────── */
  .pc-badges {
    position: absolute; top: 10px; left: 10px; right: 10px;
    display: flex; justify-content: space-between; align-items: flex-start;
    gap: 6px;
    z-index: 2;
  }

  .pc-badge-stock {
    display: inline-flex; align-items: center; gap: 5px;
    font-size: 9px; font-weight: 700;
    font-family: 'Space Mono', monospace;
    letter-spacing: 0.05em;
    padding: 3px 8px; border-radius: 4px;
    line-height: 1;
  }
  .pc-badge-stock.ok  { color:#4ADE80; background:rgba(74,222,128,0.08);  border:1px solid rgba(74,222,128,0.14); }
  .pc-badge-stock.low { color:#F97316; background:rgba(249,115,22,0.08);  border:1px solid rgba(249,115,22,0.14); }
  .pc-badge-stock.out { color:rgba(239,68,68,0.65); background:rgba(239,68,68,0.06); border:1px solid rgba(239,68,68,0.1); }

  .pc-badge-marge {
    display: inline-flex; align-items: center; gap: 4px;
    font-size: 9px; font-weight: 700;
    font-family: 'Space Mono', monospace;
    letter-spacing: 0.03em;
    color: #F97316;
    background: rgba(249,115,22,0.08);
    border: 1px solid rgba(249,115,22,0.14);
    border-radius: 4px; padding: 3px 8px;
    line-height: 1; flex-shrink: 0;
  }

  /* ── Quick view overlay ───────────────────────────────────── */
  .pc-overlay {
    position: absolute; inset: 0;
    background: rgba(8,6,16,0.55);
    display: flex; align-items: center; justify-content: center;
    opacity: 0; transition: opacity 0.22s ease;
    backdrop-filter: blur(5px);
    z-index: 3;
  }
  .pc-overlay-show { opacity: 1; }

  .pc-quickview {
    display: inline-flex; align-items: center; gap: 7px;
    background: rgba(255,255,255,0.07);
    border: 1px solid rgba(255,255,255,0.13);
    border-radius: 8px;
    padding: 9px 18px;
    color: #fff; font-size: 11.5px; font-weight: 600;
    text-decoration: none; letter-spacing: 0.02em;
    transition: background 0.15s, border-color 0.15s, transform 0.15s;
    font-family: 'Bricolage Grotesque', sans-serif;
  }
  .pc-quickview:hover {
    background: rgba(108,63,200,0.22);
    border-color: rgba(108,63,200,0.38);
    transform: translateY(-1px);
  }

  /* ── Body ─────────────────────────────────────────────────── */
  .pc-body {
    padding: 15px 15px 16px;
    display: flex; flex-direction: column; gap: 6px;
    flex: 1;
  }

  .pc-category {
    font-size: 9.5px; font-weight: 700;
    font-family: 'Space Mono', monospace;
    letter-spacing: 0.08em; text-transform: uppercase;
    color: rgba(108,63,200,0.9);
  }

  .pc-name {
    font-size: 13.5px; font-weight: 700;
    color: #fff; letter-spacing: -0.015em; line-height: 1.3;
    display: -webkit-box; -webkit-line-clamp: 2;
    -webkit-box-orient: vertical; overflow: hidden;
  }

  .pc-desc {
    font-size: 11px;
    color: rgba(255,255,255,0.18);
    line-height: 1.5;
    display: -webkit-box; -webkit-line-clamp: 2;
    -webkit-box-orient: vertical; overflow: hidden;
    font-weight: 400;
  }

  .pc-divider {
    height: 1px;
    background: rgba(255,255,255,0.05);
    margin: 3px 0;
  }

  /* ── Price ────────────────────────────────────────────────── */
  .pc-price-row {
    display: flex; align-items: center;
    justify-content: space-between; gap: 8px;
  }

  .pc-price {
    font-family: 'Space Mono', monospace;
    font-size: 15px; font-weight: 700;
    color: #fff; line-height: 1;
    letter-spacing: -0.01em;
  }

  .pc-currency {
    font-size: 9px; font-weight: 400;
    color: rgba(255,255,255,0.25);
    margin-left: 4px; letter-spacing: 0.04em;
    font-family: 'Bricolage Grotesque', sans-serif;
  }

  .pc-marge-inline {
    display: inline-flex; align-items: center; gap: 4px;
    font-size: 9.5px; font-weight: 700;
    font-family: 'Space Mono', monospace;
    color: #F97316;
    background: rgba(249,115,22,0.07);
    border: 1px solid rgba(249,115,22,0.13);
    border-radius: 4px; padding: 3px 7px;
    letter-spacing: 0.02em; line-height: 1;
    flex-shrink: 0;
  }

  /* ── Error message ────────────────────────────────────────── */
  .pc-error {
    display: flex; align-items: center; gap: 5px;
    font-size: 10px;
    font-family: 'Space Mono', monospace;
    color: rgba(239,68,68,0.8);
    background: rgba(239,68,68,0.08);
    border: 1px solid rgba(239,68,68,0.15);
    border-radius: 4px;
    padding: 5px 8px;
    margin: 2px 0;
    animation: pc-error-shake 0.3s ease;
  }

  /* ── CTA ──────────────────────────────────────────────────── */
  .pc-cta {
    display: flex; gap: 7px;
    margin-top: auto; padding-top: 6px;
  }

  .pc-btn-detail {
    width: 34px; height: 34px; flex-shrink: 0;
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 8px;
    display: flex; align-items: center; justify-content: center;
    color: rgba(255,255,255,0.25);
    text-decoration: none;
    transition: background 0.15s, color 0.15s, border-color 0.15s;
  }
  .pc-btn-detail:hover {
    background: rgba(255,255,255,0.07);
    color: rgba(255,255,255,0.7);
    border-color: rgba(255,255,255,0.12);
  }

  .pc-btn-cart {
    flex: 1; height: 34px;
    border-radius: 8px;
    font-family: 'Bricolage Grotesque', sans-serif;
    font-size: 12px; font-weight: 700;
    letter-spacing: 0.01em;
    cursor: pointer;
    border: none;
    display: flex; align-items: center; justify-content: center; gap: 6px;
    transition: filter 0.15s, background 0.2s, color 0.2s, border-color 0.2s;
    white-space: nowrap;
  }

  .pc-btn-cart.st-ok {
    background: linear-gradient(135deg, #6C3FC8 0%, #2B6FE8 100%);
    color: #fff;
    box-shadow: 0 2px 12px rgba(108,63,200,0.25);
  }
  .pc-btn-cart.st-ok:hover:not(:disabled) { filter: brightness(1.1); }
  .pc-btn-cart.st-ok:active:not(:disabled) { filter: brightness(0.95); transform: scale(0.98); }

  .pc-btn-cart.st-added {
    background: rgba(74,222,128,0.07);
    border: 1px solid rgba(74,222,128,0.16);
    color: #4ADE80;
    cursor: default;
  }

  .pc-btn-cart.st-out {
    background: rgba(255,255,255,0.02);
    border: 1px solid rgba(255,255,255,0.05);
    color: rgba(255,255,255,0.15);
    cursor: not-allowed;
  }

  /* Spinner */
  .pc-spinner {
    width: 12px; height: 12px;
    border: 1.5px solid rgba(255,255,255,0.2);
    border-top-color: #fff;
    border-radius: 50%;
    animation: pc-spin 0.7s linear infinite;
    display: inline-block;
  }

  /* Check pop */
  .pc-check-pop {
    display: inline-flex;
    animation: pc-check 0.3s ease both;
  }

  /* Disabled state */
  .pc-btn-cart:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  /* ══════════════════════════════════════════════════════════
     MOBILE : Layout horizontal style Alibaba (≤ 640px)
  ══════════════════════════════════════════════════════════ */
  @media (max-width: 640px) {

    .pc-wrap {
      border-radius: 10px;
      animation-delay: 0ms !important;
    }

    /* Carte horizontale */
    .pc-inner {
      flex-direction: row;
      align-items: stretch;
      min-height: 112px;
    }

    /* ── Miniature carrée fixe à gauche ── */
    .pc-thumb {
      width: 112px;
      min-width: 112px;
      aspect-ratio: unset;
      height: auto;
      align-self: stretch;
      border-radius: 0;
      flex-shrink: 0;
      /* Séparateur subtil */
      border-right: 1px solid rgba(255,255,255,0.05);
    }

    /* Zoom plus discret sur mobile */
    .pc-img-zoom { transform: scale(1.04); }

    /* ── Badges repositionnés pour la miniature ── */
    .pc-badges {
      top: 6px;
      left: 6px;
      right: 6px;
      flex-direction: column;
      align-items: flex-start;
      gap: 3px;
    }

    .pc-badge-stock {
      font-size: 7.5px;
      padding: 2px 5px;
      gap: 3px;
    }

    /* Badge marge masqué sur thumb → réaffiché dans pc-marge-inline dans le body */
    .pc-badge-marge { display: none; }

    /* Quick-view désactivé sur mobile (tap = navigation) */
    .pc-overlay { display: none !important; }

    /* ── Body : colonne droite dense ── */
    .pc-body {
      padding: 9px 12px 10px;
      gap: 4px;
      justify-content: space-between;
      flex: 1;
      min-width: 0; /* empêche le dépassement du texte */
    }

    .pc-category {
      font-size: 8px;
      letter-spacing: 0.07em;
    }

    .pc-name {
      font-size: 12.5px;
      -webkit-line-clamp: 2;
      letter-spacing: -0.01em;
      line-height: 1.25;
    }

    /* Description masquée sur mobile : trop peu de place */
    .pc-desc { display: none; }

    .pc-divider { margin: 1px 0; }

    /* Prix + marge compacts */
    .pc-price-row {
      align-items: center;
      gap: 6px;
      flex-wrap: wrap;
    }

    .pc-price {
      font-size: 13.5px;
    }

    .pc-currency {
      font-size: 8.5px;
    }

    .pc-marge-inline {
      display: inline-flex;
      font-size: 8px;
      padding: 2px 5px;
    }

    /* ── CTA compact ── */
    .pc-cta {
      gap: 5px;
      padding-top: 3px;
      margin-top: 0;
    }

    /* Bouton détail masqué sur mobile */
    .pc-btn-detail { display: none; }

    .pc-btn-cart {
      height: 29px;
      font-size: 11px;
      border-radius: 7px;
      gap: 5px;
    }

    .pc-spinner {
      width: 10px; height: 10px;
    }

    .pc-error {
      font-size: 9px;
      padding: 3px 6px;
    }
  }
`