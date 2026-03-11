import React, { useState } from 'react'
import { formatDistanceToNow } from 'date-fns'
import { fr } from 'date-fns/locale'

// ─── GLOW CARD (copié du dashboard) ─────────────────────────────────────
const GlowCard = ({ color = 'violet', children, className = '', style = {} }) => {
  const [hov, setHov] = useState(false)

  return (
    <div
      className={`gc-base gc-${color} ${hov ? 'gc-hover' : 'gc-rest'} ${className}`}
      style={style}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
    >
      {children}
    </div>
  )
}

// ─── ICONS SVG (grises, style dashboard) ───────────────────────────────
const IconDirect = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
    <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/>
    <path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/>
  </svg>
)

const IconIndirect = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
    <circle cx="12" cy="5" r="2"/><circle cx="5" cy="19" r="2"/><circle cx="19" cy="19" r="2"/>
    <line x1="12" y1="7" x2="5" y2="17"/><line x1="12" y1="7" x2="19" y2="17"/>
  </svg>
)

const IconLevel3 = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
    <circle cx="12" cy="5" r="2"/><circle cx="5" cy="19" r="2"/><circle cx="19" cy="19" r="2"/>
    <line x1="12" y1="7" x2="5" y2="17"/><line x1="12" y1="7" x2="19" y2="17"/>
    <line x1="8" y1="13" x2="16" y2="13"/>
  </svg>
)

const IconTotal = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
    <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
  </svg>
)

const IconPoints = ({ type }) => {
  if (type === 'direct') return <IconDirect />
  if (type === 'indirect') return <IconIndirect />
  return <IconTotal />
}

// ─── STAT CARD ─────────────────────────────────────────────────────────
const StatCard = ({ label, value, icon, color, index }) => {
  const colorMap = {
    violet: { accent: '#6C3FC8', bg: 'rgba(108,63,200,0.08)', border: 'rgba(108,63,200,0.18)' },
    blue:   { accent: '#2B6FE8', bg: 'rgba(43,111,232,0.08)', border: 'rgba(43,111,232,0.18)' },
    orange: { accent: '#F97316', bg: 'rgba(249,115,22,0.08)', border: 'rgba(249,115,22,0.18)' },
    white:  { accent: '#fff',    bg: 'rgba(255,255,255,0.04)', border: 'rgba(255,255,255,0.08)' },
  }
  const cfg = colorMap[color] || colorMap.violet

  return (
    <GlowCard color={color} style={{ animationDelay: `${index * 60}ms` }}>
      <div className="rs-stat-inner" style={{ '--accent': cfg.accent }}>
        <div className="rs-stat-top">
          <span className="rs-stat-icon" style={{ color: cfg.accent, borderColor: cfg.border, background: cfg.bg }}>
            {icon}
          </span>
        </div>
        <div className="rs-stat-value">{value}</div>
        <div className="rs-stat-label">{label}</div>
        <div className="rs-stat-bar" />
      </div>
    </GlowCard>
  )
}

// ─── ACTIVITY ROW (pour points et filleuls récents) ────────────────────
const ActivityRow = ({ icon, title, subtitle, value, date, isPoints = true }) => {
  let timeAgo = ''
  try {
    timeAgo = formatDistanceToNow(new Date(date), { addSuffix: true, locale: fr })
  } catch {
    timeAgo = '—'
  }

  return (
    <div className="rs-activity-row">
      <div className="rs-activity-icon">{icon}</div>
      <div className="rs-activity-content">
        <div className="rs-activity-title">{title}</div>
        <div className="rs-activity-subtitle">{subtitle} · {timeAgo}</div>
      </div>
      {isPoints ? (
        <div className="rs-activity-points">
          <span className="rs-activity-points-value">+{value}</span>
          <span className="rs-activity-points-unit">pts</span>
        </div>
      ) : (
        <div className="rs-activity-badge">Nouveau</div>
      )}
    </div>
  )
}

