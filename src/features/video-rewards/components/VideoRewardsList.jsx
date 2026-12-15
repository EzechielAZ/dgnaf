// features/video-rewards/components/VideoRewardsList.jsx
import React from 'react'
import { Play, Trophy, Clock, Film, AlertCircle } from 'lucide-react'

// ─── Helpers ──────────────────────────────────────────────────────────────────
function formatDuration(seconds) {
  const s = Math.max(0, Math.floor(seconds || 0))
  const m = Math.floor(s / 60)
  const r = s % 60
  return `${m}:${String(r).padStart(2, '0')}`
}

// ─── SKELETON ─────────────────────────────────────────────────────────────────
const ListSkeleton = () => (
  <div className="vr-grid">
    {Array.from({ length: 6 }).map((_, i) => (
      <div key={i} className="vr-skeleton" style={{ animationDelay: `${i * 60}ms` }}>
        <div className="vr-skeleton-thumb" />
        <div className="vr-skeleton-content">
          <div className="vr-skeleton-line vr-skeleton-line--title" />
          <div className="vr-skeleton-line vr-skeleton-line--title-sm" />
          <div className="vr-skeleton-line vr-skeleton-line--desc" />
          <div className="vr-skeleton-line vr-skeleton-line--meta" />
        </div>
      </div>
    ))}
    <style>{SKELETON_CSS}</style>
  </div>
)

const SKELETON_CSS = `
  .vr-grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: 20px;
  }
  @media (min-width: 640px) { .vr-grid { grid-template-columns: repeat(2, 1fr); } }
  @media (min-width: 1024px) { .vr-grid { grid-template-columns: repeat(3, 1fr); gap: 24px; } }

  .vr-skeleton {
    background: var(--surface-0, #FFFFFF);
    border: 1px solid var(--border-subtle, #F1F5F9);
    border-radius: var(--radius-xl, 14px);
    overflow: hidden;
    animation: vr-skel-pulse 1.5s ease-in-out infinite;
  }
  .vr-skeleton-thumb {
    aspect-ratio: 16 / 9;
    background: var(--surface-2, #F1F5F9);
  }
  .vr-skeleton-content {
    padding: 16px;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .vr-skeleton-line {
    height: 10px;
    background: var(--surface-2, #F1F5F9);
    border-radius: var(--radius-xs, 4px);
  }
  .vr-skeleton-line--title    { width: 85%; height: 14px; }
  .vr-skeleton-line--title-sm { width: 55%; height: 14px; }
  .vr-skeleton-line--desc     { width: 70%; margin-top: 4px; }
  .vr-skeleton-line--meta     { width: 40%; height: 9px; margin-top: 6px; }

  @keyframes vr-skel-pulse {
    0%, 100% { opacity: 1; }
    50%      { opacity: 0.55; }
  }
  @media (prefers-reduced-motion: reduce) {
    .vr-skeleton { animation: none; }
  }
`

// ─── EMPTY / ERROR ────────────────────────────────────────────────────────────
const EmptyState = () => (
  <div className="vr-state">
    <div className="vr-state-icon">
      <Film size={26} strokeWidth={1.4} />
    </div>
    <p className="vr-state-title">Aucune vidéo disponible</p>
    <p className="vr-state-sub">
      De nouveaux contenus sont ajoutés régulièrement. Revenez bientôt pour continuer à accumuler des points.
    </p>
    <style>{STATE_CSS}</style>
  </div>
)

const ErrorState = ({ message }) => (
  <div className="vr-state">
    <div className="vr-state-icon vr-state-icon--danger">
      <AlertCircle size={26} strokeWidth={1.6} />
    </div>
    <p className="vr-state-title">Impossible de charger les vidéos</p>
    <p className="vr-state-sub">{message || 'Réessayez dans quelques instants.'}</p>
    <style>{STATE_CSS}</style>
  </div>
)

