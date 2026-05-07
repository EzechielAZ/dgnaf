// ========== BLOC 9 — REFERRAL TREE + SPONSOR INFO ==========
// Mobile-first · Violet #6C3FC8 · Bleu #2B6FE8 · Orange #F97316

import { useState, useEffect, useRef } from 'react'

// ─── HOOK MOBILE ───────────────────────────────────────────────
function useIsMobile(breakpoint = 520) {
  const [isMobile, setIsMobile] = useState(
    () => typeof window !== 'undefined' ? window.innerWidth < breakpoint : false
  )
  useEffect(() => {
    const fn = () => setIsMobile(window.innerWidth < breakpoint)
    window.addEventListener('resize', fn, { passive: true })
    return () => window.removeEventListener('resize', fn)
  }, [breakpoint])
  return isMobile
}

// ─── SPONSOR INFO ──────────────────────────────────────────────
export function SponsorInfo({ sponsor }) {
  const initials = sponsor?.nom_complet
    ? sponsor.nom_complet.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
    : '?'

  return (
    <>
      <style>{SPONSOR_CSS}</style>
      <div className="sp-card">
        <div className="sp-eyebrow">
          <div className="sp-eyebrow-dot" />
          Mon parrain
        </div>

        {!sponsor ? (
          <div className="sp-empty">
            <div className="sp-empty-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
                stroke="rgba(255,255,255,0.15)" strokeWidth="1.5">
                <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/>
                <circle cx="12" cy="7" r="4"/>
              </svg>
            </div>
            <div>
              <p className="sp-empty-title">Aucun parrain</p>
              <p className="sp-empty-desc">
                Utilisez un lien de parrainage lors de votre inscription.
              </p>
            </div>
          </div>
        ) : (
          <>
            <div className="sp-row">
              <div className="sp-avatar">
                {initials}
                <div className="sp-online" />
              </div>
              <div className="sp-info">
                <div className="sp-name">{sponsor.nom_complet}</div>
                <div className="sp-email">{sponsor.email}</div>
              </div>
              <div className="sp-network-pill">
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none"
                  stroke="currentColor" strokeWidth="2.5">
                  <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>
                </svg>
                Réseau actif
              </div>
            </div>

            <div className="sp-tip">
              <p className="sp-tip-text">
                Chaque point que vous gagnez génère également des points pour{' '}
                <strong>{sponsor.nom_complet?.split(' ')[0]}</strong>.
                C'est ça le réseau.
              </p>
            </div>
          </>
        )}
      </div>
    </>
  )
}

