// ========== VIDEO CARD — Design system Dashboard ==========

import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

const TYPE_CONFIG = {
  permanente:           { label: 'Permanente',    color: '#2B6FE8', bg: 'rgba(43,111,232,0.08)',  border: 'rgba(43,111,232,0.18)',  icon: '◈' },
  hebdomadaire:         { label: 'Cette semaine', color: '#6C3FC8', bg: 'rgba(108,63,200,0.08)', border: 'rgba(108,63,200,0.18)', icon: '◷' },
  presentation_produit: { label: 'Produit',       color: '#F97316', bg: 'rgba(249,115,22,0.08)',  border: 'rgba(249,115,22,0.18)',  icon: '◉' },
  marketing_affilie:    { label: 'Marketing',     color: '#A78BFA', bg: 'rgba(167,139,250,0.08)', border: 'rgba(167,139,250,0.18)', icon: '◎' },
}

// ── Format countdown "Dans Xj Yh" / "Dans Yh" ──────────────
function formatCountdown(unlocksAt) {
  if (!unlocksAt) return null
  const diff = new Date(unlocksAt) - new Date()
  if (diff <= 0) return 'Maintenant'
  const days = Math.floor(diff / 86400000)
  const hours = Math.floor((diff % 86400000) / 3600000)
  if (days > 0) return `Dans ${days}j ${hours}h`
  return `Dans ${hours}h`
}