const STATE_CSS = `
  .vr-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    padding: 80px 24px;
    gap: 12px;
  }
  .vr-state-icon {
    width: 64px; height: 64px;
    display: flex; align-items: center; justify-content: center;
    background: var(--surface-1, #F8FAFC);
    border: 1px solid var(--border-subtle, #F1F5F9);
    border-radius: var(--radius-xl, 14px);
    color: var(--text-tertiary, #94A3B8);
    margin-bottom: 4px;
  }
  .vr-state-icon--danger {
    background: var(--danger-soft, #FEF2F2);
    border-color: rgba(185, 28, 28, 0.14);
    color: var(--danger, #B91C1C);
  }
  .vr-state-title {
    font-size: 15px;
    font-weight: 700;
    color: var(--text-strong, #0F172A);
    letter-spacing: -0.01em;
  }
  .vr-state-sub {
    font-size: 13px;
    line-height: 1.6;
    color: var(--text-tertiary, #94A3B8);
    max-width: 360px;
  }
`

// ─── CARTE VIDÉO ──────────────────────────────────────────────────────────────
const VideoCard = ({ video, progress = 0, onClick, index = 0 }) => {
  const totalSec   = Math.max(0, Math.floor(video.duration || 0))
  const watchedSec = Math.max(0, Math.min(progress, totalSec))
  const watchPct   = totalSec > 0 ? Math.min(100, (watchedSec / totalSec) * 100) : 0
  const isCompleted = watchPct >= 95
  const hasProgress = watchedSec > 0

  const pointsEarned  = Math.floor(watchedSec / 10)
  const pointsPotential = Math.floor(totalSec / 10)

  return (
    <article
      className="vr-card"
      onClick={() => onClick(video)}
      style={{ animationDelay: `${Math.min(index * 40, 400)}ms` }}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onClick(video)
        }
      }}
    >
      {/* Thumbnail */}
      <div className="vr-card-thumb">
        {video.thumbnail_url ? (
          <img src={video.thumbnail_url} alt="" loading="lazy" />
        ) : (
          <div className="vr-thumb-placeholder">
            <Play size={22} strokeWidth={1.8} fill="currentColor" />
          </div>
        )}

        {/* Badges */}
        {isCompleted && (
          <span className="vr-badge vr-badge--completed">
            <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
            Complété
          </span>
        )}

        {pointsPotential > 0 && (
          <span className="vr-badge vr-badge--points">
            <Trophy size={10} strokeWidth={2.2} />
            {pointsPotential} pts
          </span>
        )}

        {/* Play hover */}
        <div className="vr-play" aria-hidden="true">
          <Play size={18} strokeWidth={2} fill="currentColor" />
        </div>

        {/* Progress bar (bottom of thumb) */}
        {hasProgress && (
          <div className="vr-card-progress" aria-hidden="true">
            <div
              className={`vr-card-progress-fill${isCompleted ? ' vr-card-progress-fill--done' : ''}`}
              style={{ width: `${watchPct}%` }}
            />
          </div>
        )}
      </div>

      {/* Contenu */}
      <div className="vr-card-content">
        <h3 className="vr-card-title">{video.titre}</h3>

        {video.description && (
          <p className="vr-card-desc">{video.description}</p>
        )}

        <div className="vr-card-meta">
          <span className="vr-card-meta-duration">
            <Clock size={10} strokeWidth={2} />
            {formatDuration(totalSec)}
          </span>

          {hasProgress && (
            <span className="vr-card-meta-earned">
              {pointsEarned} pts gagnés
            </span>
          )}
        </div>
      </div>
    </article>
  )
}

