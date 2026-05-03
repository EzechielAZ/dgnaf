// ========== COMMISSIONS SUMMARY — Design system Dashboard ==========

import { useState } from 'react'

const LEVEL_CONFIG = {
  1: { label: 'Direct', color: '#2B6FE8', bg: 'rgba(43,111,232,0.08)', border: 'rgba(43,111,232,0.16)', icon: '⇢' },
  2: { label: 'Indirect', color: '#6C3FC8', bg: 'rgba(108,63,200,0.08)', border: 'rgba(108,63,200,0.16)', icon: '⇢⇢' },
}


// ─── Stat card ────────────────────────────────────────────────────────────────
function CommStat({ label, value, color, accent, index, ratio = 0 }) {
  const [hovered, setHovered] = useState(false)
  const GRAD = `conic-gradient(from var(--angle,0deg), ${accent} 0%, ${accent}88 30%, ${accent} 55%, transparent 68%)`

  return (
    <div
      className={`cs-wrap ${hovered ? 'cs-hover' : 'cs-rest'}`}
      style={{ '--grad': GRAD, '--accent': accent, animationDelay: `${index * 80}ms` }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="cs-inner">
        <div className="cs-inner-glow" />
        <div className="cs-label">{label}</div>
        <div className="cs-value">
          {(value || 0).toLocaleString()}
          <span className="cs-currency">FCFA</span>
        </div>
        <div className="cs-bar">
          <div className="cs-bar-fill" style={{ width: `${ratio}%` }} />
        </div>
      </div>
    </div>
  )
}

// ─── Commission row ───────────────────────────────────────────────────────────
function CommRow({ comm }) {
  const cfg = LEVEL_CONFIG[comm.niveau] || LEVEL_CONFIG[1]
  return (
    <div className="cr-row">
      <div className="cr-left">
        <span className="cr-level-badge" style={{ color: cfg.color, background: cfg.bg, border: `1px solid ${cfg.border}` }}>
          {cfg.icon} {cfg.label}
        </span>
        <div>
          <p className="cr-product">{comm.order_item?.product?.nom || '—'}</p>
          <p className="cr-date">{new Date(comm.date_calcul).toLocaleDateString('fr-FR')}</p>
        </div>
      </div>
      <div className="cr-amount">+{(comm.montant || 0).toLocaleString()} FCFA</div>
    </div>
  )
}

// ─── CommissionsSummary ───────────────────────────────────────────────────────
export default function CommissionsSummary({ commissions }) {
  if (!commissions || !commissions.totals) return null
  const { totals } = commissions
  const ratio1 = totals.total > 0 ? (totals.niveau1 / totals.total) * 100 : 0
  const ratio2 = totals.total > 0 ? (totals.niveau2 / totals.total) * 100 : 0

  return (
    <>
      <style>{CSS}</style>
      <div className="cm-root">

        {/* Stats grid */}
        <div className="cm-stats">
          <CommStat index={0} label="Niveau 1 — Direct" value={totals.niveau1} accent="#2B6FE8" ratio={ratio1} />
          <CommStat index={1} label="Niveau 2 — Indirect" value={totals.niveau2} accent="#6C3FC8" ratio={ratio2} />
          <CommStat index={2} label="Total commissions" value={totals.total} accent="#F97316" ratio={100} />
        </div>

        {/* History */}
        {commissions.list?.length > 0 && (
          <div className="cm-history">
            <div className="cm-history-head">
              <span className="cm-history-title">Dernières commissions</span>
              <span className="cm-history-count">{Math.min(commissions.list.length, 5)} / {commissions.list.length}</span>
            </div>
            <div className="cm-history-list">
              {commissions.list.slice(0, 5).map(comm => (
                <CommRow key={comm.id} comm={comm} />
              ))}
            </div>
          </div>
        )}

      </div>
    </>
  )
}

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=Bricolage+Grotesque:opsz,wght@12..96,400;600;700;800&display=swap');

  @property --angle { syntax:'<angle>'; initial-value:0deg; inherits:false; }
  @keyframes cs-spin { to { --angle: 360deg; } }
  @keyframes cs-fade { from{opacity:0;transform:translateY(7px)} to{opacity:1;transform:translateY(0)} }

  .cm-root {
    font-family: 'Bricolage Grotesque', sans-serif;
    display: flex; flex-direction: column; gap: 14px;
  }

  /* ── Stat cards ── */
  .cm-stats {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 10px;
  }

  .cs-wrap {
    position: relative;
    animation: cs-fade 0.35s ease both;
    cursor: default;
  }

  .cs-rest {
    border-radius: 14px;
    border: 1px solid rgba(255,255,255,0.07);
    transition: border-color 0.2s;
  }

  .cs-hover {
    border-radius: 14px;
    padding: 1px; border: none;
    background: var(--grad);
    animation: cs-spin 3s linear infinite;
  }
  .cs-hover::before {
    content: ''; position: absolute; inset: -1px;
    border-radius: inherit;
    background: var(--grad);
    filter: blur(10px); opacity: 0.1; z-index: -1;
    animation: cs-spin 3s linear infinite;
  }

  .cs-inner {
    background: #0C0918;
    border-radius: 13px;
    padding: 20px 18px;
    position: relative; overflow: hidden;
    height: 100%;
  }

  .cs-inner-glow {
    position: absolute; top: 0; right: 0;
    width: 70px; height: 70px;
    background: radial-gradient(circle at top right, var(--accent), transparent 70%);
    opacity: 0.06; pointer-events: none;
  }

  .cs-label {
    font-size: 10px; font-weight: 700;
    font-family: 'Space Mono', monospace;
    letter-spacing: 0.07em; text-transform: uppercase;
    color: rgba(255,255,255,0.24);
    margin-bottom: 10px;
  }

  .cs-value {
    font-size: 28px; font-weight: 800;
    color: #fff; letter-spacing: -0.04em; line-height: 1;
    margin-bottom: 14px;
  }

  .cs-currency {
    font-size: 10px; font-weight: 400;
    color: var(--accent);
    font-family: 'Space Mono', monospace;
    margin-left: 5px; vertical-align: super;
    letter-spacing: 0.05em;
  }

  .cs-bar {
    height: 1.5px; background: rgba(255,255,255,0.05);
    border-radius: 2px; overflow: hidden;
  }
  .cs-bar-fill {
  height: 100%;
  background: linear-gradient(90deg, var(--accent), transparent);
  border-radius: 2px;
  transition: width 0.6s ease;  /* ✅ animation fluide */
  }

  /* ── History ── */
  .cm-history {
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 14px;
    overflow: hidden;
    background: #0C0918;
  }

  .cm-history-head {
    display: flex; align-items: center; justify-content: space-between;
    padding: 16px 20px;
    border-bottom: 1px solid rgba(255,255,255,0.04);
  }

  .cm-history-title {
    font-size: 13px; font-weight: 700;
    color: #fff; letter-spacing: -0.01em;
  }

  .cm-history-count {
    font-size: 9.5px; font-weight: 600;
    font-family: 'Space Mono', monospace;
    color: rgba(255,255,255,0.2);
    background: rgba(255,255,255,0.04);
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 4px; padding: 2px 8px;
    letter-spacing: 0.05em;
  }

  .cm-history-list { padding: 8px 0; }

  /* ── Commission row ── */
  .cr-row {
    display: flex; align-items: center;
    justify-content: space-between;
    padding: 10px 20px; gap: 12px;
    transition: background 0.15s;
  }
  .cr-row:hover { background: rgba(255,255,255,0.02); }

  .cr-left {
    display: flex; align-items: center; gap: 12px;
    min-width: 0;
  }

  .cr-level-badge {
    font-size: 9px; font-weight: 700;
    font-family: 'Space Mono', monospace;
    letter-spacing: 0.04em;
    border-radius: 4px; padding: 3px 8px;
    white-space: nowrap; flex-shrink: 0;
  }

  .cr-product {
    font-size: 12px; font-weight: 600;
    color: rgba(255,255,255,0.75);
    white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    max-width: 240px;
  }

  .cr-date {
    font-size: 10px;
    font-family: 'Space Mono', monospace;
    color: rgba(255,255,255,0.18);
    letter-spacing: 0.03em;
    margin-top: 2px;
  }

  .cr-amount {
    font-size: 13px; font-weight: 800;
    font-family: 'Space Mono', monospace;
    color: #4ADE80;
    letter-spacing: -0.01em;
    white-space: nowrap; flex-shrink: 0;
  }

  @media (max-width: 768px) {
    .cm-stats { grid-template-columns: 1fr; }
    .cr-product { max-width: 140px; }
  }
`