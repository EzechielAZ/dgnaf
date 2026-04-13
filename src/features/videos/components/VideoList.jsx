// ========== VIDEO LIST — Design system Dashboard ==========
// Carrousel horizontal pour les hebdomadaires (cartes larges)
// Titres de section avec ligne grise accolée et centrée verticalement

import { useRef } from 'react'
import Skeleton, { SkeletonTheme } from 'react-loading-skeleton'
import 'react-loading-skeleton/dist/skeleton.css'
import VideoCard from './VideoCard'

// ─── Skeleton theme ───────────────────────────────────────────────────────────
const SK = ({ children }) => (
  <SkeletonTheme baseColor="#0D0A1A" highlightColor="#181428" borderRadius={6} duration={1.8}>
    {children}
  </SkeletonTheme>
)

// ─── Skeleton card (grille) ───────────────────────────────────────────────────
function VideoCardSkeleton({ delay = 0, horizontal = false }) {
  return (
    <div className={`vl-sk-card ${horizontal ? 'vl-sk-card--horizontal' : ''}`} style={{ animationDelay: `${delay}ms` }}>
      <div className="vl-sk-thumb">
        <Skeleton height="100%" borderRadius={0} />
      </div>
      <div className="vl-sk-body">
        <div className="vl-sk-meta">
          <Skeleton width={56} height={16} borderRadius={3} />
          <Skeleton width={28} height={9} />
        </div>
        <Skeleton width="88%" height={12} style={{ marginTop: 2 }} />
        <Skeleton width="62%" height={12} />
        <Skeleton width="78%" height={9} style={{ marginTop: 2 }} />
        <div className="vl-sk-cta">
          <Skeleton width={80} height={26} borderRadius={6} style={{ marginTop: 4 }} />
        </div>
      </div>
    </div>
  )
}

// ─── Titre de section avec ligne grise centrée verticalement ──────────────────
function SectionTitleWithLine({ label, count }) {
  return (
    <div className="vl-section-title-wrapper">
      <div className="vl-section-title-box">
        <span className="vl-section-label">
          {label}
          {count !== undefined && <span className="vl-section-count">{count}</span>}
        </span>
      </div>
      <div className="vl-section-line" aria-hidden="true" />
    </div>
  )
}

// ─── Composant carrousel horizontal ───────────────────────────────────────────
function HorizontalScroll({ videos, title }) {
  const scrollRef = useRef(null)

  if (!videos || videos.length === 0) return null

  const handleScroll = (direction) => {
    if (scrollRef.current) {
      const scrollAmount = direction === 'left' ? -360 : 360
      scrollRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' })
    }
  }

  return (
    <section className="vl-section vl-section--carousel">
      <div className="vl-carousel-header">
        <SectionTitleWithLine label={title} count={videos.length} />
        <div className="vl-carousel-nav">
          <button className="vl-carousel-btn" onClick={() => handleScroll('left')} aria-label="Précédent">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>
          <button className="vl-carousel-btn" onClick={() => handleScroll('right')} aria-label="Suivant">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="M9 18l6-6-6-6" />
            </svg>
          </button>
        </div>
      </div>
      <div className="vl-carousel-track" ref={scrollRef}>
        {videos.map((video, idx) => (
          <div key={video.id} className="vl-carousel-item" style={{ animationDelay: `${idx * 35}ms` }}>
            <VideoCard video={video} />
          </div>
        ))}
      </div>
    </section>
  )
}

