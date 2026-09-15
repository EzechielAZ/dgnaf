// ========== AFFILIATION LINKS — Design system Dashboard ==========

import { useState } from 'react'

const LINK_CONFIG = {
  fondation: {
    label:    'Fondation',
    sublabel: 'Programme principal',
    accent:   '#6C3FC8',
    grad:     'conic-gradient(from var(--angle,0deg), #6C3FC8 0%, #2B6FE8 28%, #6C3FC8 55%, transparent 68%)',
    icon: (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/>
        <polyline points="9 22 9 12 15 12 15 22"/>
      </svg>
    ),
  },
  ecommerce: {
    label:    'E-commerce',
    sublabel: 'Boutique en ligne',
    accent:   '#2B6FE8',
    grad:     'conic-gradient(from var(--angle,0deg), #2B6FE8 0%, #00D4FF 28%, #2B6FE8 55%, transparent 68%)',
    icon: (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/>
        <path d="M1 1h4l2.68 13.39a2 2 0 002 1.61h9.72a2 2 0 002-1.61L23 6H6"/>
      </svg>
    ),
  },
  ambassadeur: {
    label:    'Ambassadeur',
    sublabel: 'Statut premium',
    accent:   '#F97316',
    grad:     'conic-gradient(from var(--angle,0deg), #F97316 0%, #FBBF24 28%, #F97316 55%, transparent 68%)',
    icon: (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
      </svg>
    ),
  },
}

