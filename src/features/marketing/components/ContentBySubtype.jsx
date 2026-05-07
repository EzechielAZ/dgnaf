import React from 'react'

const IconBack = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polyline points="15 18 9 12 15 6" />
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
const IconChevron = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polyline points="9 18 15 12 9 6" />
  </svg>
)
const IconSpinner = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
    style={{ animation: 'cbs-spin 0.8s linear infinite' }}>
    <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/>
  </svg>
)

const CSS = `
  @keyframes fade-up { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
  @keyframes cbs-spin { to { transform: rotate(360deg); } }

  .cbs-root { padding: 0; }

  .cbs-header {
    display: flex;
    align-items: center;
    gap: 14px;
    margin-bottom: 20px;
    flex-wrap: wrap;
    animation: fade-up 0.35s ease both;
  }
  .cbs-back {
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
  .cbs-back:hover {
    background: rgba(108,63,200,0.1);
    border-color: rgba(108,63,200,0.3);
    color: #A78BFA;
  }
  .cbs-title-wrap {
    display: flex; align-items: center; gap: 10px; flex: 1; min-width: 0;
  }
  .cbs-network-media {
    width: 32px; height: 32px;
    border-radius: 8px;
    background: rgba(255,255,255,0.04);
    border: 1px solid rgba(255,255,255,0.07);
    display: flex; align-items: center; justify-content: center;
    overflow: hidden; flex-shrink: 0;
  }
  .cbs-network-media img { width: 100%; height: 100%; object-fit: contain; }
  .cbs-title {
    font-size: 20px; font-weight: 800; color: #fff;
    letter-spacing: -0.03em; line-height: 1;
    white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
  }
  .cbs-count {
    font-size: 9.5px; font-family: 'Space Mono', monospace;
    font-weight: 700; color: #A78BFA;
    background: rgba(108,63,200,0.08);
    border: 1px solid rgba(108,63,200,0.16);
    border-radius: 4px; padding: 2px 8px;
    letter-spacing: 0.04em; flex-shrink: 0;
  }

  .cbs-sep {
    display: flex; align-items: center; gap: 10px;
    margin-bottom: 16px;
    animation: fade-up 0.4s ease both;
    animation-delay: 40ms;
  }
  .cbs-sep-label {
    display: flex; align-items: center; gap: 7px;
    font-size: 11px; font-family: 'Space Mono', monospace;
    letter-spacing: 0.07em; text-transform: uppercase;
    color: rgba(255,255,255,0.2); flex-shrink: 0;
  }
  .cbs-sep-line { flex: 1; height: 1px; background: rgba(255,255,255,0.04); }

  .cbs-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 10px;
    animation: fade-up 0.4s ease both;
    animation-delay: 80ms;
  }

  .cbs-subtype-card {
    display: flex; align-items: center; justify-content: space-between;
    padding: 16px 18px;
    background: rgba(255,255,255,0.02);
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 10px;
    cursor: pointer;
    transition: background 0.2s, border-color 0.2s, transform 0.15s;
    text-align: left; width: 100%;
    font-family: 'Bricolage Grotesque', sans-serif;
  }
  .cbs-subtype-card:hover {
    background: rgba(108,63,200,0.08);
    border-color: rgba(108,63,200,0.25);
    transform: translateY(-1px);
  }
  .cbs-subtype-left {
    display: flex; align-items: center; gap: 12px; min-width: 0;
  }
  .cbs-subtype-icon {
    width: 32px; height: 32px; border-radius: 8px;
    background: rgba(255,255,255,0.04);
    border: 1px solid rgba(255,255,255,0.07);
    display: flex; align-items: center; justify-content: center;
    overflow: hidden; flex-shrink: 0;
  }
  .cbs-subtype-icon img { width: 100%; height: 100%; object-fit: contain; }
  .cbs-subtype-icon-ph {
    font-size: 10px; font-weight: 700;
    font-family: 'Space Mono', monospace;
    color: rgba(255,255,255,0.2);
  }
  .cbs-subtype-name {
    font-size: 14px; font-weight: 600; color: #fff;
    white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
  }
  .cbs-subtype-right {
    display: flex; align-items: center; gap: 10px; flex-shrink: 0;
  }
  .cbs-subtype-chevron {
    color: rgba(255,255,255,0.2); display: flex; transition: color 0.2s;
  }
  .cbs-subtype-card:hover .cbs-subtype-chevron { color: #A78BFA; }

  /* "Tous" card — accès direct sans filtre */
  .cbs-all-card {
    display: flex; align-items: center; justify-content: space-between;
    padding: 16px 18px;
    background: rgba(108,63,200,0.04);
    border: 1px solid rgba(108,63,200,0.14);
    border-radius: 10px;
    cursor: pointer;
    transition: background 0.2s, border-color 0.2s, transform 0.15s;
    width: 100%; font-family: 'Bricolage Grotesque', sans-serif;
    grid-column: 1 / -1;
  }
  .cbs-all-card:hover {
    background: rgba(108,63,200,0.1);
    border-color: rgba(108,63,200,0.3);
    transform: translateY(-1px);
  }
  .cbs-all-name {
    font-size: 14px; font-weight: 600;
    color: rgba(167,139,250,0.8);
  }

  .cbs-loading {
    display: flex; flex-direction: column; align-items: center;
    justify-content: center; min-height: 240px; gap: 12px;
    color: rgba(255,255,255,0.15);
  }
  .cbs-loading-text {
    font-size: 11.5px; font-family: 'Space Mono', monospace;
    letter-spacing: 0.06em; color: rgba(255,255,255,0.15);
  }
  .cbs-empty {
    display: flex; flex-direction: column; align-items: center;
    justify-content: center; min-height: 240px; gap: 12px;
    text-align: center; animation: fade-up 0.4s ease both;
  }
  .cbs-empty-icon { color: rgba(255,255,255,0.1); display: flex; margin-bottom: 4px; }
  .cbs-empty-title { font-size: 14px; font-weight: 600; color: rgba(255,255,255,0.2); }
  .cbs-empty-sub {
    font-size: 11.5px; color: rgba(255,255,255,0.1);
    max-width: 260px; line-height: 1.6; font-family: 'Space Mono', monospace;
  }

  @media (max-width: 640px) {
    .cbs-grid { grid-template-columns: 1fr; }
    .cbs-title { font-size: 17px; }
  }
`

