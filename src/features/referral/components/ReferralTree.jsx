import React, { useState, useEffect } from 'react'

// Compatibilité : l'ancien fichier exportait aussi SponsorInfo
export { default as SponsorInfo } from './SponsorInfo'

// ─── HOOK MOBILE ───────────────────────────────────────────────
function useIsMobile(breakpoint = 520) {
  const [isMobile, setIsMobile] = useState(
    () => (typeof window !== 'undefined' ? window.innerWidth < breakpoint : false)
  )
  useEffect(() => {
    const fn = () => setIsMobile(window.innerWidth < breakpoint)
    window.addEventListener('resize', fn, { passive: true })
    return () => window.removeEventListener('resize', fn)
  }, [breakpoint])
  return isMobile
}

// ─── HELPERS ───────────────────────────────────────────────────
const getInitials = (name) =>
  name
    ? name.split(' ').filter(Boolean).map((n) => n[0]).join('').slice(0, 2).toUpperCase()
    : '?'

const formatDate = (iso) =>
  iso
    ? new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })
    : null

const Chevron = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M9 18l6-6-6-6" />
  </svg>
)

// ─── TREE NODE ─────────────────────────────────────────────────
// Ligne native : avatar · nom + sous-titre · compteur + chevron.
// Les enfants s'ouvrent sous la ligne, guidés par un filet vertical
// aligné sur le centre de l'avatar du parent.
const TreeNode = ({ node, level = 0, isMobile = false }) => {
  const [expanded, setExpanded] = useState(level < (isMobile ? 1 : 2))
  if (!node) return null

  const hasChildren = !!node.children?.length
  const name = node.nom_complet || 'Membre'
  const date = formatDate(node.date_inscription)
  const sub = level === 0
    ? 'Vous'
    : [`Niveau ${level}`, date && `inscrit le ${date}`].filter(Boolean).join(' · ')

  const content = (
    <>
      <span className={`tr-av tr-av--${Math.min(level, 2)}`} aria-hidden="true">
        {getInitials(node.nom_complet)}
      </span>

      <span className="tr-text">
        <span className="tr-name">{name}</span>
        <span className="tr-sub-text">{sub}</span>
      </span>

      {hasChildren && (
        <span className="tr-trail" aria-hidden="true">
          <span className="tr-count">{node.children.length}</span>
          <span className={`tr-chev${expanded ? ' tr-chev--open' : ''}`}><Chevron /></span>
        </span>
      )}
    </>
  )

  return (
    <li role="treeitem" aria-level={level + 1} aria-expanded={hasChildren ? expanded : undefined}>
      {hasChildren ? (
        <button
          type="button"
          className="tr-row tr-row--btn"
          onClick={() => setExpanded((e) => !e)}
          aria-label={`${name}, ${node.children.length} filleul${node.children.length > 1 ? 's' : ''}. ${expanded ? 'Réduire' : 'Développer'}`}
        >
          {content}
        </button>
      ) : (
        <div className="tr-row">{content}</div>
      )}

      {hasChildren && (
        <div className="tr-sub" data-open={expanded}>
          <div className="tr-sub-inner">
            <ul role="group" className="tr-children">
              {node.children.map((child) => (
                <TreeNode key={child.id} node={child} level={level + 1} isMobile={isMobile} />
              ))}
            </ul>
          </div>
        </div>
      )}
    </li>
  )
}

// ─── REFERRAL TREE (export default) ────────────────────────────
export default function ReferralTree({ tree, loading, error }) {
  const isMobile = useIsMobile(520)

  return (
    <>
      <style>{CSS}</style>
      <div className="tr-root">
        {loading ? (
          <div className="tr-center" role="status" aria-live="polite">
            <span className="tr-spinner" aria-hidden="true" />
            <span className="tr-sr">Chargement de l’arbre…</span>
          </div>
        ) : error ? (
          <div className="tr-empty" role="alert">
            <p className="tr-empty-title">Impossible de charger l’arbre</p>
            <p className="tr-empty-desc">{typeof error === 'string' ? error : 'Réessayez dans un instant.'}</p>
          </div>
        ) : !tree || !tree.children?.length ? (
          <div className="tr-empty">
            <span className="tr-empty-icon" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" />
              </svg>
            </span>
            <p className="tr-empty-title">Aucun filleul pour l’instant</p>
            <p className="tr-empty-desc">
              Partagez vos liens d’affiliation pour construire votre réseau.
            </p>
          </div>
        ) : (
          <ul role="tree" aria-label="Arbre de parrainage" className="tr-list">
            <TreeNode node={tree} level={0} isMobile={isMobile} />
          </ul>
        )}
      </div>
    </>
  )
}

