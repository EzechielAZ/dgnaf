// ========== PRODUCT CARD — Design system Dashboard ==========

import { useState } from 'react'
import { Link } from 'react-router-dom'

export default function ProductCard({ product, onAddToCart }) {
  const [hovered, setHovered] = useState(false)
  const [adding, setAdding] = useState(false)
  const [added, setAdded] = useState(false)

  const inStock   = product.stock > 0
  const isLowStock = product.stock > 0 && product.stock <= 5

  const handleAddToCart = async () => {
    if (!inStock || adding) return
    setAdding(true)
    await onAddToCart(product)
    setAdding(false)
    setAdded(true)
    setTimeout(() => setAdded(false), 2000)
  }

  const GRAD = `conic-gradient(from var(--angle,0deg), #6C3FC8 0%, #2B6FE8 28%, #6C3FC8 55%, transparent 68%)`

  return (
    <>
      <style>{PC_CSS}</style>
      <div
        className={`pc-wrap ${hovered ? 'pc-hover' : 'pc-rest'}`}
        style={{ '--grad': GRAD }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        <div className="pc-inner">

          {/* ── Thumbnail ── */}
          <div className="pc-thumb">
            {product.image_principale ? (
              <img src={product.image_principale} alt={product.nom} className={`pc-img ${hovered ? 'pc-img-zoom' : ''}`} />
            ) : (
              <div className="pc-thumb-empty">
                <div className="pc-thumb-icon">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2">
                    <rect x="3" y="3" width="18" height="18" rx="2"/>
                    <circle cx="8.5" cy="8.5" r="1.5"/>
                    <polyline points="21 15 16 10 5 21"/>
                  </svg>
                </div>
              </div>
            )}

            {/* Glow corner */}
            <div className="pc-thumb-glow" />

            {/* Badges */}
            <div className="pc-badges">
              <span className={`pc-stock-badge ${inStock ? (isLowStock ? 'low' : 'ok') : 'out'}`}>
                {inStock ? (isLowStock ? `⚠ ${product.stock}` : '● Stock') : '✕ Rupture'}
              </span>
              {product.marge && (
                <span className="pc-marge-badge">
                  +{product.marge?.toLocaleString()} FCFA
                </span>
              )}
            </div>

            {/* Quick view overlay */}
            <div className={`pc-overlay ${hovered ? 'pc-overlay-show' : ''}`}>
              <Link to={`/produit/${product.id}`} className="pc-quickview">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                  <circle cx="12" cy="12" r="3"/>
                </svg>
                Voir le produit
              </Link>
            </div>
          </div>

          {/* ── Body ── */}
          <div className="pc-body">

            {product.categorie && (
              <div className="pc-category">{product.categorie}</div>
            )}

            <h3 className="pc-name">{product.nom}</h3>

            {product.description_courte && (
              <p className="pc-desc">{product.description_courte}</p>
            )}

            {/* Price row */}
            <div className="pc-price-row">
              <div className="pc-price">
                {product.prix_vente?.toLocaleString()}
                <span className="pc-currency">FCFA</span>
              </div>
              {product.marge && (
                <div className="pc-marge-inline">
                  ⚡ +{product.marge?.toLocaleString()}
                </div>
              )}
            </div>

            {/* CTA */}
            <div className="pc-cta">
              <Link to={`/produit/${product.id}`} className="pc-btn-detail" title="Détails">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6M15 3h6v6M10 14L21 3"/>
                </svg>
              </Link>

              <button
                className={`pc-btn-cart ${added ? 'st-added' : inStock ? 'st-ok' : 'st-out'}`}
                onClick={handleAddToCart}
                disabled={!inStock || adding}
              >
                {adding ? (
                  <span className="pc-spin" />
                ) : added ? (
                  <>
                    <svg className="pc-check-pop" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <path d="M20 6L9 17l-5-5"/>
                    </svg>
                    Ajouté
                  </>
                ) : inStock ? (
                  <>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/>
                      <path d="M1 1h4l2.68 13.39a2 2 0 002 1.61h9.72a2 2 0 002-1.61L23 6H6"/>
                    </svg>
                    Ajouter
                  </>
                ) : 'Rupture'}
              </button>
            </div>

          </div>
        </div>
      </div>
    </>
  )
}

const PC_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=Bricolage+Grotesque:opsz,wght@12..96,400;600;700;800&display=swap');

  @property --angle { syntax:'<angle>'; initial-value:0deg; inherits:false; }
  @keyframes pc-spin-border { to { --angle: 360deg; } }
  @keyframes pc-fade  { from{opacity:0;transform:translateY(6px)} to{opacity:1;transform:translateY(0)} }
  @keyframes pc-spin  { to { transform: rotate(360deg); } }
  @keyframes pc-check { 0%{transform:scale(.5)} 70%{transform:scale(1.2)} 100%{transform:scale(1)} }

  .pc-wrap { position:relative; animation:pc-fade 0.35s ease both; }

  .pc-rest {
    border-radius: 14px;
    border: 1px solid rgba(255,255,255,0.07);
    background: transparent;
    transition: border-color 0.2s;
    cursor: pointer;
  }

  .pc-hover {
    border-radius: 14px;
    padding: 1px;
    border: none;
    background: var(--grad);
    animation: pc-spin-border 3s linear infinite;
    cursor: pointer;
  }

  .pc-hover::before {
    content: '';
    position: absolute; inset: -1px;
    border-radius: inherit;
    background: var(--grad);
    filter: blur(10px);
    opacity: 0.1;
    z-index: -1;
    animation: pc-spin-border 3s linear infinite;
  }

  .pc-inner {
    background: #0C0918;
    border-radius: 13px;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    height: 100%;
    font-family: 'Bricolage Grotesque', sans-serif;
  }

  /* ── Thumb ── */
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
  }
  .pc-img-zoom { transform: scale(1.04); }

  .pc-thumb-empty {
    width: 100%; height: 100%;
    display: flex; align-items: center; justify-content: center;
  }
  .pc-thumb-icon {
    width: 48px; height: 48px;
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(255,255,255,0.06);
    border-radius: 12px;
    display: flex; align-items: center; justify-content: center;
    color: rgba(255,255,255,0.12);
  }

  .pc-thumb-glow {
    position: absolute; inset: 0;
    background: radial-gradient(ellipse at 75% 15%, rgba(108,63,200,1), transparent 65%);
    opacity: 0.05;
    pointer-events: none;
  }

  /* Badges */
  .pc-badges {
    position: absolute; top: 10px; left: 10px; right: 10px;
    display: flex; justify-content: space-between; align-items: flex-start;
    z-index: 2;
  }

  .pc-stock-badge {
    font-size: 9px; font-weight: 700;
    font-family: 'Space Mono', monospace;
    letter-spacing: 0.06em;
    padding: 3px 8px; border-radius: 4px;
  }
  .pc-stock-badge.ok  { color:#4ADE80; background:rgba(74,222,128,0.08);  border:1px solid rgba(74,222,128,0.15); }
  .pc-stock-badge.low { color:#F97316; background:rgba(249,115,22,0.08);  border:1px solid rgba(249,115,22,0.15); }
  .pc-stock-badge.out { color:rgba(239,68,68,0.7); background:rgba(239,68,68,0.07); border:1px solid rgba(239,68,68,0.12); }

  .pc-marge-badge {
    font-size: 9px; font-weight: 700;
    font-family: 'Space Mono', monospace;
    letter-spacing: 0.04em;
    color: #F97316;
    background: rgba(249,115,22,0.08);
    border: 1px solid rgba(249,115,22,0.15);
    border-radius: 4px; padding: 3px 8px;
  }

  /* Quick view */
  .pc-overlay {
    position: absolute; inset: 0;
    background: rgba(8,6,16,0.6);
    display: flex; align-items: center; justify-content: center;
    opacity: 0; transition: opacity 0.2s;
    backdrop-filter: blur(4px);
    z-index: 1;
  }
  .pc-overlay-show { opacity: 1; }

  .pc-quickview {
    display: flex; align-items: center; gap: 7px;
    background: rgba(255,255,255,0.07);
    border: 1px solid rgba(255,255,255,0.14);
    border-radius: 7px;
    padding: 8px 16px;
    color: #fff; font-size: 11px; font-weight: 600;
    text-decoration: none; letter-spacing: 0.02em;
    transition: all 0.15s;
    font-family: 'Bricolage Grotesque', sans-serif;
  }
  .pc-quickview:hover {
    background: rgba(108,63,200,0.25);
    border-color: rgba(108,63,200,0.4);
  }

  /* ── Body ── */
  .pc-body {
    padding: 16px 16px 18px;
    display: flex; flex-direction: column; gap: 7px;
    flex: 1;
  }

  .pc-category {
    font-size: 9.5px; font-weight: 700;
    font-family: 'Space Mono', monospace;
    letter-spacing: 0.08em; text-transform: uppercase;
    color: #6C3FC8;
  }

  .pc-name {
    font-size: 13.5px; font-weight: 700;
    color: #fff; letter-spacing: -0.015em; line-height: 1.3;
    display: -webkit-box; -webkit-line-clamp: 2;
    -webkit-box-orient: vertical; overflow: hidden;
  }

  .pc-desc {
    font-size: 11px;
    color: rgba(255,255,255,0.2);
    line-height: 1.45;
    display: -webkit-box; -webkit-line-clamp: 2;
    -webkit-box-orient: vertical; overflow: hidden;
    font-weight: 400;
  }

  .pc-price-row {
    display: flex; align-items: center;
    justify-content: space-between; gap: 8px;
    margin-top: 2px;
  }

  .pc-price {
    font-family: 'Space Mono', monospace;
    font-size: 16px; font-weight: 700;
    color: #fff; line-height: 1;
    letter-spacing: -0.01em;
  }

  .pc-currency {
    font-size: 9px; font-weight: 400;
    color: rgba(255,255,255,0.28);
    margin-left: 4px; letter-spacing: 0.04em;
    font-family: 'Bricolage Grotesque', sans-serif;
  }

  .pc-marge-inline {
    font-size: 10px; font-weight: 700;
    font-family: 'Space Mono', monospace;
    color: #F97316;
    background: rgba(249,115,22,0.07);
    border: 1px solid rgba(249,115,22,0.14);
    border-radius: 4px; padding: 3px 7px;
    letter-spacing: 0.02em;
  }

  /* CTA row */
  .pc-cta {
    display: flex; gap: 7px;
    margin-top: auto; padding-top: 4px;
  }

  .pc-btn-detail {
    width: 34px; height: 34px; flex-shrink: 0;
    background: rgba(255,255,255,0.04);
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 8px;
    display: flex; align-items: center; justify-content: center;
    color: rgba(255,255,255,0.3);
    text-decoration: none;
    transition: all 0.15s;
  }
  .pc-btn-detail:hover {
    background: rgba(255,255,255,0.08);
    color: #fff; border-color: rgba(255,255,255,0.14);
  }

  .pc-btn-cart {
    flex: 1; height: 34px;
    border-radius: 8px;
    font-family: 'Bricolage Grotesque', sans-serif;
    font-size: 12px; font-weight: 700;
    letter-spacing: 0.01em;
    cursor: pointer; border: none;
    display: flex; align-items: center; justify-content: center; gap: 6px;
    transition: all 0.2s;
  }

  .pc-btn-cart.st-ok {
    background: linear-gradient(135deg, #6C3FC8, #2B6FE8);
    color: #fff;
  }
  .pc-btn-cart.st-ok:hover { filter: brightness(1.1); }

  .pc-btn-cart.st-added {
    background: rgba(74,222,128,0.08);
    border: 1px solid rgba(74,222,128,0.18);
    color: #4ADE80; cursor: default;
  }

  .pc-btn-cart.st-out {
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(255,255,255,0.06);
    color: rgba(255,255,255,0.18); cursor: not-allowed;
  }

  .pc-spin {
    width: 12px; height: 12px;
    border: 1.5px solid rgba(255,255,255,0.25);
    border-top-color: #fff;
    border-radius: 50%;
    animation: pc-spin 0.7s linear infinite;
    display: inline-block;
  }

  .pc-check-pop { animation: pc-check 0.3s ease; }
`