// ─── COMPOSANT PRINCIPAL ──────────────────────────────────────────────────────
export default function VideoRewardsList({ videos, watchProgress = {}, loading, error, onSelectVideo }) {
  if (loading) return <ListSkeleton />
  if (error)   return <ErrorState message={error} />
  if (!videos || videos.length === 0) return <EmptyState />

  return (
    <div className="vr-list">
      <div className="vr-list-header">
        <span className="vr-list-count">
          {videos.length} vidéo{videos.length !== 1 ? 's' : ''}
        </span>
      </div>

      <div className="vr-grid">
        {videos.map((video, index) => (
          <VideoCard
            key={video.id}
            video={video}
            progress={watchProgress[video.id]?.progress || 0}
            onClick={onSelectVideo}
            index={index}
          />
        ))}
      </div>

      <style>{CSS}</style>
    </div>
  )
}

// ─── CSS ──────────────────────────────────────────────────────────────────────
const CSS = `
  /* ── Grid ───────────────────────────────────────────────────────────── */
  .vr-grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: 20px;
  }
  @media (min-width: 640px) {
    .vr-grid { grid-template-columns: repeat(2, 1fr); }
  }
  @media (min-width: 1024px) {
    .vr-grid { grid-template-columns: repeat(3, 1fr); gap: 24px; }
  }

  /* ── Header de liste ────────────────────────────────────────────────── */
  .vr-list-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 18px;
  }
  .vr-list-count {
    font-family: var(--font-mono, 'Space Mono'), monospace;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--text-tertiary, #94A3B8);
  }

  /* ── Carte ──────────────────────────────────────────────────────────── */
  .vr-card {
    display: flex;
    flex-direction: column;
    background: var(--surface-0, #FFFFFF);
    border: 1px solid var(--border-subtle, #F1F5F9);
    border-radius: var(--radius-xl, 14px);
    overflow: hidden;
    cursor: pointer;
    transition:
      border-color var(--duration-base, 200ms) var(--ease-out, cubic-bezier(0.16,1,0.3,1)),
      box-shadow var(--duration-base, 200ms) var(--ease-out, cubic-bezier(0.16,1,0.3,1)),
      transform var(--duration-base, 200ms) var(--ease-out, cubic-bezier(0.16,1,0.3,1));
    animation: vr-card-in 0.45s var(--ease-out, cubic-bezier(0.16,1,0.3,1)) both;
    outline: none;
  }
  .vr-card:hover {
    border-color: var(--border-default, #E2E8F0);
    box-shadow:
      0 12px 32px -12px rgba(15, 23, 42, 0.14),
      0 4px 12px -4px rgba(15, 23, 42, 0.08);
    transform: translateY(-3px);
  }
  .vr-card:active {
    transform: translateY(-1px);
    box-shadow:
      0 4px 12px -4px rgba(15, 23, 42, 0.10);
  }
  .vr-card:focus-visible {
    box-shadow: var(--shadow-focus, 0 0 0 3px rgba(108, 63, 200, 0.18));
  }

  @keyframes vr-card-in {
    from { opacity: 0; transform: translateY(12px); }
    to   { opacity: 1; transform: translateY(0); }
  }

  /* ── Thumbnail ──────────────────────────────────────────────────────── */
  .vr-card-thumb {
    position: relative;
    aspect-ratio: 16 / 9;
    background: var(--surface-2, #F1F5F9);
    overflow: hidden;
  }
  .vr-card-thumb img {
    width: 100%; height: 100%;
    object-fit: cover;
    transition: transform 0.5s var(--ease-out, cubic-bezier(0.16,1,0.3,1));
  }
  .vr-card:hover .vr-card-thumb img {
    transform: scale(1.04);
  }

  .vr-thumb-placeholder {
    width: 100%; height: 100%;
    display: flex; align-items: center; justify-content: center;
    background: linear-gradient(135deg, var(--brand-violet, #6C3FC8) 0%, var(--brand-blue, #2B6FE8) 100%);
    color: rgba(255, 255, 255, 0.9);
  }

  /* ── Badges ─────────────────────────────────────────────────────────── */
  .vr-badge {
    position: absolute;
    top: 10px;
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 4px 9px;
    border-radius: var(--radius-full, 9999px);
    font-family: var(--font-sans, 'Bricolage Grotesque'), sans-serif;
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 0.015em;
    line-height: 1.4;
    backdrop-filter: blur(10px);
    -webkit-backdrop-filter: blur(10px);
    z-index: 2;
    white-space: nowrap;
  }
  .vr-badge--completed {
    left: 10px;
    background: rgba(240, 253, 244, 0.95);
    color: var(--success, #15803D);
    border: 1px solid rgba(21, 128, 61, 0.18);
  }
  .vr-badge--points {
    right: 10px;
    background: rgba(255, 244, 236, 0.95);
    color: var(--brand-orange, #EA580C);
    border: 1px solid rgba(234, 88, 12, 0.18);
  }

  /* ── Play hover overlay ─────────────────────────────────────────────── */
  .vr-play {
    position: absolute;
    top: 50%; left: 50%;
    transform: translate(-50%, -50%) scale(0.85);
    width: 48px; height: 48px;
    display: flex; align-items: center; justify-content: center;
    background: rgba(255, 255, 255, 0.96);
    border-radius: 50%;
    color: var(--text-strong, #0F172A);
    box-shadow: 0 8px 28px rgba(15, 23, 42, 0.28);
    opacity: 0;
    transition: all 0.25s var(--ease-out, cubic-bezier(0.16,1,0.3,1));
    z-index: 3;
    padding-left: 2px;
    backdrop-filter: blur(8px);
    -webkit-backdrop-filter: blur(8px);
  }
  .vr-card:hover .vr-play {
    opacity: 1;
    transform: translate(-50%, -50%) scale(1);
  }

  /* ── Progress bar ───────────────────────────────────────────────────── */
  .vr-card-progress {
    position: absolute;
    bottom: 0; left: 0; right: 0;
    height: 3px;
    background: rgba(15, 23, 42, 0.35);
    backdrop-filter: blur(4px);
    -webkit-backdrop-filter: blur(4px);
    z-index: 2;
  }
  .vr-card-progress-fill {
    height: 100%;
    background: var(--brand-violet, #6C3FC8);
    border-radius: 0 var(--radius-full, 9999px) var(--radius-full, 9999px) 0;
    transition: width 0.6s var(--ease-out, cubic-bezier(0.16,1,0.3,1));
  }
  .vr-card-progress-fill--done {
    background: var(--success, #15803D);
  }

  /* ── Contenu ────────────────────────────────────────────────────────── */
  .vr-card-content {
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding: 14px 16px 16px;
  }

  .vr-card-title {
    font-family: var(--font-sans, 'Bricolage Grotesque'), sans-serif;
    font-size: 14.5px;
    font-weight: 700;
    line-height: 1.35;
    letter-spacing: -0.012em;
    color: var(--text-strong, #0F172A);
    margin: 0;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  .vr-card-desc {
    font-size: 12px;
    font-weight: 400;
    line-height: 1.55;
    color: var(--text-tertiary, #94A3B8);
    margin: 0;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  .vr-card-meta {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin-top: 6px;
    padding-top: 10px;
    border-top: 1px solid var(--border-subtle, #F1F5F9);
    font-size: 11px;
  }

  .vr-card-meta-duration {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-family: var(--font-mono, 'Space Mono'), monospace;
    font-size: 10.5px;
    font-weight: 500;
    letter-spacing: 0.02em;
    color: var(--text-tertiary, #94A3B8);
  }

  .vr-card-meta-earned {
    font-family: var(--font-mono, 'Space Mono'), monospace;
    font-size: 10.5px;
    font-weight: 700;
    letter-spacing: 0.02em;
    color: var(--brand-orange, #EA580C);
    white-space: nowrap;
  }

  @media (prefers-reduced-motion: reduce) {
    .vr-card { animation: none; }
    .vr-card-thumb img,
    .vr-play,
    .vr-card-progress-fill { transition: none; }
    .vr-card:hover { transform: none; }
    .vr-card:hover .vr-card-thumb img { transform: none; }
  }
`