// ─── MAIN COMPONENT ────────────────────────────────────────────────────
export default function ReferralStats({ stats }) {
  if (!stats) return null

  const statCards = [
    { label: 'Filleuls directs', value: stats.counts?.level1 || 0, icon: <IconDirect />, color: 'violet' },
    { label: 'Filleuls indirects', value: stats.counts?.level2 || 0, icon: <IconIndirect />, color: 'blue' },
    { label: 'Niveau 3+', value: stats.counts?.level3 || 0, icon: <IconLevel3 />, color: 'orange' },
    { label: 'Total', value: stats.counts?.total || 0, icon: <IconTotal />, color: 'white' },
  ]

  const hasPoints = stats.points && stats.points.length > 0
  const hasRecent = stats.recent && stats.recent.length > 0

  return (
    <>
      <style>{REFERRAL_STATS_CSS}</style>
      <div className="rs-root">
        {/* Header */}
        <div className="rs-header">
          <h2 className="rs-title">Statistiques de parrainage</h2>
          <div className="rs-header-right">
            <span className="rs-live" />
            <span className="rs-update">Mis à jour en temps réel</span>
          </div>
        </div>

        {/* Stat cards */}
        <div className="rs-stats-grid">
          {statCards.map((card, i) => (
            <StatCard key={i} {...card} index={i} />
          ))}
        </div>

        {/* Deux colonnes pour les activités */}
        {(hasPoints || hasRecent) && (
          <div className="rs-activity-grid">
            {/* Points récents */}
            {hasPoints && (
              <GlowCard color="subtle" className="rs-panel">
                <div className="rs-panel-header">
                  <h3 className="rs-panel-title">
                    <span className="rs-panel-icon">⚡</span>
                    Derniers points de parrainage
                  </h3>
                  <span className="rs-panel-badge">{stats.points.length} transaction(s)</span>
                </div>
                <div className="rs-activity-list">
                  {stats.points.slice(0, 5).map((point, idx) => (
                    <ActivityRow
                      key={idx}
                      icon={<IconPoints type={point.categorie} />}
                      title={point.categorie === 'direct' ? 'Parrainage direct' : 'Parrainage indirect'}
                      subtitle={`Par ${point.user?.nom_complet || 'un membre'}`}
                      value={point.montant}
                      date={point.date}
                      isPoints={true}
                    />
                  ))}
                </div>
              </GlowCard>
            )}

            {/* Filleuls récents */}
            {hasRecent && (
              <GlowCard color="subtle" className="rs-panel">
                <div className="rs-panel-header">
                  <h3 className="rs-panel-title">
                    <span className="rs-panel-icon">🎉</span>
                    Derniers filleuls inscrits
                  </h3>
                  <span className="rs-panel-badge">{stats.recent.length} nouveau(x)</span>
                </div>
                <div className="rs-activity-list">
                  {stats.recent.map((ref, idx) => (
                    <ActivityRow
                      key={idx}
                      icon={<span style={{ fontSize: 18 }}>🎯</span>}
                      title={ref.filleul?.nom_complet || 'Nouveau membre'}
                      subtitle="Inscription"
                      value=""
                      date={ref.date_creation}
                      isPoints={false}
                    />
                  ))}
                </div>
              </GlowCard>
            )}
          </div>
        )}

        {/* Empty state */}
        {!hasPoints && !hasRecent && (
          <GlowCard color="subtle" className="rs-empty">
            <div className="rs-empty-icon">🌱</div>
            <p className="rs-empty-title">Aucune activité récente</p>
            <p className="rs-empty-text">
              Les statistiques apparaîtront ici quand vos filleuls commenceront à regarder des vidéos.
            </p>
          </GlowCard>
        )}
      </div>
    </>
  )
}