const SPONSOR_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@600;700;800&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;1,9..40,300&display=swap');

  .sp-card {
    font-family: 'DM Sans', sans-serif;
    padding: 18px 20px;
  }

  .sp-eyebrow {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 10px;
    font-weight: 600;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: rgba(255,255,255,0.22);
    margin-bottom: 16px;
  }

  .sp-eyebrow-dot {
    width: 5px; height: 5px;
    background: #6C3FC8;
    border-radius: 50%;
    box-shadow: 0 0 6px rgba(108,63,200,0.7);
  }

  /* Main row */
  .sp-row {
    display: flex;
    align-items: center;
    gap: 12px;
    flex-wrap: wrap;
  }

  .sp-avatar {
    width: 48px;
    height: 48px;
    min-width: 48px;
    background: linear-gradient(135deg, #2B6FE8, #6C3FC8);
    border-radius: 13px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-family: 'Syne', sans-serif;
    font-size: 16px;
    font-weight: 800;
    color: #fff;
    position: relative;
  }

  .sp-online {
    position: absolute;
    bottom: -2px; right: -2px;
    width: 11px; height: 11px;
    background: #22C55E;
    border-radius: 50%;
    border: 2px solid #0D0A1A;
    box-shadow: 0 0 7px rgba(34,197,94,0.6);
  }

  .sp-info { flex: 1; min-width: 0; }

  .sp-name {
    font-family: 'Syne', sans-serif;
    font-size: 15px;
    font-weight: 700;
    color: #fff;
    margin-bottom: 2px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .sp-email {
    font-size: 11.5px;
    color: rgba(255,255,255,0.28);
    font-weight: 300;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .sp-network-pill {
    display: flex;
    align-items: center;
    gap: 5px;
    font-size: 10px;
    font-weight: 600;
    letter-spacing: 0.04em;
    color: rgba(34,197,94,0.75);
    background: rgba(34,197,94,0.07);
    border: 1px solid rgba(34,197,94,0.14);
    border-radius: 100px;
    padding: 4px 10px;
    white-space: nowrap;
    flex-shrink: 0;
  }

  .sp-tip {
    margin-top: 14px;
    background: rgba(43,111,232,0.06);
    border-left: 2px solid rgba(43,111,232,0.35);
    border-radius: 0 8px 8px 0;
    padding: 10px 14px;
  }

  .sp-tip-text {
    font-size: 12px;
    color: rgba(255,255,255,0.35);
    font-style: italic;
    font-weight: 300;
    line-height: 1.55;
  }

  .sp-tip-text strong {
    color: rgba(43,111,232,0.85);
    font-style: normal;
    font-weight: 500;
  }

  /* Empty */
  .sp-empty {
    display: flex;
    align-items: center;
    gap: 14px;
  }

  .sp-empty-icon {
    width: 44px; height: 44px; min-width: 44px;
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(255,255,255,0.06);
    border-radius: 11px;
    display: flex; align-items: center; justify-content: center;
  }

  .sp-empty-title {
    font-family: 'Syne', sans-serif;
    font-size: 14px;
    font-weight: 600;
    color: rgba(255,255,255,0.3);
    margin-bottom: 3px;
  }

  .sp-empty-desc {
    font-size: 11.5px;
    color: rgba(255,255,255,0.18);
    font-weight: 300;
    line-height: 1.5;
  }
`

// ─── LEVEL CONFIG ───────────────────────────────────────────────
const LVL = {
  0: { accent: '#6C3FC8', bg: 'rgba(108,63,200,0.14)', border: 'rgba(108,63,200,0.32)', label: 'Vous' },
  1: { accent: '#2B6FE8', bg: 'rgba(43,111,232,0.10)', border: 'rgba(43,111,232,0.24)', label: 'Niv. 1' },
  2: { accent: '#F97316', bg: 'rgba(249,115,22,0.08)', border: 'rgba(249,115,22,0.20)', label: 'Niv. 2' },
  3: { accent: 'rgba(255,255,255,0.35)', bg: 'rgba(255,255,255,0.03)', border: 'rgba(255,255,255,0.07)', label: 'Niv. 3' },
}

// ─── TREE NODE ──────────────────────────────────────────────────
// Sur mobile : on abandonne l'indentation récursive illimitée.
// On utilise à la place :
//   - Un indent max de 2 niveaux visuels (≤ 28px sur mobile)
//   - Un badge coloré de profondeur comme repère hiérarchique
//   - Une barre gauche colorée par niveau (au lieu du connecteur horizontal)
const TreeNode = ({ node, level = 0, isMobile = false }) => {
  const [expanded, setExpanded] = useState(level < (isMobile ? 1 : 2))
  if (!node) return null

  const hasChildren = node.children && node.children.length > 0
  const s = LVL[Math.min(level, 3)]

  const initials = node.nom_complet
    ? node.nom_complet.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
    : '?'

  const dateStr = node.date_inscription
    ? new Date(node.date_inscription).toLocaleDateString('fr-FR', {
        day: 'numeric', month: 'short', year: 'numeric'
      })
    : '—'

  // Indentation : plafonnée sur mobile pour éviter le débordement
  const indent = level === 0
    ? 0
    : isMobile
      ? Math.min(level, 2) * 10   // max 20px sur mobile
      : level * 22                 // 22px par niveau sur desktop

  return (
    <div style={{ marginLeft: indent, position: 'relative' }}>

      {/* Barre de connexion verticale gauche sur desktop */}
      {!isMobile && level > 0 && (
        <div style={{
          position: 'absolute',
          left: -13, top: 0, bottom: 0,
          width: 1,
          background: `linear-gradient(to bottom, ${s.accent}30, transparent)`,
          pointerEvents: 'none',
        }} />
      )}

      {/* Nœud */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: isMobile ? 8 : 10,
          marginBottom: 6,
          padding: isMobile ? '8px 10px' : '9px 13px',
          background: s.bg,
          border: `1px solid ${s.border}`,
          // Sur mobile : barre gauche colorée = indicateur de profondeur
          borderLeft: isMobile && level > 0 ? `3px solid ${s.accent}` : `1px solid ${s.border}`,
          borderRadius: 11,
          transition: 'opacity 0.2s',
          animation: 'treeNodeIn 0.25s ease both',
          animationDelay: `${level * 40}ms`,
          overflow: 'hidden',
        }}
      >
        {/* Toggle expand */}
        {hasChildren ? (
          <button
            onClick={() => setExpanded(e => !e)}
            style={{
              width: 20, height: 20, minWidth: 20,
              background: 'rgba(255,255,255,0.05)',
              border: '1px solid rgba(255,255,255,0.09)',
              borderRadius: 5,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer',
              color: 'rgba(255,255,255,0.35)',
              transition: 'all 0.18s',
              flexShrink: 0,
            }}
          >
            <svg width="7" height="7" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" strokeWidth="3"
              style={{ transform: expanded ? 'rotate(90deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }}>
              <path d="M9 18l6-6-6-6"/>
            </svg>
          </button>
        ) : (
          <div style={{ width: 20, minWidth: 20, flexShrink: 0 }} />
        )}

        {/* Avatar */}
        <div style={{
          width: isMobile ? 28 : 32,
          height: isMobile ? 28 : 32,
          minWidth: isMobile ? 28 : 32,
          background: level === 0
            ? 'linear-gradient(135deg, #6C3FC8, #2B6FE8)'
            : s.bg,
          border: `1px solid ${s.border}`,
          borderRadius: 7,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontFamily: 'Syne, sans-serif',
          fontSize: 10, fontWeight: 700,
          color: level === 0 ? '#fff' : s.accent,
          flexShrink: 0,
        }}>
          {initials}
        </div>

        {/* Texte */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{
            fontFamily: 'Syne, sans-serif',
            fontSize: isMobile ? 12 : 13,
            fontWeight: 600,
            color: '#fff',
            whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
          }}>
            {node.nom_complet || 'Membre'}
            {level === 0 && (
              <span style={{ marginLeft: 6, fontSize: 9, fontWeight: 400, color: 'rgba(255,255,255,0.25)' }}>
                (vous)
              </span>
            )}
          </div>
          {!isMobile && (
            <div style={{ fontSize: 10.5, color: 'rgba(255,255,255,0.22)', fontWeight: 300, marginTop: 1 }}>
              Inscrit le {dateStr}
            </div>
          )}
        </div>

        {/* Badge niveau */}
        {level > 0 && (
          <div style={{
            fontSize: 9,
            fontWeight: 700,
            letterSpacing: '0.07em',
            color: s.accent,
            background: s.bg,
            border: `1px solid ${s.border}`,
            borderRadius: 100,
            padding: isMobile ? '2px 7px' : '2px 9px',
            flexShrink: 0,
            whiteSpace: 'nowrap',
          }}>
            {s.label}
          </div>
        )}

        {/* Compteur enfants */}
        {hasChildren && (
          <div style={{
            width: 18, height: 18, flexShrink: 0,
            background: 'rgba(255,255,255,0.05)',
            border: '1px solid rgba(255,255,255,0.09)',
            borderRadius: 100,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 9, fontWeight: 700,
            color: 'rgba(255,255,255,0.35)',
          }}>
            {node.children.length}
          </div>
        )}
      </div>

      {/* Enfants */}
      {expanded && hasChildren && (
        <div style={{
          marginLeft: isMobile ? 6 : 14,
          paddingLeft: isMobile ? 6 : 8,
          borderLeft: `1px solid rgba(255,255,255,0.05)`,
          marginTop: 2,
          marginBottom: 6,
          paddingTop: 2,
        }}>
          {node.children.map(child => (
            <TreeNode key={child.id} node={child} level={level + 1} isMobile={isMobile} />
          ))}
        </div>
      )}
    </div>
  )
}

// ─── REFERRAL TREE (export default) ────────────────────────────
export default function ReferralTree({ tree, loading, error }) {
  const isMobile = useIsMobile(520)

  const totalNodes = (node) => {
    if (!node) return 0
    return 1 + (node.children?.reduce((s, c) => s + totalNodes(c), 0) || 0)
  }
  const total = tree ? totalNodes(tree) - 1 : 0

  // Compteurs par niveau pour le résumé mobile
  const countByLevel = (node, lvl = 0, acc = { 1: 0, 2: 0, 3: 0 }) => {
    if (!node) return acc
    if (lvl > 0 && lvl <= 3) acc[lvl]++
    node.children?.forEach(c => countByLevel(c, lvl + 1, acc))
    return acc
  }
  const levelCounts = tree ? countByLevel(tree) : { 1: 0, 2: 0, 3: 0 }

  return (
    <>
      <style>{TREE_CSS}</style>
      <div className="tr-root">

        {/* Header */}
        <div className="tr-header">
          <div className="tr-header-left">
            <div className="tr-title">Mon réseau</div>
            <div className="tr-subtitle">Arbre de parrainage</div>
          </div>
          <div className="tr-total-badge">
            <span className="tr-total-num">{total}</span>
            <span className="tr-total-lbl">filleul{total !== 1 ? 's' : ''}</span>
          </div>
        </div>

        {/* Barre de résumé par niveau — très utile sur mobile */}
        {total > 0 && (
          <div className="tr-level-bar">
            {[
              { lvl: 1, color: '#2B6FE8', label: 'Direct' },
              { lvl: 2, color: '#F97316', label: 'Indirect' },
              { lvl: 3, color: 'rgba(255,255,255,0.3)', label: 'Niv.3' },
            ].map(({ lvl, color, label }) => (
              <div key={lvl} className="tr-level-pill" style={{ '--lc': color }}>
                <div className="tr-level-pill-dot" style={{ background: color }} />
                <span className="tr-level-pill-count" style={{ color }}>
                  {levelCounts[lvl]}
                </span>
                <span className="tr-level-pill-label">{label}</span>
              </div>
            ))}
          </div>
        )}

        {/* Corps */}
        {loading ? (
          <div className="tr-spinner-wrap">
            <div className="tr-spinner" />
          </div>
        ) : error ? (
          <div className="tr-msg">
            <p style={{ color: 'rgba(239,68,68,0.65)', fontSize: 12 }}>{error}</p>
          </div>
        ) : !tree || !tree.children?.length ? (
          <div className="tr-empty">
            <div className="tr-empty-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
                stroke="rgba(255,255,255,0.13)" strokeWidth="1.5">
                <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/>
                <circle cx="9" cy="7" r="4"/>
                <path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/>
              </svg>
            </div>
            <p className="tr-empty-title">Aucun filleul pour l'instant</p>
            <p className="tr-empty-desc">
              Partagez vos liens d'affiliation pour construire votre réseau.
            </p>
          </div>
        ) : (
          <>
            <div className="tr-body">
              <TreeNode node={tree} level={0} isMobile={isMobile} />
            </div>

            {/* Légende compacte */}
            <div className="tr-legend">
              {[
                { color: '#6C3FC8', label: 'Vous' },
                { color: '#2B6FE8', label: 'Direct' },
                { color: '#F97316', label: 'Indirect' },
              ].map(l => (
                <div key={l.label} className="tr-legend-item">
                  <div className="tr-legend-dot" style={{ background: l.color }} />
                  {l.label}
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </>
  )
}

const TREE_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@600;700;800&family=DM+Sans:wght@300;400;500&display=swap');

  @keyframes treeNodeIn {
    from { opacity: 0; transform: translateX(-5px); }
    to   { opacity: 1; transform: translateX(0); }
  }

  @keyframes trSpin { to { transform: rotate(360deg); } }

  .tr-root {
    font-family: 'DM Sans', sans-serif;
    background: rgba(255,255,255,0.025);
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 16px;
    overflow: hidden;
  }

  /* Header */
  .tr-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 18px 20px 12px;
    border-bottom: 1px solid rgba(255,255,255,0.045);
  }

  .tr-title {
    font-family: 'Syne', sans-serif;
    font-size: clamp(14px, 3.5vw, 16px);
    font-weight: 700;
    color: #fff;
    line-height: 1;
    margin-bottom: 3px;
  }

  .tr-subtitle {
    font-size: 11px;
    color: rgba(255,255,255,0.22);
    font-weight: 300;
  }

  .tr-total-badge {
    display: flex;
    flex-direction: column;
    align-items: center;
    background: rgba(108,63,200,0.1);
    border: 1px solid rgba(108,63,200,0.2);
    border-radius: 10px;
    padding: 8px 14px;
    min-width: 56px;
  }

  .tr-total-num {
    font-family: 'Syne', sans-serif;
    font-size: 20px;
    font-weight: 800;
    color: #fff;
    line-height: 1;
  }

  .tr-total-lbl {
    font-size: 9px;
    font-weight: 600;
    letter-spacing: 0.07em;
    text-transform: uppercase;
    color: rgba(108,63,200,0.7);
    margin-top: 2px;
  }

  /* Level summary bar */
  .tr-level-bar {
    display: flex;
    gap: 6px;
    padding: 10px 20px;
    border-bottom: 1px solid rgba(255,255,255,0.04);
    overflow-x: auto;
    scrollbar-width: none;
  }
  .tr-level-bar::-webkit-scrollbar { display: none; }

  .tr-level-pill {
    display: flex;
    align-items: center;
    gap: 5px;
    padding: 5px 10px;
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(255,255,255,0.06);
    border-radius: 100px;
    flex-shrink: 0;
  }

  .tr-level-pill-dot {
    width: 6px; height: 6px;
    border-radius: 50%;
    opacity: 0.8;
  }

  .tr-level-pill-count {
    font-family: 'Syne', sans-serif;
    font-size: 13px;
    font-weight: 700;
    line-height: 1;
  }

  .tr-level-pill-label {
    font-size: 10px;
    color: rgba(255,255,255,0.28);
    font-weight: 500;
    letter-spacing: 0.03em;
  }

  /* Body */
  .tr-body {
    padding: 14px 16px 16px;
    max-height: 420px;
    overflow-y: auto;
    scrollbar-width: thin;
    scrollbar-color: rgba(108,63,200,0.25) transparent;
    /* Évite les débordements horizontaux sur mobile */
    overflow-x: hidden;
  }
  .tr-body::-webkit-scrollbar { width: 3px; }
  .tr-body::-webkit-scrollbar-thumb { background: rgba(108,63,200,0.25); border-radius: 100px; }

  /* Legend */
  .tr-legend {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    padding: 10px 20px 14px;
    border-top: 1px solid rgba(255,255,255,0.04);
  }

  .tr-legend-item {
    display: flex;
    align-items: center;
    gap: 5px;
    font-size: 10.5px;
    color: rgba(255,255,255,0.22);
  }

  .tr-legend-dot {
    width: 7px; height: 7px;
    border-radius: 2px;
    opacity: 0.7;
  }

  /* Empty */
  .tr-empty {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
    padding: 40px 24px;
    text-align: center;
  }

  .tr-empty-icon {
    width: 50px; height: 50px;
    background: rgba(255,255,255,0.02);
    border: 1px solid rgba(255,255,255,0.05);
    border-radius: 13px;
    display: flex; align-items: center; justify-content: center;
    margin-bottom: 4px;
  }

  .tr-empty-title {
    font-family: 'Syne', sans-serif;
    font-size: 14px;
    font-weight: 600;
    color: rgba(255,255,255,0.3);
  }

  .tr-empty-desc {
    font-size: 11.5px;
    color: rgba(255,255,255,0.18);
    font-weight: 300;
    line-height: 1.5;
    max-width: 220px;
  }

  /* Spinner */
  .tr-spinner-wrap {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 48px;
  }

  .tr-spinner {
    width: 32px; height: 32px;
    border: 2px solid rgba(108,63,200,0.12);
    border-top-color: #6C3FC8;
    border-radius: 50%;
    animation: trSpin 0.75s linear infinite;
  }

  .tr-msg { padding: 32px 20px; text-align: center; }

  /* ── Responsive fine-tuning ─────────────────────────── */

  /* Tablettes : on réduit un peu les paddings */
  @media (max-width: 768px) {
    .tr-header { padding: 16px 16px 10px; }
    .tr-body   { padding: 12px 12px 14px; max-height: 380px; }
    .tr-legend { padding: 10px 16px 12px; }
    .tr-level-bar { padding: 8px 16px; }
  }

  /* Mobile : ultra compact */
  @media (max-width: 520px) {
    .tr-header { padding: 14px 14px 10px; }
    .tr-body   { padding: 10px 10px 12px; max-height: 340px; }
    .tr-level-bar { padding: 8px 14px; gap: 5px; }
    .tr-legend { gap: 8px; padding: 8px 14px 12px; }
    .tr-total-badge { padding: 6px 12px; min-width: 50px; }
    .tr-total-num { font-size: 18px; }
  }
`