export default function AffiliationLinks({ profile }) {
  const [copied,  setCopied]  = useState(null)
  const [hovered, setHovered] = useState(null)

  const baseUrl = window.location.origin
  const links = [
    { id: 'ecommerce',  url: `${baseUrl}/ref/ecommerce/${profile?.ref_code_ecommerce}` },
    ...(profile?.ref_code_ambassadeur
      ? [{ id: 'ambassadeur', url: `${baseUrl}/ref/ambassadeur/${profile.ref_code_ambassadeur}` }]
      : []),
  ]

  const copy = (id, url) => {
    navigator.clipboard.writeText(url)
    setCopied(id)
    setTimeout(() => setCopied(null), 2200)
  }

  const truncate = (url, max = 38) =>
    url.length > max ? url.slice(0, max) + '…' : url

  return (
    <>
      <style>{CSS}</style>
      <div className="al-root">

        {/* Header */}
        <div className="al-head">
          <div>
            <span className="al-title">Liens d'affiliation</span>
          </div>
          <span className="al-badge">{links.length} actif{links.length > 1 ? 's' : ''}</span>
        </div>

        {/* Links */}
        <div className="al-list">
          {links.map((link, idx) => {
            const cfg      = LINK_CONFIG[link.id]
            const isCopied = copied  === link.id
            const isHov    = hovered === link.id

            return (
              <div
                key={link.id}
                className={`al-row ${isHov ? 'al-row-hover' : 'al-row-rest'}`}
                style={{
                  '--grad':   cfg.grad,
                  '--accent': cfg.accent,
                  animationDelay: `${idx * 60}ms`,
                }}
                onMouseEnter={() => setHovered(link.id)}
                onMouseLeave={() => setHovered(null)}
              >
                <div className="al-row-inner">

                  {/* ── Rangée principale : icône + infos ── */}
                  <div className="al-row-main">
                    <div
                      className="al-icon"
                      style={{
                        color: cfg.accent,
                        borderColor: `color-mix(in srgb, ${cfg.accent} 22%, transparent)`,
                        background:  `color-mix(in srgb, ${cfg.accent} 8%, transparent)`,
                      }}
                    >
                      {cfg.icon}
                    </div>

                    <div className="al-info">
                      <div className="al-info-top">
                        <span className="al-label">{cfg.label}</span>
                        <span className="al-sublabel">{cfg.sublabel}</span>
                      </div>
                      <span className="al-url" title={link.url}>{truncate(link.url)}</span>
                    </div>
                  </div>

                  {/* ── Rangée d'actions : redirect + copier ── */}
                  <div className="al-row-actions">
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="al-redirect"
                      title="Ouvrir le lien"
                    >
                      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                        <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6"/>
                        <polyline points="15 3 21 3 21 9"/>
                        <line x1="10" y1="14" x2="21" y2="3"/>
                      </svg>
                    </a>

                    <button
                      className={`al-copy ${isCopied ? 'al-copy-done' : 'al-copy-idle'}`}
                      onClick={() => copy(link.id, link.url)}
                      style={ isCopied ? {} : { '--accent': cfg.accent } }
                    >
                      {isCopied ? (
                        <>
                          <svg className="al-check" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                            <path d="M20 6L9 17l-5-5"/>
                          </svg>
                          Copié
                        </>
                      ) : (
                        <>
                          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <rect x="9" y="9" width="13" height="13" rx="2"/>
                            <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/>
                          </svg>
                          Copier
                        </>
                      )}
                    </button>
                  </div>

                </div>
              </div>
            )
          })}
        </div>

        {/* Footer */}
        <div className="al-footer">
          <span className="al-footer-icon">
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#F97316" strokeWidth="2">
              <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>
            </svg>
          </span>
        </div>

      </div>
    </>
  )
}

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=Bricolage+Grotesque:opsz,wght@12..96,400;600;700;800&display=swap');

  @property --angle { syntax:'<angle>'; initial-value:0deg; inherits:false; }
  @keyframes al-spin { to { --angle: 360deg; } }
  @keyframes al-fade { from{opacity:0;transform:translateY(6px)} to{opacity:1;transform:translateY(0)} }
  @keyframes al-check { 0%{transform:scale(.5)} 70%{transform:scale(1.2)} 100%{transform:scale(1)} }

  .al-root {
    font-family: 'Bricolage Grotesque', sans-serif;
    background: #0C0918;
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 14px;
    padding: 20px 20px 16px;
    display: flex; flex-direction: column; gap: 14px;
    min-width: 0; overflow: hidden;
  }

  /* Header */
  .al-head {
    display: flex; align-items: center; justify-content: space-between;
    padding-bottom: 14px;
    border-bottom: 1px solid rgba(255,255,255,0.04);
  }

  .al-title {
    font-size: 13px; font-weight: 700;
    color: #fff; letter-spacing: -0.01em;
  }

  .al-badge {
    font-size: 9.5px; font-weight: 700;
    font-family: 'Space Mono', monospace;
    letter-spacing: 0.06em;
    color: rgba(255,255,255,0.25);
    background: rgba(255,255,255,0.04);
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 4px; padding: 3px 8px;
  }

  /* List */
  .al-list { display: flex; flex-direction: column; gap: 8px; }

  /* Row — states */
  .al-row {
    position: relative;
    border-radius: 10px;
    animation: al-fade 0.35s ease both;
    cursor: default;
  }

  .al-row-rest {
    border: 1px solid rgba(255,255,255,0.07);
    background: transparent;
    transition: border-color 0.2s;
  }

  .al-row-hover {
    padding: 1px; border: none;
    background: var(--grad);
    animation: al-spin 3s linear infinite;
  }
  .al-row-hover::before {
    content: ''; position: absolute; inset: -1px;
    border-radius: inherit;
    background: var(--grad);
    filter: blur(8px); opacity: 0.1; z-index: -1;
    animation: al-spin 3s linear infinite;
  }

  /* Row inner — desktop : une seule ligne horizontale */
  .al-row-inner {
    background: #0E0B1C;
    border-radius: 9px;
    padding: 12px 14px;
    display: flex; align-items: center; gap: 12px;
  }
  .al-row-rest .al-row-inner {
    background: transparent;
  }

  /* Bloc principal : icône + infos */
  .al-row-main {
    display: flex; align-items: center; gap: 12px;
    flex: 1; min-width: 0;
  }

  /* Bloc actions : redirect + copier */
  .al-row-actions {
    display: flex; align-items: center; gap: 6px;
    flex-shrink: 0;
  }

  /* Icon */
  .al-icon {
    width: 30px; height: 30px; flex-shrink: 0;
    border-radius: 7px; border: 1px solid;
    display: flex; align-items: center; justify-content: center;
    transition: box-shadow 0.2s;
  }
  .al-row-hover .al-icon {
    box-shadow: 0 0 12px color-mix(in srgb, var(--accent) 30%, transparent);
  }

  /* Info */
  .al-info { flex: 1; min-width: 0; overflow: hidden; }

  .al-info-top {
    display: flex; align-items: baseline; gap: 6px;
    margin-bottom: 3px;
    flex-wrap: wrap;
  }

  .al-label {
    font-size: 12.5px; font-weight: 700;
    color: #fff; letter-spacing: -0.01em;
  }

  .al-sublabel {
    font-size: 10px; font-weight: 400;
    color: rgba(255,255,255,0.22);
    font-family: 'Space Mono', monospace;
    letter-spacing: 0.02em;
  }

  .al-url {
    font-family: 'Space Mono', monospace;
    font-size: 9.5px;
    color: rgba(255,255,255,0.2);
    white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    display: block; max-width: 100%;
    letter-spacing: 0.02em;
  }

  .al-redirect {
    flex-shrink: 0;
    width: 28px; height: 28px;
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 6px;
    display: flex; align-items: center; justify-content: center;
    color: rgba(255,255,255,0.25);
    text-decoration: none;
    transition: all 0.15s;
  }
  .al-redirect:hover {
    background: rgba(255,255,255,0.07);
    color: rgba(255,255,255,0.7);
    border-color: rgba(255,255,255,0.13);
  }

  /* Copy button */
  .al-copy {
    flex-shrink: 0;
    display: inline-flex; align-items: center; gap: 5px;
    padding: 5px 12px; height: 28px;
    border-radius: 6px;
    font-size: 11px; font-weight: 600;
    font-family: 'Bricolage Grotesque', sans-serif;
    cursor: pointer; border: none;
    letter-spacing: 0.01em;
    transition: all 0.15s;
    white-space: nowrap;
  }

  .al-copy-idle {
    background: rgba(255,255,255,0.04);
    border: 1px solid rgba(255,255,255,0.08) !important;
    color: rgba(255,255,255,0.32);
  }
  .al-copy-idle:hover {
    background: rgba(255,255,255,0.08);
    color: #fff;
    border-color: rgba(255,255,255,0.14) !important;
  }

  .al-copy-done {
    background: rgba(74,222,128,0.08);
    border: 1px solid rgba(74,222,128,0.18) !important;
    color: #4ADE80;
    cursor: default;
  }

  .al-check { animation: al-check 0.3s ease; }

  /* Footer */
  .al-footer {
    display: flex; align-items: flex-start; gap: 8px;
    padding-top: 12px;
    border-top: 1px solid rgba(255,255,255,0.04);
  }

  .al-footer-icon {
    width: 18px; height: 18px; flex-shrink: 0;
    background: rgba(249,115,22,0.08);
    border: 1px solid rgba(249,115,22,0.15);
    border-radius: 4px;
    display: flex; align-items: center; justify-content: center;
    margin-top: 1px;
  }

  .al-footer-text {
    font-size: 11px; font-weight: 400;
    color: rgba(255,255,255,0.2);
    line-height: 1.45;
  }
  .al-footer-text strong {
    color: rgba(249,115,22,0.65);
    font-weight: 600;
  }

  /* ═══════════════════════════════════════════
     MOBILE — on casse la ligne en deux rangées
     ────────────────────────────────────────────
     1. icône + infos (pleine largeur)
     2. redirect + copier (alignés à droite)
     ═══════════════════════════════════════════ */
  @media (max-width: 640px) {
    .al-root {
      padding: 16px 16px 12px;
      border-radius: 12px;
      gap: 12px;
    }

    .al-head { padding-bottom: 12px; }

    .al-row-inner {
      flex-direction: column;
      align-items: stretch;
      gap: 10px;
      padding: 12px;
    }

    /* Le bloc principal prend toute la largeur */
    .al-row-main {
      width: 100%;
      gap: 10px;
    }

    .al-icon {
      width: 32px; height: 32px;
      border-radius: 8px;
    }

    .al-info-top {
      gap: 5px;
      margin-bottom: 2px;
    }

    .al-label    { font-size: 13px; }
    .al-sublabel { font-size: 10px; }
    .al-url      { font-size: 10px; }

    /* Les actions en dessous, avec copier qui prend la place restante */
    .al-row-actions {
      width: 100%;
      gap: 8px;
    }

    .al-redirect {
      width: 38px; height: 38px;
      border-radius: 8px;
    }

    .al-copy {
      flex: 1;
      height: 38px;
      justify-content: center;
      border-radius: 8px;
      font-size: 12px;
      gap: 6px;
    }

    .al-copy svg { width: 12px; height: 12px; }

    .al-footer { padding-top: 10px; }
  }

  /* Très petits écrans — on garde mais on resserre un peu */
  @media (max-width: 380px) {
    .al-root { padding: 14px 14px 10px; }
    .al-row-inner { padding: 10px; }
    .al-redirect { width: 36px; height: 36px; }
    .al-copy { height: 36px; font-size: 11.5px; }
  }
`