const CSS = `
  .tr-root {
    --vx-ink: #0A0A0A;
    --vx-text-2: #52525B;
    --vx-text-3: #A1A1AA;
    --vx-line: #E4E4E7;
    --vx-line-2: #D4D4D8;
    --vx-fill: #F4F4F5;
    --vx-card: #FFFFFF;

    --tr-av: 36px;
    --tr-pad: 10px;
    font-family: var(--font-sans, 'Bricolage Grotesque'), sans-serif;
    color: var(--vx-ink);
  }

  .tr-sr {
    position: absolute;
    width: 1px; height: 1px;
    margin: -1px; padding: 0;
    overflow: hidden;
    clip: rect(0 0 0 0);
    white-space: nowrap;
    border: 0;
  }

  .tr-list,
  .tr-children { list-style: none; margin: 0; padding: 0; }

  /* ── Ligne ── */
  .tr-row {
    width: 100%;
    min-height: 56px;
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 8px var(--tr-pad);
    background: transparent;
    border: 0;
    border-radius: 12px;
    font: inherit;
    color: inherit;
    text-align: left;
    box-sizing: border-box;
  }
  .tr-row--btn { cursor: pointer; transition: background 150ms; }
  .tr-row--btn:hover { background: var(--vx-fill); }
  .tr-row--btn:active { background: var(--vx-line); }
  .tr-row--btn:focus-visible { outline: 2px solid var(--vx-ink); outline-offset: -2px; }

  /* ── Avatar ── */
  .tr-av {
    flex-shrink: 0;
    width: var(--tr-av);
    height: var(--tr-av);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
    border-radius: 50%;
    font-size: 12.5px;
    font-weight: 650;
    letter-spacing: -0.01em;
  }
  .tr-av--0 { background: var(--vx-ink); color: #FFFFFF; }
  .tr-av--1 { background: var(--vx-fill); border: 1px solid var(--vx-line-2); color: var(--vx-ink); }
  .tr-av--2 { background: var(--vx-card); border: 1px solid var(--vx-line); color: var(--vx-text-2); }

  /* ── Texte ── */
  .tr-text { flex: 1; min-width: 0; display: flex; flex-direction: column; }
  .tr-name {
    font-size: 14.5px;
    font-weight: 600;
    letter-spacing: -0.01em;
    line-height: 1.3;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .tr-sub-text {
    margin-top: 1px;
    font-size: 12.5px;
    line-height: 1.35;
    color: var(--vx-text-2);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  /* ── Compteur + chevron ── */
  .tr-trail { flex-shrink: 0; display: inline-flex; align-items: center; gap: 6px; }
  .tr-count {
    font-size: 13.5px;
    font-weight: 500;
    font-variant-numeric: tabular-nums;
    color: var(--vx-text-2);
  }
  .tr-chev {
    display: inline-flex;
    color: var(--vx-text-3);
    transition: transform 200ms cubic-bezier(0.16, 1, 0.3, 1);
  }
  .tr-chev--open { transform: rotate(90deg); }

  /* ── Enfants : ouverture fluide + filet guide ── */
  .tr-sub {
    display: grid;
    grid-template-rows: 0fr;
    transition: grid-template-rows 220ms cubic-bezier(0.16, 1, 0.3, 1);
  }
  .tr-sub[data-open='true'] { grid-template-rows: 1fr; }
  .tr-sub-inner {
    min-height: 0;
    overflow: hidden;
    visibility: hidden;
    transition: visibility 0s linear 220ms;
  }
  .tr-sub[data-open='true'] .tr-sub-inner { visibility: visible; transition-delay: 0s; }

  .tr-children {
    margin-left: calc(var(--tr-pad) + var(--tr-av) / 2);
    padding-left: 4px;
    border-left: 1px solid var(--vx-line);
  }

  /* ── États ── */
  .tr-center { display: flex; align-items: center; justify-content: center; padding: 48px; }
  .tr-spinner {
    width: 24px;
    height: 24px;
    border: 1.5px solid var(--vx-line);
    border-top-color: var(--vx-ink);
    border-radius: 50%;
    animation: tr-spin 0.7s linear infinite;
  }
  @keyframes tr-spin { to { transform: rotate(360deg); } }

  .tr-empty {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 40px 24px;
    text-align: center;
  }
  .tr-empty-icon {
    width: 44px;
    height: 44px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 14px;
    background: var(--vx-fill);
    border: 1px solid var(--vx-line);
    border-radius: 12px;
    color: var(--vx-text-2);
  }
  .tr-empty-title { margin: 0; font-size: 14.5px; font-weight: 600; letter-spacing: -0.01em; }
  .tr-empty-desc {
    margin: 4px 0 0;
    max-width: 34ch;
    font-size: 13.5px;
    line-height: 1.5;
    color: var(--vx-text-2);
  }

  /* ── Mobile : plus compact ── */
  @media (max-width: 520px) {
    .tr-root { --tr-av: 32px; --tr-pad: 8px; }
    .tr-row { gap: 10px; min-height: 52px; }
    .tr-av { font-size: 11.5px; }
  }

  @media (prefers-reduced-motion: reduce) {
    .tr-row--btn,
    .tr-chev,
    .tr-sub,
    .tr-sub-inner { transition: none; }
    .tr-spinner { animation-duration: 1.6s; }
  }
`