import React from 'react'
import ContentCard from './ContentCard'

// ─── SVG ICONS ────────────────────────────────────────────────────────────────
const IconBack = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polyline points="15 18 9 12 15 6"/>
  </svg>
)
const IconShare = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
    <circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/>
    <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/>
    <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>
  </svg>
)
const IconEmpty = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3">
    <rect x="3" y="3" width="18" height="18" rx="4"/>
    <line x1="9" y1="9" x2="15" y2="15"/><line x1="15" y1="9" x2="9" y2="15"/>
  </svg>
)
const IconSpinner = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
    style={{ animation: 'cbn-spin 0.8s linear infinite' }}>
    <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/>
  </svg>
)

// ─── CSS ──────────────────────────────────────────────────────────────────────
const CSS = `
  @keyframes fade-up { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
  @keyframes cbn-spin { to { transform: rotate(360deg); } }

  .cbn-root { padding: 0; }

  /* ── Header ───────────────────────────────────────────────── */
  .cbn-header {
    display: flex;
    align-items: center;
    gap: 14px;
    margin-bottom: 20px;
    flex-wrap: wrap;
    animation: fade-up 0.35s ease both;
  }
  .cbn-back {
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
  .cbn-back:hover {
    background: rgba(108,63,200,0.1);
    border-color: rgba(108,63,200,0.3);
    color: #A78BFA;
  }
  .cbn-title-wrap {
    display: flex;
    align-items: center;
    gap: 10px;
    flex: 1;
    min-width: 0;
  }
  .cbn-network-media {
    width: 32px; height: 32px;
    border-radius: 8px;
    background: rgba(255,255,255,0.04);
    border: 1px solid rgba(255,255,255,0.07);
    display: flex; align-items: center; justify-content: center;
    overflow: hidden;
    flex-shrink: 0;
  }
  .cbn-network-media img {
    width: 100%; height: 100%;
    object-fit: contain;
  }
  .cbn-title {
    font-size: 20px;
    font-weight: 800;
    color: #fff;
    letter-spacing: -0.03em;
    line-height: 1;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .cbn-count {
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

  /* ── Scrollable pills ───────────────────────────────────────── */
  .cbn-pills-scroll {
    display: flex;
    gap: 8px;
    overflow-x: auto;
    padding: 4px 0 2px;
    margin-bottom: 20px;
    scrollbar-width: none; -ms-overflow-style: none;
    animation: fade-up 0.4s ease both;
    animation-delay: 60ms;
  }
  .cbn-pills-scroll::-webkit-scrollbar { display: none; }

  .cbn-pill {
    display: inline-flex;
    align-items: center;
    padding: 7px 14px;
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 999px;
    font-size: 11px;
    font-family: 'Space Mono', monospace;
    font-weight: 500;
    letter-spacing: 0.04em;
    color: rgba(255,255,255,0.42);
    cursor: pointer;
    white-space: nowrap;
    transition: background 0.2s, border-color 0.2s, color 0.2s;
    flex-shrink: 0;
  }
  .cbn-pill:hover {
    background: rgba(108,63,200,0.08);
    border-color: rgba(108,63,200,0.2);
    color: #fff;
  }
  .cbn-pill--active {
    background: rgba(108,63,200,0.12);
    border-color: rgba(108,63,200,0.3);
    color: #A78BFA;
  }

  /* ── Separator ─────────────────────────────────────────────── */
  .cbn-sep {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 16px;
    animation: fade-up 0.4s ease both;
    animation-delay: 40ms;
  }
  .cbn-sep-label {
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
  .cbn-sep-line {
    flex: 1;
    height: 1px;
    background: rgba(255,255,255,0.04);
  }

  /* ── Grid ──────────────────────────────────────────────────── */
  .cbn-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 10px;
    animation: fade-up 0.4s ease both;
    animation-delay: 80ms;
  }

  /* ── Loading / Empty ──────────────────────────────────────── */
  .cbn-loading {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    min-height: 240px;
    gap: 12px;
    color: rgba(255,255,255,0.15);
  }
  .cbn-loading-text {
    font-size: 11.5px;
    font-family: 'Space Mono', monospace;
    letter-spacing: 0.06em;
    color: rgba(255,255,255,0.15);
  }
  .cbn-empty {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    min-height: 240px;
    gap: 12px;
    text-align: center;
    animation: fade-up 0.4s ease both;
  }
  .cbn-empty-icon { color: rgba(255,255,255,0.1); display: flex; margin-bottom: 4px; }
  .cbn-empty-title { font-size: 14px; font-weight: 600; color: rgba(255,255,255,0.2); }
  .cbn-empty-sub {
    font-size: 11.5px;
    color: rgba(255,255,255,0.1);
    max-width: 260px;
    line-height: 1.6;
    font-family: 'Space Mono', monospace;
  }

  @media (max-width: 640px) {
    .cbn-grid { grid-template-columns: 1fr; }
    .cbn-title { font-size: 17px; }
  }
`

// ─── CONTENT BY NETWORK ───────────────────────────────────────────────────────
export default function ContentByNetwork({
  network,
  contents,
  subtypes,
  selectedSubtype,
  onToggleSubtype,
  onBack,
  loading = false,
}) {
  if (!network) return null

  const hasSubtypes = subtypes && subtypes.length > 0

  return (
    <>
      <style>{CSS}</style>
      <div className="cbn-root">

        {/* Header */}
        <div className="cbn-header">
          <button className="cbn-back" onClick={onBack}>
            <IconBack /> Retour
          </button>

          <div className="cbn-title-wrap">
            {network.icone && (
              <div className="cbn-network-media">
                <img src={network.icone} alt="" />
              </div>
            )}
            <h2 className="cbn-title">{network.nom}</h2>
          </div>

          <span className="cbn-count">
            {contents.length} contenu{contents.length !== 1 ? 's' : ''}
          </span>
        </div>

        {/* Pills scrollables (subtypes) */}
        {hasSubtypes && (
          <div className="cbn-pills-scroll">
            <button
              className={`cbn-pill ${!selectedSubtype ? 'cbn-pill--active' : ''}`}
              onClick={() => onToggleSubtype(null)}
            >
              Tous
            </button>
            {subtypes.map((sub) => (
              <button
                key={sub.id}
                className={`cbn-pill ${selectedSubtype === sub.id ? 'cbn-pill--active' : ''}`}
                onClick={() => onToggleSubtype(sub.id)}
              >
                {sub.nom || sub.code}
              </button>
            ))}
          </div>
        )}

        {/* Separator (optionnel, après les pills) */}
        <div className="cbn-sep">
          <span className="cbn-sep-label">
            <IconShare />
            Contenus disponibles
          </span>
          <div className="cbn-sep-line" />
        </div>

        {/* Contenu : loading / empty / grid */}
        {loading ? (
          <div className="cbn-loading">
            <IconSpinner />
            <span className="cbn-loading-text">Chargement...</span>
          </div>
        ) : contents.length === 0 ? (
          <div className="cbn-empty">
            <span className="cbn-empty-icon"><IconEmpty /></span>
            <p className="cbn-empty-title">Aucun contenu</p>
            <p className="cbn-empty-sub">
              Aucun support n&apos;est disponible pour ce filtre.
            </p>
          </div>
        ) : (
          <div className="cbn-grid">
            {contents.map((content, i) => (
              <ContentCard key={content.id} content={content} index={i} />
            ))}
          </div>
        )}

      </div>
    </>
  )
}