export default function ContentBySubtype({
  network,
  subtypes = [],
  contentsCountBySubtype = {},
  totalContents = 0,
  onSelectSubtype,
  onBack,
  loading = false,
}) {
  if (!network) return null

  return (
    <>
      <style>{CSS}</style>
      <div className="cbs-root">

        {/* Header */}
        <div className="cbs-header">
          <button className="cbs-back" onClick={onBack}>
            <IconBack /> Retour
          </button>
          <div className="cbs-title-wrap">
            {network.icone && (
              <div className="cbs-network-media">
                <img src={network.icone} alt="" />
              </div>
            )}
            <h2 className="cbs-title">{network.nom}</h2>
          </div>
          <span className="cbs-count">{subtypes.length} type{subtypes.length !== 1 ? 's' : ''}</span>
        </div>

        {/* Separator */}
        <div className="cbs-sep">
          <span className="cbs-sep-label">
            <IconShare /> Choisir un type de contenu
          </span>
          <div className="cbs-sep-line" />
        </div>

        {/* États */}
        {loading ? (
          <div className="cbs-loading">
            <IconSpinner />
            <span className="cbs-loading-text">Chargement...</span>
          </div>
        ) : subtypes.length === 0 ? (
          <div className="cbs-empty">
            <span className="cbs-empty-icon"><IconEmpty /></span>
            <p className="cbs-empty-title">Aucun contenu</p>
            <p className="cbs-empty-sub">Aucun support disponible pour ce réseau.</p>
          </div>
        ) : (
          <div className="cbs-grid">
            {/* Accès direct "Tous" */}
            <button className="cbs-all-card" onClick={() => onSelectSubtype({ id: null })}>
              <span className="cbs-all-name">Tous les contenus</span>
              <div className="cbs-subtype-right">
                <span className="cbs-count">{totalContents} contenu{totalContents !== 1 ? 's' : ''}</span>
                <span className="cbs-subtype-chevron"><IconChevron /></span>
              </div>
            </button>

            {subtypes.map((sub) => {
              const count = contentsCountBySubtype[sub.id] || 0
              return (
                <button
                  key={sub.id}
                  className="cbs-subtype-card"
                  onClick={() => onSelectSubtype(sub)}
                >
                  <div className="cbs-subtype-left">
                    <div className="cbs-subtype-icon">
                      {sub.icone
                        ? <img src={sub.icone} alt="" />
                        : <span className="cbs-subtype-icon-ph">{sub.nom?.charAt(0)}</span>
                      }
                    </div>
                    <span className="cbs-subtype-name">{sub.nom || sub.code}</span>
                  </div>
                  <div className="cbs-subtype-right">
                    <span className="cbs-count">{count} contenu{count !== 1 ? 's' : ''}</span>
                    <span className="cbs-subtype-chevron"><IconChevron /></span>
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