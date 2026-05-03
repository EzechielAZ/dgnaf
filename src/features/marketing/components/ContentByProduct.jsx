import React from 'react'

// ─── SVG ICONS ────────────────────────────────────────────────────────────────
const IconBack = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polyline points="15 18 9 12 15 6" />
  </svg>
)
const IconBox = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
    <path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z" />
    <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
    <line x1="12" y1="22.08" x2="12" y2="12" />
  </svg>
)
const IconEmpty = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3">
    <rect x="3" y="3" width="18" height="18" rx="4" />
    <line x1="9" y1="9" x2="15" y2="15" /><line x1="15" y1="9" x2="9" y2="15" />
  </svg>
)
const IconPlaceholder = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
    <path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z" />
  </svg>
)
const IconChevron = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polyline points="9 18 15 12 9 6" />
  </svg>
)
const IconSpinner = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
    style={{ animation: 'cbp-spin 0.8s linear infinite' }}>
    <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
  </svg>
)

// ─── CSS ──────────────────────────────────────────────────────────────────────
const CSS = `
  @keyframes fade-up { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
  @keyframes cbp-spin { to { transform: rotate(360deg); } }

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

  /* ── Network card ──────────────────────────────────────────── */
  .cbp-network-card {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 16px 18px;
    background: rgba(255,255,255,0.02);
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 10px;
    cursor: pointer;
    transition: background 0.2s, border-color 0.2s, transform 0.15s;
    text-align: left;
    width: 100%;
    font-family: 'Bricolage Grotesque', sans-serif;
  }
  .cbp-network-card:hover {
    background: rgba(108,63,200,0.08);
    border-color: rgba(108,63,200,0.25);
    transform: translateY(-1px);
  }
  .cbp-network-left {
    display: flex;
    align-items: center;
    gap: 12px;
    min-width: 0;
  }
  .cbp-network-logo {
    width: 32px; height: 32px;
    border-radius: 8px;
    background: rgba(255,255,255,0.04);
    border: 1px solid rgba(255,255,255,0.07);
    display: flex; align-items: center; justify-content: center;
    overflow: hidden;
    flex-shrink: 0;
  }
  .cbp-network-logo img {
    width: 100%; height: 100%;
    object-fit: cover;
  }
  .cbp-network-logo-ph {
    color: rgba(255,255,255,0.2);
    font-size: 11px;
    font-weight: 700;
    font-family: 'Space Mono', monospace;
  }
  .cbp-network-name {
    font-size: 14px;
    font-weight: 600;
    color: #fff;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .cbp-network-right {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-shrink: 0;
  }
  .cbp-network-chevron {
    color: rgba(255,255,255,0.2);
    display: flex;
    transition: color 0.2s;
  }
  .cbp-network-card:hover .cbp-network-chevron {
    color: #A78BFA;
  }

  /* ── Loading ───────────────────────────────────────────────── */
  .cbp-loading {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    min-height: 240px;
    gap: 12px;
    color: rgba(255,255,255,0.15);
  }
  .cbp-loading-text {
    font-size: 11.5px;
    font-family: 'Space Mono', monospace;
    letter-spacing: 0.06em;
    color: rgba(255,255,255,0.15);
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
export default function ContentByProduct({ product, contents = [], networks = [], onSelectNetwork, onBack, loading }) {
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

          <span className="cbp-count">{networks.length} réseau{networks.length !== 1 ? 'x' : ''}</span>
        </div>

        {/* Separator */}
        <div className="cbp-sep">
          <span className="cbp-sep-label">
            <IconBox />
            Réseaux disponibles
          </span>
          <div className="cbp-sep-line" />
        </div>

        {/* États : loading / empty / grid */}
        {loading ? (
          <div className="cbp-loading">
            <IconSpinner />
            <span className="cbp-loading-text">Chargement...</span>
          </div>
        ) : networks.length === 0 ? (
          <div className="cbp-empty">
            <span className="cbp-empty-icon"><IconEmpty /></span>
            <p className="cbp-empty-title">Aucun contenu</p>
            <p className="cbp-empty-sub">Aucun support n'est disponible pour ce produit pour le moment.</p>
          </div>
        ) : (
          <div className="cbp-grid">
            {networks.map((network) => {
              const count = contents.filter(c => c.reseau_social_id === network.id).length
              return (
                <button
                  key={network.id}
                  className="cbp-network-card"
                  onClick={() => onSelectNetwork(network)}
                >
                  <div className="cbp-network-left">
                    <div className="cbp-network-logo">
                      {network.icone
                        ? <img src={network.icone} alt="" />
                        : <span className="cbp-network-logo-ph">{network.nom?.charAt(0)}</span>
                      }
                    </div>
                    <span className="cbp-network-name">{network.nom}</span>
                  </div>
                  <div className="cbp-network-right">
                    <span className="cbp-count">{count} contenu{count !== 1 ? 's' : ''}</span>
                    <span className="cbp-network-chevron"><IconChevron /></span>
                  </div>
                </button>
              )
            })}
          </div>
        )}

      </div>
    </>
  )
}