export default function VideoCard({ video }) {
  const [hovered, setHovered] = useState(false)
  const navigate = useNavigate()

  const cfg = TYPE_CONFIG[video.type] || {
    label: video.type,
    color: 'rgba(255,255,255,0.4)',
    bg: 'rgba(255,255,255,0.04)',
    border: 'rgba(255,255,255,0.08)',
    icon: '▷',
  }
  const watched = video.alreadyWatched
  const GRAD = `conic-gradient(from var(--angle,0deg), ${cfg.color} 0%, ${cfg.color}88 30%, ${cfg.color} 55%, transparent 68%)`

  // ── État séquentiel ─────────────────────────────────────
  const seq = video.sequence
  const isLocked = !!(seq && !seq.unlocked)
  const isTimerPending = isLocked && seq.reason === 'timer_pending'
  const isOrderBlocked = isLocked && seq.reason === 'previous_not_watched'

  const handleCardClick = () => {
    if (isLocked) return
    navigate(`/video-rewards/play/${video.id}`)
  }

  return (
    <>
      <style>{CARD_CSS}</style>
      <div
        className={`vc-wrap ${hovered ? 'vc-hover' : 'vc-rest'} ${watched ? 'vc-watched-card' : ''} ${isLocked ? 'vc-locked-card' : 'vc-clickable'}`}
        style={{ '--grad': GRAD, '--accent': cfg.color }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onClick={handleCardClick}
      >
        <div className="vc-inner">

          {/* Thumbnail */}
          <div
            className="vc-thumb"
            style={video.thumbnail_url ? {
              backgroundImage: `url(${video.thumbnail_url})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            } : {}}
          >
            <div className="vc-thumb-overlay" />
            {!video.thumbnail_url && <div className="vc-thumb-glow" />}

            <div className="vc-play">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <path d="M8 5v14l11-7z"/>
              </svg>
            </div>

            {watched && (
              <div className="vc-watched-overlay">
                <span className="vc-watched-check">✓</span>
              </div>
            )}

            {/* ── Lock overlay ── */}
            {isLocked && (
              <div className="vc-lock-overlay">
                <span className="vc-lock-icon">
                  {isTimerPending ? '⏱' : '🔒'}
                </span>
              </div>
            )}

            <div className="vc-duration">{video.duree || '—:——'}</div>
          </div>

          {/* Body */}
          <div className="vc-body">
            <div className="vc-meta-row">
              <span className="vc-badge" style={{ color: cfg.color, background: cfg.bg, border: `1px solid ${cfg.border}` }}>
                {cfg.icon} {cfg.label}
              </span>
              {watched && <span className="vc-seen">✓ Vue</span>}
              {isLocked && !watched && <span className="vc-locked-label">Verrouillée</span>}
            </div>

            <h3 className="vc-title">{video.titre}</h3>

            {video.description && (
              <p className="vc-desc">{video.description}</p>
            )}

            {video.type === 'hebdomadaire' && video.date_expiration && (
              <p className="vc-expiry">
                <span className="vc-expiry-dot" />
                Expire le {new Date(video.date_expiration).toLocaleDateString('fr-FR')}
              </p>
            )}

            {/* CTA */}
            {isLocked ? (
              <div className="vc-cta vc-cta-locked">
                <span>
                  {isTimerPending
                    ? `Débloque ${formatCountdown(seq.unlocks_at)}`
                    : isOrderBlocked
                      ? 'Voir la précédente d\'abord'
                      : 'Verrouillée'}
                </span>
              </div>
            ) : (
              <Link
                to={watched ? '#' : `/videos/${video.id}`}
                className={`vc-cta ${watched ? 'vc-cta-watched' : 'vc-cta-active'}`}
                onClick={e => { e.stopPropagation(); watched && e.preventDefault() }}
              >
                {watched ? (
                  <>
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <path d="M20 6L9 17l-5-5"/>
                    </svg>
                    Déjà regardée
                  </>
                ) : (
                  <>
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M8 5v14l11-7z"/>
                    </svg>
                    Regarder
                  </>
                )}
              </Link>
            )}
          </div>
        </div>
      </div>
    </>
  )
}

const CARD_CSS = `
  @property --angle {
    syntax: '<angle>';
    initial-value: 0deg;
    inherits: false;
  }
  @keyframes vc-spin { to { --angle: 360deg; } }
  @keyframes vc-fade { from{opacity:0;transform:translateY(6px)} to{opacity:1;transform:translateY(0)} }

  .vc-clickable { cursor: pointer; }
  .vc-watched-card { cursor: default; }
  .vc-locked-card { cursor: not-allowed; }

  .vc-rest {
    border-radius: 14px;
    border: 1px solid rgba(255,255,255,0.07);
    background: transparent;
    transition: border-color 0.2s;
    animation: vc-fade 0.35s ease both;
  }

  .vc-hover {
    border-radius: 14px;
    padding: 1px;
    border: none;
    background: var(--grad);
    animation: vc-spin 3s linear infinite;
  }

  .vc-hover::before {
    content: '';
    position: absolute; inset: -1px;
    border-radius: inherit;
    background: var(--grad);
    filter: blur(10px);
    opacity: 0.1;
    z-index: -1;
    animation: vc-spin 3s linear infinite;
  }

  .vc-wrap { position: relative; }

  .vc-inner {
    background: #0C0918;
    border-radius: 13px;
    overflow: hidden;
    height: 100%;
    display: flex;
    flex-direction: column;
  }

  /* Locked : désature légèrement la carte */
  .vc-locked-card .vc-inner {
    opacity: 0.92;
  }

  /* Thumbnail */
  .vc-thumb {
    position: relative;
    aspect-ratio: 16/9;
    background: #100D1E;
    overflow: hidden;
    flex-shrink: 0;
  }

  .vc-thumb-overlay {
    position: absolute; inset: 0;
    background: linear-gradient(to bottom, rgba(8,6,16,0.15) 0%, rgba(8,6,16,0.5) 100%);
    pointer-events: none;
    z-index: 1;
  }

  .vc-thumb-glow {
    position: absolute; inset: 0;
    background: radial-gradient(ellipse at 80% 20%, var(--accent), transparent 65%);
    opacity: 0.06;
    pointer-events: none;
  }

  .vc-play {
    position: absolute; inset: 0;
    display: flex; align-items: center; justify-content: center;
    color: rgba(255,255,255,0.5);
    transition: color 0.2s;
    z-index: 2;
  }
  .vc-hover .vc-play { color: rgba(255,255,255,0.9); }

  .vc-watched-overlay {
    position: absolute; inset: 0;
    background: rgba(8,6,16,0.55);
    display: flex; align-items: center; justify-content: center;
    z-index: 2;
  }
  .vc-watched-check {
    width: 32px; height: 32px;
    background: rgba(34,197,94,0.12);
    border: 1px solid rgba(34,197,94,0.25);
    border-radius: 50%;
    display: flex; align-items: center; justify-content: center;
    color: #4ADE80;
    font-size: 14px;
  }

  /* ── Lock overlay ── */
  .vc-lock-overlay {
    position: absolute; inset: 0;
    background: rgba(8,6,16,0.75);
    backdrop-filter: blur(2px);
    -webkit-backdrop-filter: blur(2px);
    display: grid; place-items: center;
    z-index: 3;
  }
  .vc-lock-icon {
    font-size: 24px;
    opacity: 0.85;
    filter: drop-shadow(0 2px 8px rgba(0,0,0,0.6));
  }

  .vc-duration {
    position: absolute; bottom: 8px; right: 10px;
    font-size: 9px; font-weight: 700;
    font-family: 'Space Mono', monospace;
    color: rgba(255,255,255,0.7);
    letter-spacing: 0.05em;
    z-index: 4;
    background: rgba(8,6,16,0.55);
    padding: 2px 6px;
    border-radius: 4px;
  }

  /* Body */
  .vc-body {
    padding: 16px 16px 18px;
    display: flex; flex-direction: column; gap: 8px;
    flex: 1;
  }

  .vc-meta-row {
    display: flex; align-items: center; justify-content: space-between; gap: 8px;
  }

  .vc-badge {
    font-size: 9.5px; font-weight: 600;
    font-family: 'Space Mono', monospace;
    letter-spacing: 0.04em;
    border-radius: 4px;
    padding: 3px 8px;
    white-space: nowrap;
  }

  .vc-seen {
    font-size: 9.5px; font-weight: 600;
    color: #4ADE80;
    font-family: 'Space Mono', monospace;
    letter-spacing: 0.04em;
  }

  .vc-locked-label {
    font-size: 9.5px; font-weight: 600;
    color: rgba(255,255,255,0.35);
    font-family: 'Space Mono', monospace;
    letter-spacing: 0.04em;
  }

  .vc-title {
    font-family: 'Bricolage Grotesque', sans-serif;
    font-size: 13.5px; font-weight: 700;
    color: #fff;
    letter-spacing: -0.015em;
    line-height: 1.35;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  .vc-desc {
    font-size: 11.5px;
    color: rgba(255,255,255,0.22);
    line-height: 1.5;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
    font-family: 'DM Sans', sans-serif;
  }

  .vc-expiry {
    display: flex; align-items: center; gap: 5px;
    font-size: 9.5px;
    color: rgba(249,115,22,0.55);
    font-family: 'Space Mono', monospace;
    letter-spacing: 0.03em;
    margin-top: 2px;
  }

  .vc-expiry-dot {
    width: 4px; height: 4px;
    background: rgba(249,115,22,0.6);
    border-radius: 50%;
    flex-shrink: 0;
  }

  .vc-cta {
    display: inline-flex; align-items: center; gap: 6px;
    padding: 7px 14px;
    border-radius: 7px;
    font-size: 11px; font-weight: 600;
    font-family: 'Bricolage Grotesque', sans-serif;
    text-decoration: none;
    letter-spacing: 0.01em;
    transition: all 0.15s;
    margin-top: auto;
    align-self: flex-start;
  }

  .vc-cta-active {
    background: var(--accent);
    color: #fff;
    border: 1px solid transparent;
    opacity: 0.9;
  }
  .vc-cta-active:hover { opacity: 1; filter: brightness(1.1); }

  .vc-cta-watched {
    background: rgba(255,255,255,0.04);
    border: 1px solid rgba(255,255,255,0.07);
    color: rgba(255,255,255,0.25);
    cursor: not-allowed;
  }

  /* ── CTA locked ── */
  .vc-cta-locked {
    background: rgba(255,255,255,0.04);
    border: 1px solid rgba(255,255,255,0.07);
    color: rgba(255,255,255,0.35);
    cursor: not-allowed;
    font-family: 'Space Mono', monospace;
    font-size: 10px;
  }

  /* ── Mobile ── */
  @media (max-width: 640px) {
    .vc-thumb        { aspect-ratio: 16/8; }
    .vc-body         { padding: 10px 12px 12px; gap: 5px; }
    .vc-title        { font-size: 12px; -webkit-line-clamp: 2; }
    .vc-desc         { font-size: 10.5px; -webkit-line-clamp: 1; }
    .vc-meta-row     { display: none; }
    .vc-cta          { display: none; }
    .vc-watched-overlay { display: none; }
    .vc-lock-overlay { backdrop-filter: none; -webkit-backdrop-filter: none; }
    .vc-lock-icon    { font-size: 20px; }
  }
`