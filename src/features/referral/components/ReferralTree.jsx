// ========== BLOC 9 — REFERRAL TREE + SPONSOR INFO ==========
// Charte: Violet #6C3FC8 · Bleu #2B6FE8 · Orange #F97316 · Blanc #FFFFFF

import { useState } from 'react'

// ─── SPONSOR INFO ──────────────────────────────────────────────
export function SponsorInfo({ sponsor }) {
  const initials = sponsor?.nom_complet
    ? sponsor.nom_complet.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
    : '?'

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@600;700;800&family=DM+Sans:wght@300;400;500&display=swap');

        .sponsor-card {
          font-family: 'DM Sans', sans-serif;
          background: rgba(255,255,255,0.03);
          border: 1px solid rgba(255,255,255,0.07);
          border-radius: 16px;
          padding: 22px;
        }

        .sponsor-eyebrow {
          font-size: 10px;
          font-weight: 600;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: rgba(255,255,255,0.25);
          margin-bottom: 14px;
        }

        .sponsor-row {
          display: flex;
          align-items: center;
          gap: 14px;
        }

        .sponsor-avatar {
          width: 52px;
          height: 52px;
          background: linear-gradient(135deg, #2B6FE8, #6C3FC8);
          border-radius: 14px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-family: 'Syne', sans-serif;
          font-size: 18px;
          font-weight: 800;
          color: #fff;
          flex-shrink: 0;
          position: relative;
        }

        .sponsor-online {
          position: absolute;
          bottom: -2px;
          right: -2px;
          width: 12px;
          height: 12px;
          background: #22C55E;
          border-radius: 50%;
          border: 2px solid #0D0A1A;
          box-shadow: 0 0 8px rgba(34,197,94,0.6);
        }

        .sponsor-name {
          font-family: 'Syne', sans-serif;
          font-size: 16px;
          font-weight: 700;
          color: #fff;
          margin-bottom: 3px;
        }

        .sponsor-email {
          font-size: 12px;
          color: rgba(255,255,255,0.3);
          font-weight: 300;
        }

        .sponsor-tip {
          margin-top: 14px;
          display: flex;
          align-items: flex-start;
          gap: 10px;
          background: rgba(43,111,232,0.08);
          border: 1px solid rgba(43,111,232,0.15);
          border-radius: 10px;
          padding: 12px 14px;
        }

        .sponsor-tip-icon {
          width: 20px; height: 20px;
          background: rgba(43,111,232,0.15);
          border-radius: 5px;
          display: flex; align-items: center; justify-content: center;
          flex-shrink: 0;
          margin-top: 1px;
          color: #2B6FE8;
        }

        .sponsor-tip-text {
          font-size: 12px;
          color: rgba(255,255,255,0.4);
          font-weight: 300;
          line-height: 1.5;
        }

        .sponsor-tip-text strong {
          color: rgba(43,111,232,0.8);
          font-weight: 500;
        }

        /* No sponsor */
        .no-sponsor {
          text-align: center;
          padding: 16px 0 8px;
        }

        .no-sponsor-icon {
          width: 48px; height: 48px;
          background: rgba(255,255,255,0.03);
          border: 1px solid rgba(255,255,255,0.06);
          border-radius: 12px;
          display: flex; align-items: center; justify-content: center;
          margin: 0 auto 12px;
        }

        .no-sponsor-title {
          font-family: 'Syne', sans-serif;
          font-size: 14px;
          font-weight: 600;
          color: rgba(255,255,255,0.35);
          margin-bottom: 6px;
        }

        .no-sponsor-desc {
          font-size: 12px;
          color: rgba(255,255,255,0.2);
          font-weight: 300;
          line-height: 1.5;
        }
      `}</style>

      <div className="sponsor-card">
        <div className="sponsor-eyebrow">Mon parrain</div>

        {!sponsor ? (
          <div className="no-sponsor">
            <div className="no-sponsor-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="1.5">
                <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/>
              </svg>
            </div>
            <p className="no-sponsor-title">Aucun parrain</p>
            <p className="no-sponsor-desc">
              Utilisez un lien de parrainage lors de votre inscription pour en avoir un.
            </p>
          </div>
        ) : (
          <>
            <div className="sponsor-row">
              <div className="sponsor-avatar">
                {initials}
                <div className="sponsor-online" />
              </div>
              <div>
                <div className="sponsor-name">{sponsor.nom_complet}</div>
                <div className="sponsor-email">{sponsor.email}</div>
              </div>
            </div>

            <div className="sponsor-tip">
              <div className="sponsor-tip-icon">
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>
                </svg>
              </div>
              <p className="sponsor-tip-text">
                Chaque point que vous gagnez génère également des points pour <strong>{sponsor.nom_complet?.split(' ')[0]}</strong>. C'est ça le réseau.
              </p>
            </div>
          </>
        )}
      </div>
    </>
  )
}


// ─── TREE NODE ─────────────────────────────────────────────────
const LEVEL_STYLES = {
  0: { color: '#fff', bg: 'rgba(108,63,200,0.15)', border: 'rgba(108,63,200,0.35)', accent: '#6C3FC8', label: 'Vous' },
  1: { color: '#fff', bg: 'rgba(43,111,232,0.1)',  border: 'rgba(43,111,232,0.25)',  accent: '#2B6FE8', label: 'Niveau 1' },
  2: { color: '#fff', bg: 'rgba(249,115,22,0.08)', border: 'rgba(249,115,22,0.2)',  accent: '#F97316', label: 'Niveau 2' },
  3: { color: 'rgba(255,255,255,0.6)', bg: 'rgba(255,255,255,0.04)', border: 'rgba(255,255,255,0.08)', accent: 'rgba(255,255,255,0.3)', label: 'Niveau 3' },
}

const TreeNode = ({ node, level = 0 }) => {
  const [expanded, setExpanded] = useState(level < 2)
  if (!node) return null

  const hasChildren = node.children && node.children.length > 0
  const style = LEVEL_STYLES[Math.min(level, 3)]
  const initials = node.nom_complet
    ? node.nom_complet.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
    : '?'

  const dateStr = node.date_inscription
    ? new Date(node.date_inscription).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })
    : '—'

  return (
    <div style={{ marginLeft: level === 0 ? 0 : 24, position: 'relative' }}>
      {/* Connector line from parent */}
      {level > 0 && (
        <div style={{
          position: 'absolute',
          left: -13, top: 19,
          width: 13, height: 1,
          background: 'rgba(255,255,255,0.08)',
        }} />
      )}

      {/* Node row */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        marginBottom: hasChildren && expanded ? 0 : 8,
        padding: '8px 12px',
        background: style.bg,
        border: `1px solid ${style.border}`,
        borderRadius: 12,
        transition: 'all 0.2s',
        cursor: level === 0 ? 'default' : 'pointer',
        animation: `fadeNodeIn 0.3s ease both`,
        animationDelay: `${level * 50}ms`,
      }}>
        {/* Expand toggle */}
        {hasChildren ? (
          <button
            onClick={() => setExpanded(!expanded)}
            style={{
              width: 20, height: 20, flexShrink: 0,
              background: 'rgba(255,255,255,0.06)',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: 5,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer', color: 'rgba(255,255,255,0.4)',
              transition: 'all 0.2s',
            }}
          >
            <svg
              width="8" height="8"
              viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"
              style={{ transform: expanded ? 'rotate(90deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }}
            >
              <path d="M9 18l6-6-6-6"/>
            </svg>
          </button>
        ) : (
          <div style={{ width: 20, flexShrink: 0 }} />
        )}

        {/* Avatar */}
        <div style={{
          width: 32, height: 32, flexShrink: 0,
          background: level === 0
            ? 'linear-gradient(135deg, #6C3FC8, #2B6FE8)'
            : style.bg,
          border: `1px solid ${style.border}`,
          borderRadius: 8,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontFamily: 'Syne, sans-serif',
          fontSize: 11, fontWeight: 700,
          color: level === 0 ? '#fff' : style.accent,
        }}>
          {initials}
        </div>

        {/* Info */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{
            fontFamily: 'Syne, sans-serif',
            fontSize: 13, fontWeight: 600,
            color: style.color,
            whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
          }}>
            {node.nom_complet || 'Membre'}
            {level === 0 && (
              <span style={{ marginLeft: 8, fontSize: 10, fontWeight: 400, color: 'rgba(255,255,255,0.3)' }}>(vous)</span>
            )}
          </div>
          <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.25)', fontWeight: 300, marginTop: 1 }}>
            Inscrit le {dateStr}
          </div>
        </div>

        {/* Level badge */}
        {level > 0 && (
          <div style={{
            flexShrink: 0,
            fontSize: 10, fontWeight: 600,
            letterSpacing: '0.06em',
            color: style.accent,
            background: style.bg,
            border: `1px solid ${style.border}`,
            borderRadius: 100,
            padding: '2px 8px',
          }}>
            Niv. {level}
          </div>
        )}

        {/* Children count badge */}
        {hasChildren && (
          <div style={{
            flexShrink: 0, width: 20, height: 20,
            background: 'rgba(255,255,255,0.06)',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: 100,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 10, fontWeight: 600, color: 'rgba(255,255,255,0.4)',
          }}>
            {node.children.length}
          </div>
        )}
      </div>

      {/* Children */}
      {expanded && hasChildren && (
        <div style={{
          marginLeft: 16,
          paddingLeft: 8,
          borderLeft: '1px solid rgba(255,255,255,0.06)',
          marginTop: 6,
          marginBottom: 8,
          paddingTop: 4,
        }}>
          {node.children.map(child => (
            <TreeNode key={child.id} node={child} level={level + 1} />
          ))}
        </div>
      )}
    </div>
  )
}

// ─── REFERRAL TREE ─────────────────────────────────────────────
export default function ReferralTree({ tree, loading, error }) {
  const totalNodes = (node) => {
    if (!node) return 0
    return 1 + (node.children?.reduce((s, c) => s + totalNodes(c), 0) || 0)
  }
  const total = tree ? totalNodes(tree) - 1 : 0

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@600;700;800&family=DM+Sans:wght@300;400;500&display=swap');

        .tree-root {
          font-family: 'DM Sans', sans-serif;
          background: rgba(255,255,255,0.03);
          border: 1px solid rgba(255,255,255,0.07);
          border-radius: 18px;
          overflow: hidden;
        }

        .tree-header {
          padding: 22px 22px 16px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-bottom: 1px solid rgba(255,255,255,0.05);
          margin-bottom: 4px;
        }

        .tree-title {
          font-family: 'Syne', sans-serif;
          font-size: 16px;
          font-weight: 700;
          color: #fff;
        }

        .tree-subtitle {
          font-size: 12px;
          color: rgba(255,255,255,0.25);
          font-weight: 300;
          margin-top: 2px;
        }

        .tree-network-badge {
          display: flex;
          align-items: center;
          gap: 6px;
          background: rgba(108,63,200,0.1);
          border: 1px solid rgba(108,63,200,0.2);
          border-radius: 100px;
          padding: 6px 14px;
        }

        .tree-network-count {
          font-family: 'Syne', sans-serif;
          font-size: 16px;
          font-weight: 800;
          color: #fff;
          line-height: 1;
        }

        .tree-network-label {
          font-size: 10px;
          font-weight: 500;
          color: rgba(108,63,200,0.7);
          letter-spacing: 0.06em;
          text-transform: uppercase;
        }

        .tree-body {
          padding: 16px 22px 22px;
          max-height: 480px;
          overflow-y: auto;
          scrollbar-width: thin;
          scrollbar-color: rgba(108,63,200,0.3) transparent;
        }

        .tree-body::-webkit-scrollbar { width: 3px; }
        .tree-body::-webkit-scrollbar-track { background: transparent; }
        .tree-body::-webkit-scrollbar-thumb { background: rgba(108,63,200,0.3); border-radius: 100px; }

        @keyframes fadeNodeIn {
          from { opacity: 0; transform: translateX(-6px); }
          to { opacity: 1; transform: translateX(0); }
        }

        .tree-empty {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 48px 24px;
          text-align: center;
          gap: 14px;
        }

        .tree-empty-icon {
          width: 56px; height: 56px;
          background: rgba(255,255,255,0.03);
          border: 1px solid rgba(255,255,255,0.06);
          border-radius: 14px;
          display: flex; align-items: center; justify-content: center;
        }

        .tree-empty-title {
          font-family: 'Syne', sans-serif;
          font-size: 15px;
          font-weight: 600;
          color: rgba(255,255,255,0.35);
          margin-bottom: 4px;
        }

        .tree-empty-desc {
          font-size: 12px;
          color: rgba(255,255,255,0.2);
          font-weight: 300;
          line-height: 1.5;
          max-width: 240px;
        }

        /* Legend */
        .tree-legend {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          padding: 12px 22px 16px;
          border-top: 1px solid rgba(255,255,255,0.04);
        }

        .legend-item {
          display: flex;
          align-items: center;
          gap: 5px;
          font-size: 11px;
          color: rgba(255,255,255,0.25);
        }

        .legend-dot {
          width: 8px; height: 8px;
          border-radius: 2px;
        }

        /* Spinner */
        .tree-spinner {
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 48px;
        }

        .spinner {
          width: 36px; height: 36px;
          border: 2px solid rgba(108,63,200,0.15);
          border-top-color: #6C3FC8;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }

        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>

      <div className="tree-root">
        <div className="tree-header">
          <div>
            <div className="tree-title">Mon réseau de parrainage</div>
            <div className="tree-subtitle">Visualisez votre arbre de filleuls</div>
          </div>
          <div className="tree-network-badge">
            <div>
              <div className="tree-network-count">{total}</div>
              <div className="tree-network-label">filleul{total !== 1 ? 's' : ''}</div>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="tree-spinner">
            <div className="spinner" />
          </div>
        ) : error ? (
          <div style={{ padding: '32px 22px', textAlign: 'center' }}>
            <p style={{ color: 'rgba(239,68,68,0.7)', fontSize: 13 }}>{error}</p>
          </div>
        ) : !tree || !tree.children?.length ? (
          <div className="tree-empty">
            <div className="tree-empty-icon">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="1.5">
                <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/>
                <circle cx="9" cy="7" r="4"/>
                <path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/>
              </svg>
            </div>
            <div>
              <p className="tree-empty-title">Aucun filleul pour l'instant</p>
              <p className="tree-empty-desc">
                Partagez vos liens d'affiliation pour construire votre réseau et commencer à gagner des points.
              </p>
            </div>
          </div>
        ) : (
          <>
            <div className="tree-body">
              <TreeNode node={tree} level={0} />
            </div>

            <div className="tree-legend">
              {[
                { color: '#6C3FC8', label: 'Vous' },
                { color: '#2B6FE8', label: 'Niveau 1 (direct)' },
                { color: '#F97316', label: 'Niveau 2 (indirect)' },
              ].map(l => (
                <div key={l.label} className="legend-item">
                  <div className="legend-dot" style={{ background: l.color, opacity: 0.7 }} />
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