// ─── VideoList principal ──────────────────────────────────────────────────────
export default function VideoList({ videos, loading, error }) {

  if (loading) {
    return (
      <SK>
        <style>{LIST_CSS}</style>
        <div className="vl-root">
          {/* Skeleton carrousel */}
          <div className="vl-section vl-section--carousel">
            <div className="vl-carousel-header">
              <SectionTitleWithLine label="Cette semaine" count={3} />
            </div>
            <div className="vl-carousel-track" style={{ display: 'flex', gap: '20px' }}>
              {[...Array(3)].map((_, i) => (
                <div key={i} style={{ minWidth: '280px', flex: '0 0 auto' }}>
                  <VideoCardSkeleton horizontal delay={i * 40} />
                </div>
              ))}
            </div>
          </div>
          {/* Grille skeleton */}
          <div className="vl-grid">
            {[...Array(6)].map((_, i) => (
              <VideoCardSkeleton key={i} delay={i * 40} />
            ))}
          </div>
        </div>
      </SK>
    )
  }

  if (error) {
    return (
      <>
        <style>{LIST_CSS}</style>
        <div className="vl-state-box vl-state-error">
          <span className="vl-state-icon">!</span>
          <p className="vl-state-text">{error}</p>
        </div>
      </>
    )
  }

  if (!videos || videos.length === 0) {
    return (
      <>
        <style>{LIST_CSS}</style>
        <div className="vl-state-box vl-state-empty">
          <span className="vl-state-icon vl-state-icon--play">▷</span>
          <p className="vl-state-text">AUCUNE VIDÉO DISPONIBLE</p>
        </div>
      </>
    )
  }

  // Hebdomadaires : non regardées en premier, puis date décroissante
  const weeklyVideos = videos
    .filter(v => v.type === 'hebdomadaire')
    .sort((a, b) => {
      if (a.alreadyWatched === b.alreadyWatched) {
        return new Date(b.date_publication) - new Date(a.date_publication)
      }
      return a.alreadyWatched ? 1 : -1
    })

  const permanentVideos = videos.filter(v => v.type === 'permanente')
  const otherVideos = videos.filter(v => !['hebdomadaire', 'permanente'].includes(v.type))

  return (
    <>
      <style>{LIST_CSS}</style>
      <div className="vl-root">
        {/* Carrousel hebdomadaire */}
        {weeklyVideos.length > 0 && (
          <HorizontalScroll videos={weeklyVideos} title="Cette semaine" />
        )}

        {/* Permanentes en grille */}
        {permanentVideos.length > 0 && (
          <section className="vl-section">
            <SectionTitleWithLine label="Permanentes" count={permanentVideos.length} />
            <div className="vl-grid">
              {permanentVideos.map((v, i) => (
                <div key={v.id} className="vl-card-wrap" style={{ animationDelay: `${i * 35}ms` }}>
                  <VideoCard video={v} />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Autres en grille */}
        {otherVideos.length > 0 && (
          <section className="vl-section">
            <SectionTitleWithLine label="Autres" count={otherVideos.length} />
            <div className="vl-grid">
              {otherVideos.map((v, i) => (
                <div key={v.id} className="vl-card-wrap" style={{ animationDelay: `${i * 35}ms` }}>
                  <VideoCard video={v} />
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  )
}

// ─── CSS complet ─────────────────────────────────────────────────────────────
const LIST_CSS = `
  @keyframes vl-fade-up {
    from { opacity: 0; transform: translateY(10px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @keyframes vl-sk-pulse {
    from { opacity: 1; }
    to   { opacity: 0.4; }
  }

  /* ── Root ── */
  .vl-root {
    display: flex;
    flex-direction: column;
    gap: 28px;
    margin-top: 0;
  }

  .vl-section {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  /* ── Titre de section avec ligne centrée ── */
  .vl-section-title-wrapper {
    display: flex;
    align-items: center;
    width: 100%;
  }
  .vl-section-title-box {
    flex-shrink: 0;
    display: flex;
    align-items: center;
    line-height: 0;
  }
  .vl-section-label {
    font-family: 'Space Mono', monospace;
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 0.1em;
    color: rgba(255,255,255,0.3);
    text-transform: uppercase;
    background: rgba(255,255,255,0.02);
    padding: 4px 10px;
    border: 1px solid rgba(255,255,255,0.06);
    border-radius: 0;
    white-space: nowrap;
    line-height: 1;
    display: inline-flex;
    align-items: center;
  }
  .vl-section-count {
    margin-left: 6px;
    font-size: 8px;
    color: rgba(255,255,255,0.25);
    background: rgba(255,255,255,0.03);
    padding: 1px 5px;
    border-radius: 0;
    line-height: 1;
  }
  .vl-section-line {
    flex: 1;
    height: 1px;
    background: #2a2a2a;
    margin-left: 0;
    transform: translateY(0.5px);
  }

  /* ── Carrousel ── */
  .vl-section--carousel {
    gap: 8px;
  }
  .vl-carousel-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 8px;
  }
  .vl-carousel-nav {
    display: flex;
    gap: 6px;
  }
  .vl-carousel-btn {
    width: 28px;
    height: 28px;
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(255,255,255,0.08);
    border-radius: 7px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    color: rgba(255,255,255,0.35);
    transition: all 0.15s;
  }
  .vl-carousel-btn:hover {
    background: rgba(255,255,255,0.08);
    color: #fff;
    border-color: rgba(255,255,255,0.15);
  }
  .vl-carousel-track {
    display: flex;
    gap: 20px;
    overflow-x: auto;
    scroll-behavior: smooth;
    padding-bottom: 8px;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: none;
    -ms-overflow-style: none;
  }
  .vl-carousel-track::-webkit-scrollbar {
    display: none;
  }

  /* Cartes réelles du carrousel (320px) */
  .vl-carousel-item {
    min-width: 320px;
    max-width: 320px;
    flex: 0 0 auto;
    animation: vl-fade-up 0.35s ease both;
    transition: transform 0.2s ease, filter 0.2s;
  }
  .vl-carousel-item:hover {
    transform: translateY(-2px);
    filter: drop-shadow(0 8px 20px rgba(108,63,200,0.2));
  }

  /* Forcer la carte vidéo à respecter les bonnes proportions */
  .vl-carousel-item .vc-inner {
    height: 100%;
    display: flex;
    flex-direction: column;
  }
  .vl-carousel-item .vc-thumb {
    position: relative;
    width: 100%;
    padding-top: 56%; /* 16/9 */
    overflow: hidden;
  }
  .vl-carousel-item .vc-thumb > * {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  .vl-carousel-item .vc-body {
    flex: 1;
    display: flex;
    flex-direction: column;
  }

  /* Rétablir la position de la durée (bas à droite) */
  .vc-duration {
    position: absolute;
    bottom: 8px;
    right: 10px;
    z-index: 3;
    background: rgba(8,6,16,0.55);
    padding: 2px 6px;
    border-radius: 4px;
    font-size: 9px;
    font-weight: 700;
    font-family: 'Space Mono', monospace;
    color: rgba(255,255,255,0.7);
    letter-spacing: 0.05em;
  }

  /* ── Grille standard ── */
  .vl-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 12px;
  }
  .vl-card-wrap {
    animation: vl-fade-up 0.35s ease both;
  }

  /* ── États (erreur / vide) ── */
  .vl-state-box {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
    padding: 56px 24px;
    border-radius: 14px;
    text-align: center;
  }
  .vl-state-error {
    border: 1px solid rgba(239,68,68,0.1);
    background: rgba(239,68,68,0.03);
  }
  .vl-state-empty {
    border: 1px solid rgba(255,255,255,0.05);
    background: rgba(255,255,255,0.015);
  }
  .vl-state-icon {
    font-size: 11px;
    font-family: 'Space Mono', monospace;
    width: 28px;
    height: 28px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
    background: rgba(239,68,68,0.08);
    color: rgba(239,68,68,0.4);
    border: 1px solid rgba(239,68,68,0.12);
    font-weight: 700;
  }
  .vl-state-icon--play {
    font-size: 14px;
    background: rgba(255,255,255,0.03);
    color: rgba(255,255,255,0.15);
    border-color: rgba(255,255,255,0.06);
  }
  .vl-state-text {
    font-family: 'Space Mono', monospace;
    font-size: 10px;
    letter-spacing: 0.08em;
    color: rgba(255,255,255,0.15);
    margin: 0;
  }
  .vl-state-error .vl-state-text {
    color: rgba(239,68,68,0.45);
  }

  /* ── Squelettes ── */
  .vl-sk-card {
    border: 1px solid rgba(255,255,255,0.05);
    border-radius: 12px;
    overflow: hidden;
    background: #0A0816;
    animation: vl-sk-pulse 1.8s ease-in-out infinite alternate;
  }
  .vl-sk-thumb {
    width: 100%;
    padding-top: 52%;
    position: relative;
  }
  .vl-sk-thumb > span {
    position: absolute !important;
    inset: 0;
  }
  .vl-sk-body {
    padding: 10px 12px 12px;
    display: flex;
    flex-direction: column;
    gap: 5px;
  }
  /* Squelette horizontal : 280px (ancienne taille) */
  .vl-sk-card--horizontal {
    min-width: 280px;
  }
  .vl-sk-card--horizontal .vl-sk-thumb {
    padding-top: 56%;
  }
  .vl-sk-card--horizontal .vl-sk-meta,
  .vl-sk-card--horizontal .vl-sk-cta {
    display: none;
  }

  /* ── Responsive ── */
  @media (max-width: 1280px) {
    .vl-grid { grid-template-columns: repeat(3, 1fr); }
  }
  @media (max-width: 1024px) {
    .vl-grid { grid-template-columns: repeat(2, 1fr); }
  }
  @media (max-width: 640px) {
    .vl-root { gap: 24px; }
    .vl-grid { grid-template-columns: repeat(2, 1fr); gap: 8px; }
    .vl-carousel-nav { display: none; }
    .vl-carousel-item {
      min-width: 260px;
      max-width: 260px;
    }
    .vl-carousel-item:hover {
      transform: none;
    }
    .vl-section-label {
      font-size: 9px;
      padding: 2px 6px;
    }
    .vl-section-line {
      transform: translateY(0px);
    }
  }
`