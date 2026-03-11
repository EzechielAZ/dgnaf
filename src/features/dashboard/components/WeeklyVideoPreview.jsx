// ========== WEEKLY VIDEO PREVIEW — Design system Dashboard ==========

import { useState } from 'react'
import { Link } from 'react-router-dom'

// ─── Countdown badge ──────────────────────────────────────────────────────────
const CountdownBadge = ({ dateExpiration }) => {
  const diff    = new Date(dateExpiration) - new Date()
  const days    = Math.max(0, Math.floor(diff / 86400000))
  const hours   = Math.max(0, Math.floor((diff % 86400000) / 3600000))
  const urgent  = days < 2

  return (
    <div className={`wv-countdown ${urgent ? 'wv-countdown-urgent' : 'wv-countdown-ok'}`}>
      <span className="wv-countdown-dot" />
      <span>{days > 0 ? `${days}j ${hours}h` : `${hours}h`}</span>
    </div>
  )
}

// ─── Empty state ──────────────────────────────────────────────────────────────
const EmptyCard = () => (
  <div className="wv-empty">
    <div className="wv-empty-icon">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <polygon points="5 3 19 12 5 21 5 3"/>
      </svg>
    </div>
    <p className="wv-empty-title">Aucune vidéo cette semaine</p>
    <p className="wv-empty-sub">Revenez bientôt.</p>
  </div>
)

