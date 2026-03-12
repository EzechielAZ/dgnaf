import React from 'react'
import ContentCard from './ContentCard'

// ─── SVG ICONS ────────────────────────────────────────────────────────────────
const IconBack = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polyline points="15 18 9 12 15 6"/>
  </svg>
)
const IconBox = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
    <path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z"/>
    <polyline points="3.27 6.96 12 12.01 20.73 6.96"/>
    <line x1="12" y1="22.08" x2="12" y2="12"/>
  </svg>
)
const IconEmpty = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3">
    <rect x="3" y="3" width="18" height="18" rx="4"/>
    <line x1="9" y1="9" x2="15" y2="15"/><line x1="15" y1="9" x2="9" y2="15"/>
  </svg>
)
const IconPlaceholder = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
    <path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z"/>
  </svg>
)

// ─── CSS ──────────────────────────────────────────────────────────────────────
const CSS = `
  @keyframes fade-up { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }

  .cbp-root { padding: 0; }

  /* ── Header ───────────────────────────────────────────────── */
  .cbp-header {
    display: flex;
    align-items: center;
    gap: 14px;
    margin-bottom: 20px;
    flex-wrap: wrap;
    animation: fade-up 0.35s ease both;
  }

  .cbp-back {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 8px;
    padding: 7px 13px;
    color: rgba(255,255,255,0.38);
    cursor: pointer;
    font-size: 11.5px;
    font-family: 'Space Mono', monospace;
    letter-spacing: 0.04em;
    transition: background 0.2s, border-color 0.2s, color 0.2s;
    flex-shrink: 0;
  }
  .cbp-back:hover {
    background: rgba(108,63,200,0.1);
    border-color: rgba(108,63,200,0.3);
    color: #A78BFA;
  }

  .cbp-title-wrap {
    display: flex;
    align-items: center;
    gap: 10px;
    flex: 1;
    min-width: 0;
  }
  .cbp-product-media {
    width: 36px; height: 36px;
    border-radius: 8px;
    background: rgba(255,255,255,0.04);
    border: 1px solid rgba(255,255,255,0.07);
    display: flex; align-items: center; justify-content: center;
    overflow: hidden;
    flex-shrink: 0;
  }
  .cbp-product-media img {
    width: 100%; height: 100%;
    object-fit: cover;
  }
  .cbp-product-ph {
    color: rgba(255,255,255,0.2);
    display: flex;
  }
  .cbp-title {
    font-size: 20px;
    font-weight: 800;
    color: #fff;
    letter-spacing: -0.03em;
    line-height: 1;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .cbp-count {
    font-size: 9.5px;
    font-family: 'Space Mono', monospace;
    font-weight: 700;
    color: #A78BFA;
    background: rgba(108,63,200,0.08);
    border: 1px solid rgba(108,63,200,0.16);
    border-radius: 4px;
    padding: 2px 8px;
    letter-spacing: 0.04em;
    flex-shrink: 0;
  }

  /* ── Separator ─────────────────────────────────────────────── */
  .cbp-sep {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 16px;
    animation: fade-up 0.4s ease both;
    animation-delay: 40ms;
  }
  .cbp-sep-label {
    display: flex;
    align-items: center;
    gap: 7px;
    font-size: 11px;
    font-family: 'Space Mono', monospace;
    letter-spacing: 0.07em;
    text-transform: uppercase;
    color: rgba(255,255,255,0.2);
    flex-shrink: 0;
  }
  .cbp-sep-line {
    flex: 1;
    height: 1px;
    background: rgba(255,255,255,0.04);
  }

  /* ── Grid ──────────────────────────────────────────────────── */
  .cbp-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 10px;
    animation: fade-up 0.4s ease both;
    animation-delay: 80ms;
  }

  /* ── Empty ─────────────────────────────────────────────────── */
  .cbp-empty {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    min-height: 240px;
    gap: 12px;
    text-align: center;
    animation: fade-up 0.4s ease both;
  }
  .cbp-empty-icon { color: rgba(255,255,255,0.1); display: flex; margin-bottom: 4px; }
  .cbp-empty-title { font-size: 14px; font-weight: 600; color: rgba(255,255,255,0.2); }
  .cbp-empty-sub {
    font-size: 11.5px;
    color: rgba(255,255,255,0.1);
    max-width: 260px;
    line-height: 1.6;
    font-family: 'Space Mono', monospace;
  }

  @media (max-width: 640px) {
    .cbp-grid { grid-template-columns: 1fr; }
    .cbp-title { font-size: 17px; }
  }
`

// ─── CONTENT BY PRODUCT ───────────────────────────────────────────────────────
export default function ContentByProduct({ product, contents, onBack }) {
  if (!product) return null

  return (
    <>
      <style>{CSS}</style>
      <div className="cbp-root">

        {/* Header */}
        <div className="cbp-header">
          <button className="cbp-back" onClick={onBack}>
            <IconBack /> Retour
          </button>

          <div className="cbp-title-wrap">
            <div className="cbp-product-media">
              {product.image_principale
                ? <img src={product.image_principale} alt="" />
                : <span className="cbp-product-ph"><IconPlaceholder /></span>
              }
            </div>
            <h2 className="cbp-title">{product.nom}</h2>
          </div>

          <span className="cbp-count">{contents.length} contenu{contents.length !== 1 ? 's' : ''}</span>
        </div>

        {/* Separator */}
        <div className="cbp-sep">
          <span className="cbp-sep-label">
            <IconBox />
            Contenus disponibles
          </span>
          <div className="cbp-sep-line" />
        </div>

        {/* Grid ou Empty */}
        {contents.length === 0 ? (
          <div className="cbp-empty">
            <span className="cbp-empty-icon"><IconEmpty /></span>
            <p className="cbp-empty-title">Aucun contenu</p>
            <p className="cbp-empty-sub">Aucun support n'est disponible pour ce produit pour le moment.</p>
          </div>
        ) : (
          <div className="cbp-grid">
            {contents.map((content, i) => (
              <ContentCard key={content.id} content={content} index={i} />
            ))}
          </div>
        )}

      </div>
    </>
  )
}