const REFERRAL_STATS_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=Bricolage+Grotesque:opsz,wght@12..96,400;500;600;700;800&display=swap');

  @property --gc-angle { syntax: '<angle>'; initial-value: 0deg; inherits: false; }
  @keyframes gc-spin { to { --gc-angle: 360deg; } }
  @keyframes fade-up { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
  @keyframes pulse-dot { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:.3;transform:scale(.55)} }

  .gc-base { position: relative; border-radius: 14px; cursor: pointer; }
  .gc-rest { border: 1px solid rgba(255,255,255,0.08); transition: border-color 0.2s; }
  .gc-hover { padding: 1px; border: none; }
  .gc-hover::after {
    content: ''; position: absolute; inset: 0;
    border-radius: inherit;
    animation: gc-spin 3s linear infinite;
    z-index: 0;
  }
  .gc-hover.gc-violet::after { background: conic-gradient(from var(--gc-angle), #6C3FC8 0%, #2B6FE8 28%, #6C3FC8 55%, transparent 68%); }
  .gc-hover.gc-blue::after   { background: conic-gradient(from var(--gc-angle), #2B6FE8 0%, #00D4FF 28%, #2B6FE8 55%, transparent 68%); }
  .gc-hover.gc-orange::after { background: conic-gradient(from var(--gc-angle), #F97316 0%, #FBBF24 28%, #F97316 55%, transparent 68%); }
  .gc-hover.gc-white::after  { background: conic-gradient(from var(--gc-angle), rgba(255,255,255,.65) 0%, rgba(255,255,255,.2) 28%, rgba(255,255,255,.65) 55%, transparent 68%); }
  .gc-hover.gc-subtle::after { background: conic-gradient(from var(--gc-angle), rgba(108,63,200,.5) 0%, rgba(43,111,232,.28) 35%, rgba(108,63,200,.5) 55%, transparent 70%); }

  .gc-hover::before {
    content: ''; position: absolute; inset: -1px;
    border-radius: inherit;
    filter: blur(10px); opacity: 0.09; z-index: -1;
    animation: gc-spin 3s linear infinite;
  }
  .gc-hover > * { position: relative; z-index: 1; }

  .rs-root {
    font-family: 'Bricolage Grotesque', sans-serif;
    background: transparent;
    color: #fff;
    animation: fade-up 0.4s ease;
  }

  /* Header */
  .rs-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 18px;
    padding: 0 4px;
  }

  .rs-title {
    font-size: 15px;
    font-weight: 700;
    color: #fff;
    letter-spacing: -0.01em;
  }

  .rs-header-right {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .rs-live {
    width: 6px;
    height: 6px;
    background: #22C55E;
    border-radius: 50%;
    box-shadow: 0 0 6px rgba(34,197,94,0.8);
    animation: pulse-dot 2s ease infinite;
  }

  .rs-update {
    font-size: 9.5px;
    font-family: 'Space Mono', monospace;
    color: rgba(255,255,255,0.25);
    letter-spacing: 0.03em;
  }

  /* Stats grid */
  .rs-stats-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 10px;
    margin-bottom: 16px;
  }

  .rs-stat-inner {
    background: #0C0918;
    border-radius: 13px;
    padding: 20px 18px;
    height: 100%;
    position: relative;
    overflow: hidden;
  }

  .rs-stat-inner::before {
    content: '';
    position: absolute;
    top: 0;
    right: 0;
    width: 60px;
    height: 60px;
    background: radial-gradient(circle at top right, var(--accent), transparent 70%);
    opacity: 0.06;
    pointer-events: none;
  }

  .rs-stat-top { margin-bottom: 14px; }

  .rs-stat-icon {
    width: 36px;
    height: 36px;
    border-radius: 8px;
    border: 1px solid;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: box-shadow 0.2s;
  }

  .gc-hover .rs-stat-icon {
    box-shadow: 0 0 12px color-mix(in srgb, var(--accent) 30%, transparent);
  }

  .rs-stat-value {
    font-size: 30px;
    font-weight: 800;
    color: #fff;
    letter-spacing: -0.04em;
    line-height: 1;
    margin-bottom: 6px;
  }

  .rs-stat-label {
    font-size: 10px;
    color: rgba(255,255,255,0.22);
    font-weight: 500;
    letter-spacing: 0.07em;
    text-transform: uppercase;
    margin-bottom: 14px;
  }

  .rs-stat-bar {
    height: 1px;
    background: rgba(255,255,255,0.12);
    border-radius: 2px;
  }

  /* Activity grid */
  .rs-activity-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
    margin-top: 12px;
  }

  .rs-panel {
    background: #0C0918;
    border-radius: 13px;
    overflow: hidden;
  }

  .rs-panel-header {
    padding: 18px 20px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-bottom: 1px solid rgba(255,255,255,0.04);
  }

  .rs-panel-title {
    font-size: 13px;
    font-weight: 600;
    color: #fff;
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .rs-panel-icon {
    font-size: 16px;
    opacity: 0.6;
  }

  .rs-panel-badge {
    font-size: 9px;
    font-weight: 700;
    font-family: 'Space Mono', monospace;
    letter-spacing: 0.06em;
    color: rgba(255,255,255,0.3);
    background: rgba(255,255,255,0.04);
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 4px;
    padding: 2px 8px;
  }

  .rs-activity-list {
    padding: 8px 4px;
  }

  .rs-activity-row {
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 12px 16px;
    border-radius: 10px;
    transition: background 0.15s;
  }
  .rs-activity-row:hover {
    background: rgba(255,255,255,0.02);
  }

  .rs-activity-icon {
    width: 36px;
    height: 36px;
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(255,255,255,0.06);
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: rgba(255,255,255,0.45);
    flex-shrink: 0;
  }

  .rs-activity-content {
    flex: 1;
    min-width: 0;
  }

  .rs-activity-title {
    font-size: 12.5px;
    font-weight: 600;
    color: #fff;
    margin-bottom: 2px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .rs-activity-subtitle {
    font-size: 10px;
    color: rgba(255,255,255,0.25);
    font-family: 'Space Mono', monospace;
  }

  .rs-activity-points {
    background: rgba(34,197,94,0.08);
    border: 1px solid rgba(34,197,94,0.12);
    border-radius: 20px;
    padding: 4px 10px;
    display: flex;
    align-items: baseline;
    gap: 4px;
    flex-shrink: 0;
  }

  .rs-activity-points-value {
    font-size: 13px;
    font-weight: 700;
    color: #22C55E;
  }

  .rs-activity-points-unit {
    font-size: 9px;
    color: rgba(34,197,94,0.6);
    font-weight: 500;
  }

  .rs-activity-badge {
    font-size: 9px;
    font-weight: 600;
    font-family: 'Space Mono', monospace;
    color: rgba(249,115,22,0.8);
    background: rgba(249,115,22,0.08);
    border: 1px solid rgba(249,115,22,0.15);
    border-radius: 4px;
    padding: 3px 8px;
    flex-shrink: 0;
  }

  /* Empty state */
  .rs-empty {
    background: #0C0918;
    padding: 40px 24px;
    text-align: center;
    margin-top: 16px;
  }

  .rs-empty-icon {
    font-size: 40px;
    margin-bottom: 16px;
    opacity: 0.4;
  }

  .rs-empty-title {
    font-size: 15px;
    font-weight: 600;
    color: #fff;
    margin-bottom: 6px;
  }

  .rs-empty-text {
    font-size: 11px;
    color: rgba(255,255,255,0.25);
    max-width: 280px;
    margin: 0 auto;
    line-height: 1.5;
  }

  /* Responsive */
  @media (max-width: 1024px) {
    .rs-stats-grid { grid-template-columns: repeat(2, 1fr); }
  }
  @media (max-width: 768px) {
    .rs-activity-grid { grid-template-columns: 1fr; }
    .rs-header { flex-direction: column; align-items: flex-start; gap: 8px; }
  }
  @media (max-width: 480px) {
    .rs-stats-grid { grid-template-columns: 1fr; }
  }
`