// ─── WeeklyVideoPreview ───────────────────────────────────────────────────────
export default function WeeklyVideoPreview({ video }) {
  const [hovered, setHovered] = useState(false)
  const GRAD = `conic-gradient(from var(--angle,0deg), #6C3FC8 0%, #2B6FE8 28%, #6C3FC8 55%, transparent 68%)`

  if (!video) return (
    <>
      <style>{CSS}</style>
      <EmptyCard />
    </>
  )

  const formattedDate = new Date(video.date_expiration)
    .toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })

  return (
    <>
      <style>{CSS}</style>

      <div
        className={`wv-wrap ${hovered ? 'wv-hover' : 'wv-rest'}`}
        style={{ '--grad': GRAD }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        <div className="wv-inner">

          {/* ── Thumbnail ── */}
          <div
            className="wv-thumb"
            style={video.thumbnail_url ? {
              backgroundImage: `url(${video.thumbnail_url})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            } : {}}
          >
            {/* Overlay lisibilité — toujours présent */}
            <div className="wv-thumb-overlay" />

            {/* Grid + glow — seulement sans thumbnail */}
            {!video.thumbnail_url && <>
              <div className="wv-thumb-grid" />
              <div className="wv-thumb-glow" />
            </>}

            {/* Bottom fade */}
            <div className="wv-thumb-fade" />

            {/* Week badge */}
            <div className="wv-badge">
              <span className="wv-badge-dot" />
              <span>Semaine en cours</span>
            </div>

            {/* Duration */}
            {video.duree && (
              <div className="wv-duration">{video.duree}</div>
            )}

            {/* Play */}
            <Link to={`/videos/${video.id}`} className={`wv-play ${hovered ? 'wv-play-active' : ''}`}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <polygon points="5 3 19 12 5 21 5 3"/>
              </svg>
            </Link>
          </div>

          {/* ── Body ── */}
          <div className="wv-body">

            <div className="wv-meta-row">
              <span className="wv-module">{video.module || 'Formation'}</span>
              <CountdownBadge dateExpiration={video.date_expiration} />
            </div>

            <h3 className="wv-title">{video.titre}</h3>

            {video.description && (
              <p className="wv-desc">{video.description}</p>
            )}

            <div className="wv-footer">
              <div className="wv-footer-left">
                <span className="wv-expiry">
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10"/>
                    <polyline points="12 6 12 12 16 14"/>
                  </svg>
                  Jusqu'au {formattedDate}
                </span>
                {video.points_max && (
                  <span className="wv-points">⚡ {video.points_max} pts</span>
                )}
              </div>

              <Link to={`/videos/${video.id}`} className="wv-cta">
                Regarder
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                  <path d="M5 12h14M12 5l7 7-7 7"/>
                </svg>
              </Link>
            </div>

          </div>
        </div>
      </div>
    </>
  )
}

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=Bricolage+Grotesque:opsz,wght@12..96,400;600;700;800&display=swap');

  @property --angle { syntax:'<angle>'; initial-value:0deg; inherits:false; }
  @keyframes wv-spin    { to { --angle: 360deg; } }
  @keyframes wv-pulse   { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:.3;transform:scale(.55)} }
  @keyframes wv-urgent  { 0%,100%{opacity:1} 50%{opacity:.4} }
  @keyframes wv-fade    { from{opacity:0;transform:translateY(7px)} to{opacity:1;transform:translateY(0)} }

  /* ── Wrap states ── */
  .wv-wrap {
    position: relative;
    border-radius: 14px;
    animation: wv-fade 0.4s ease both;
  }

  .wv-rest {
    border: 1px solid rgba(255,255,255,0.07);
    transition: border-color 0.2s;
  }

  .wv-hover {
    padding: 1px; border: none;
    background: var(--grad);
    animation: wv-spin 3s linear infinite;
  }
  .wv-hover::before {
    content: ''; position: absolute; inset: -1px;
    border-radius: inherit;
    background: var(--grad);
    filter: blur(10px); opacity: 0.1; z-index: -1;
    animation: wv-spin 3s linear infinite;
  }

  .wv-inner {
    background: #0C0918;
    border-radius: 13px;
    overflow: hidden;
    font-family: 'Bricolage Grotesque', sans-serif;
  }

  /* ── Thumb ── */
  .wv-thumb {
    position: relative;
    aspect-ratio: 16/9;
    background: #0F0C1E;
    overflow: hidden;
    cursor: pointer;
  }

  .wv-thumb-grid {
    position: absolute; inset: 0;
    background-image:
      linear-gradient(rgba(108,63,200,0.04) 1px, transparent 1px),
      linear-gradient(90deg, rgba(108,63,200,0.04) 1px, transparent 1px);
    background-size: 32px 32px;
    pointer-events: none;
  }

  .wv-thumb-glow {
    position: absolute; inset: 0;
    background: radial-gradient(ellipse at 30% 40%, rgba(108,63,200,0.18), transparent 65%);
    pointer-events: none;
  }

  .wv-thumb-fade {
    position: absolute; inset: 0;
    background: linear-gradient(to bottom, transparent 45%, rgba(12,9,24,0.7) 100%);
    pointer-events: none;
  }

  /* Week badge */
  .wv-badge {
    position: absolute; top: 12px; left: 12px; z-index: 3;
    display: inline-flex; align-items: center; gap: 6px;
    background: rgba(8,6,16,0.72);
    border: 1px solid rgba(108,63,200,0.28);
    border-radius: 5px;
    padding: 4px 10px;
    backdrop-filter: blur(10px);
    font-size: 9.5px; font-weight: 700;
    font-family: 'Space Mono', monospace;
    letter-spacing: 0.07em; text-transform: uppercase;
    color: rgba(255,255,255,0.55);
  }

  .wv-badge-dot {
    width: 5px; height: 5px;
    background: #6C3FC8; border-radius: 50%;
    box-shadow: 0 0 6px rgba(108,63,200,0.9);
    animation: wv-pulse 2s ease infinite;
    flex-shrink: 0;
  }

  /* Duration */
  .wv-duration {
    position: absolute; bottom: 10px; right: 10px; z-index: 3;
    font-family: 'Space Mono', monospace;
    font-size: 9.5px; font-weight: 700;
    color: rgba(255,255,255,0.35);
    background: rgba(8,6,16,0.7);
    border: 1px solid rgba(255,255,255,0.08);
    border-radius: 4px; padding: 2px 7px;
    letter-spacing: 0.04em;
  }

  /* Play */
  .wv-play {
    position: absolute; top: 50%; left: 50%;
    transform: translate(-50%, -50%);
    width: 48px; height: 48px;
    background: rgba(255,255,255,0.06);
    border: 1px solid rgba(255,255,255,0.12);
    border-radius: 50%;
    display: flex; align-items: center; justify-content: center;
    color: rgba(255,255,255,0.5);
    backdrop-filter: blur(8px);
    z-index: 2;
    transition: all 0.2s;
    padding-left: 2px;
  }
  .wv-play-active {
    background: #6C3FC8;
    border-color: #6C3FC8;
    color: #fff;
    box-shadow: 0 0 28px rgba(108,63,200,0.45);
    transform: translate(-50%, -50%) scale(1.07);
  }

  /* ── Body ── */
  .wv-body { padding: 16px 18px 18px; }

  .wv-meta-row {
    display: flex; align-items: center; justify-content: space-between;
    gap: 10px; margin-bottom: 10px;
  }

  .wv-module {
    font-size: 9.5px; font-weight: 700;
    font-family: 'Space Mono', monospace;
    letter-spacing: 0.08em; text-transform: uppercase;
    color: #6C3FC8;
  }

  /* Countdown */
  .wv-countdown {
    display: inline-flex; align-items: center; gap: 5px;
    border-radius: 4px; padding: 3px 8px;
    font-size: 9.5px; font-weight: 700;
    font-family: 'Space Mono', monospace;
    letter-spacing: 0.04em;
  }
  .wv-countdown-ok     { color:#4ADE80; background:rgba(74,222,128,0.07);  border:1px solid rgba(74,222,128,0.14); }
  .wv-countdown-urgent { color:#F97316; background:rgba(249,115,22,0.07); border:1px solid rgba(249,115,22,0.15); }

  .wv-countdown-dot {
    width: 5px; height: 5px; border-radius: 50%; flex-shrink: 0;
  }
  .wv-countdown-ok     .wv-countdown-dot { background:#4ADE80; box-shadow:0 0 5px rgba(74,222,128,0.8); animation:wv-pulse 2s ease infinite; }
  .wv-countdown-urgent .wv-countdown-dot { background:#F97316; box-shadow:0 0 5px rgba(249,115,22,0.8); animation:wv-urgent 1.4s ease infinite; }

  .wv-title {
    font-size: 14px; font-weight: 800;
    color: #fff; letter-spacing: -0.02em; line-height: 1.3;
    margin-bottom: 7px;
    display: -webkit-box; -webkit-line-clamp: 2;
    -webkit-box-orient: vertical; overflow: hidden;
  }

  .wv-desc {
    font-size: 11.5px; font-weight: 400;
    color: rgba(255,255,255,0.22);
    line-height: 1.5; margin-bottom: 14px;
    display: -webkit-box; -webkit-line-clamp: 2;
    -webkit-box-orient: vertical; overflow: hidden;
  }

  /* Footer */
  .wv-footer {
    display: flex; align-items: center;
    justify-content: space-between; gap: 10px;
  }

  .wv-footer-left {
    display: flex; align-items: center; gap: 8px; flex-wrap: wrap;
    min-width: 0;
  }

  .wv-expiry {
    display: inline-flex; align-items: center; gap: 4px;
    font-size: 10px; font-family: 'Space Mono', monospace;
    color: rgba(255,255,255,0.18); letter-spacing: 0.03em;
    white-space: nowrap;
  }

  .wv-points {
    font-size: 10px; font-weight: 700;
    font-family: 'Space Mono', monospace;
    color: #F97316;
    background: rgba(249,115,22,0.07);
    border: 1px solid rgba(249,115,22,0.14);
    border-radius: 4px; padding: 2px 7px;
    letter-spacing: 0.03em; white-space: nowrap;
  }

  .wv-cta {
    display: inline-flex; align-items: center; gap: 6px;
    padding: 7px 14px;
    background: linear-gradient(135deg, #6C3FC8, #2B6FE8);
    color: #fff; text-decoration: none;
    border-radius: 7px;
    font-size: 11.5px; font-weight: 700;
    letter-spacing: 0.01em;
    transition: filter 0.15s;
    white-space: nowrap; flex-shrink: 0;
  }
  .wv-cta:hover { filter: brightness(1.1); }

  /* ── Empty ── */
  .wv-empty {
    background: #0C0918;
    border: 1px solid rgba(255,255,255,0.06);
    border-radius: 14px;
    padding: 32px 24px;
    display: flex; flex-direction: column;
    align-items: center; justify-content: center;
    gap: 10px; text-align: center;
    min-height: 200px;
  }

  .wv-empty-icon {
    width: 40px; height: 40px;
    background: rgba(108,63,200,0.07);
    border: 1px solid rgba(108,63,200,0.14);
    border-radius: 10px;
    display: flex; align-items: center; justify-content: center;
    color: rgba(108,63,200,0.45);
    margin-bottom: 4px;
  }

  .wv-empty-title {
    font-size: 12.5px; font-weight: 700;
    color: rgba(255,255,255,0.3);
    letter-spacing: -0.01em;
  }

  .wv-empty-sub {
    font-size: 10.5px; font-family: 'Space Mono', monospace;
    color: rgba(255,255,255,0.14); letter-spacing: 0.03em;
  }
`