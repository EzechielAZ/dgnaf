// ========== VIDEOS PAGE — Design system Dashboard ==========
import { useState, useMemo, useEffect, useRef } from 'react'
import { useVideos } from '../hooks/useVideos'
import { useAuthContext } from '../../../shared/contexts/AuthContext'
import VideoList from '../components/VideoList'
import { Link } from 'react-router-dom'

const FILTERS = [
  { id: 'hebdomadaire', label: 'Cette semaine',   icon: '◷', type: 'hebdomadaire' },
  { id: 'permanente',   label: 'Permanentes',     icon: '◈', type: 'permanente' },
]

export default function VideosPage() {
  const { videos, loading, error, loadVideos, sequenceConfig } = useVideos()   // ✅ AJOUT
  const { user, isAdult, isProfileComplete } = useAuthContext()
  const [activeFilter, setActiveFilter] = useState('hebdomadaire')
  const userHasChosen = useRef(false)

  const ageFilteredVideos = useMemo(() => {
    if (!videos) return videos
    if (!isAdult() || !isProfileComplete()) {
      return videos.filter(v => !v.restricted)
    }
    return videos
  }, [videos, isAdult, isProfileComplete])

  const countsByFilter = useMemo(() => {
    const counts = {}
    FILTERS.forEach(f => {
      counts[f.id] = ageFilteredVideos
        ? ageFilteredVideos.filter(v => v.type === f.type).length
        : 0
    })
    return counts
  }, [ageFilteredVideos])

  useEffect(() => {
    if (!ageFilteredVideos || userHasChosen.current) return

    const activeIsEmpty = countsByFilter[activeFilter] === 0
    if (activeIsEmpty) {
      const fallback = FILTERS.find(f => countsByFilter[f.id] > 0)
      if (fallback && fallback.id !== activeFilter) {
        setActiveFilter(fallback.id)
      }
    }
  }, [ageFilteredVideos, countsByFilter, activeFilter])

  const handleFilterClick = (id) => {
    userHasChosen.current = true
    setActiveFilter(id)
  }

  const filteredVideos = useMemo(() => {
    if (!ageFilteredVideos) return ageFilteredVideos

    const f = FILTERS.find(f => f.id === activeFilter)
    if (f?.type) {
      return ageFilteredVideos.filter(v => v.type === f.type)
    }
    return ageFilteredVideos
  }, [ageFilteredVideos, activeFilter])

  const hasRestrictedHidden = useMemo(() => {
    if (!videos || !user) return false
    const hasRestricted = videos.some(v => v.restricted === true)
    return hasRestricted && (!isProfileComplete() || !isAdult())
  }, [videos, user, isProfileComplete, isAdult])

  return (
    <>
      <style>{PAGE_CSS}</style>
      <div className="vp-root">
        <div className="vp-bg-grid" aria-hidden="true" />
        <main className="vp-main">

          <div className="vp-top">
            <div>
              <p className="vp-eyebrow">
                <span className="vp-live" />
                Bibliothèque
              </p>
              <h1 className="vp-title">Vidéos</h1>
            </div>
            <div className="vp-actions">
              <span className="vp-count">
                {!loading && !error && filteredVideos?.length > 0 && (
                  <>{filteredVideos.length} vidéo{filteredVideos.length > 1 ? 's' : ''}</>
                )}
              </span>
              <button className="vp-refresh" onClick={loadVideos} title="Rafraîchir">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                  <path d="M23 4v6h-6M1 20v-6h6"/>
                  <path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15"/>
                </svg>
              </button>
            </div>
          </div>

          {/* Avertissement si des vidéos sont masquées à cause de l'âge */}
          {hasRestrictedHidden && (
            <div className="vp-age-warning">
              <span className="vp-age-icon">🔞</span>
              <div className="vp-age-text">
                Certaines vidéos sont réservées aux utilisateurs de 18 ans et plus.
                {!isProfileComplete() && (
                  <Link to="/complete-profile" className="vp-age-link"> Complétez votre profil</Link>
                )}
                {isProfileComplete() && !isAdult() && (
                  <span> Vous n'avez pas l'âge requis.</span>
                )}
              </div>
            </div>
          )}

          <div className="vp-filterbar">
            <div className="vp-filterbar-track">
              {FILTERS.map((f) => {
                const isActive = activeFilter === f.id
                const isEmpty = countsByFilter[f.id] === 0
                return (
                  <button
                    key={f.id}
                    className={`vp-filter-btn${isActive ? ' vp-filter-btn--active' : ''}${isEmpty ? ' vp-filter-btn--empty' : ''}`}
                    onClick={() => handleFilterClick(f.id)}
                  >
                    <span className="vp-filter-icon">{f.icon}</span>
                    <span className="vp-filter-label">{f.label}</span>
                    {isActive && <span className="vp-filter-glow" aria-hidden="true" />}
                  </button>
                )
              })}
            </div>
          </div>

          {/* ✅ NOUVEAU : bannière Parcours actif */}
          {sequenceConfig?.feature_enabled && sequenceConfig?.sequence_started && (
            <div className="vp-sequence-banner">
              <span className="vp-sequence-dot" />
              Parcours actif — suivez les vidéos dans l'ordre
            </div>
          )}

          {/* ✅ AJOUT : prop sequenceConfig passée au VideoList */}
          <VideoList
            videos={filteredVideos}
            loading={loading}
            error={error}
            sequenceConfig={sequenceConfig}
          />

        </main>
      </div>
    </>
  )
}

const PAGE_CSS = `
  @keyframes vp-pulse {
    0%,100% { opacity:1; transform:scale(1) }
    50%      { opacity:.3; transform:scale(.55) }
  }
  @keyframes vp-glow-in {
    from { opacity:0; transform:scaleX(0.6) }
    to   { opacity:1; transform:scaleX(1) }
  }

  .vp-root {
    font-family: 'Bricolage Grotesque', sans-serif;
    min-height: 100vh;
    background: #080610;
    color: #fff;
    position: relative;
    isolation: isolate;
  }

  .vp-bg-grid {
    position: fixed;
    inset: 0;
    background-image:
      linear-gradient(rgba(108,63,200,0.022) 1px, transparent 1px),
      linear-gradient(90deg, rgba(108,63,200,0.022) 1px, transparent 1px);
    background-size: 40px 40px;
    pointer-events: none;
    will-change: transform;
    z-index: 0;
  }

  .vp-main {
    position: relative;
    z-index: 1;
    max-width: 1600px;
    margin: 0 auto;
    padding: 34px 28px;
  }

  .vp-top {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    margin-bottom: 28px;
  }

  .vp-eyebrow {
    font-size: 11.5px;
    font-weight: 400;
    color: rgba(255,255,255,0.26);
    margin: 0 0 5px;
    display: flex;
    align-items: center;
    gap: 7px;
    letter-spacing: 0.02em;
    font-family: 'Space Mono', monospace;
  }

  .vp-live {
    display: inline-block;
    width: 6px; height: 6px;
    background: #6C3FC8;
    border-radius: 50%;
    box-shadow: 0 0 6px rgba(108,63,200,0.8);
    animation: vp-pulse 2.5s ease infinite;
    flex-shrink: 0;
  }

  .vp-title {
    font-size: 25px;
    font-weight: 800;
    color: #fff;
    letter-spacing: -0.035em;
    line-height: 1;
    margin: 0;
  }

  .vp-actions {
    display: flex;
    align-items: center;
    gap: 10px;
    padding-top: 18px;
  }

  .vp-count {
    font-size: 10px;
    font-weight: 600;
    font-family: 'Space Mono', monospace;
    color: rgba(255,255,255,0.18);
    letter-spacing: 0.05em;
    min-width: 60px;
    text-align: right;
  }

  .vp-refresh {
    width: 30px; height: 30px;
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 7px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    color: rgba(255,255,255,0.28);
    transition: background 0.15s, color 0.15s, border-color 0.15s;
  }
  .vp-refresh:hover {
    background: rgba(255,255,255,0.07);
    color: #fff;
    border-color: rgba(255,255,255,0.12);
  }

  /* ── Avertissement âge ── */
  .vp-age-warning {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px 16px;
    margin-bottom: 20px;
    background: rgba(222,105,54,0.08);
    border: 1px solid rgba(222,105,54,0.2);
    border-radius: 12px;
    backdrop-filter: blur(4px);
  }
  .vp-age-icon {
    font-size: 20px;
  }
  .vp-age-text {
    font-size: 13px;
    color: rgba(255,255,255,0.7);
  }
  .vp-age-link {
    color: #DE6936;
    text-decoration: none;
    font-weight: 600;
    border-bottom: 1px dashed #DE6936;
  }
  .vp-age-link:hover {
    color: #ff8c5a;
  }

  .vp-filterbar {
    margin-bottom: 12px;
  }

  .vp-filterbar-track {
    display: flex;
    align-items: center;
    gap: 4px;
    padding: 4px;
    background: rgba(255,255,255,0.025);
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 11px;
    width: fit-content;
  }

  .vp-filter-btn {
    position: relative;
    display: flex;
    align-items: center;
    gap: 7px;
    padding: 7px 14px;
    border: 1px solid transparent;
    border-radius: 8px;
    background: transparent;
    cursor: pointer;
    font-family: 'Bricolage Grotesque', sans-serif;
    font-size: 12.5px;
    font-weight: 600;
    color: rgba(255,255,255,0.35);
    letter-spacing: -0.01em;
    transition: color 0.18s, background 0.18s, border-color 0.18s;
    white-space: nowrap;
    overflow: hidden;
  }

  .vp-filter-btn:hover:not(.vp-filter-btn--active) {
    color: rgba(255,255,255,0.65);
    background: rgba(255,255,255,0.04);
  }

  .vp-filter-btn--active {
    color: #fff;
    background: rgba(108,63,200,0.18);
    border-color: rgba(108,63,200,0.35);
    box-shadow:
      inset 0 0 0 1px rgba(108,63,200,0.12),
      0 2px 12px rgba(108,63,200,0.15);
  }

  .vp-filter-btn--empty {
    opacity: 0.4;
  }

  .vp-filter-glow {
    position: absolute;
    inset: 0;
    background: radial-gradient(ellipse at 30% 50%, rgba(108,63,200,0.22) 0%, transparent 70%);
    pointer-events: none;
    border-radius: inherit;
    animation: vp-glow-in 0.22s ease forwards;
  }

  .vp-filter-icon {
    font-size: 10px;
    opacity: 0.7;
    line-height: 1;
    position: relative;
    z-index: 1;
    transition: opacity 0.18s, color 0.18s;
  }

  .vp-filter-btn--active .vp-filter-icon {
    opacity: 1;
    color: #a78bfa;
  }

  .vp-filter-label {
    position: relative;
    z-index: 1;
  }

  /* Règle décorative (désactivée) */
  .vp-filterbar-rule {
    display: none;
  }

  /* ── Bannière Parcours actif ── */
  .vp-sequence-banner {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 12px 16px;
    margin-bottom: 16px;
    background: rgba(108,63,200,0.06);
    border: 1px solid rgba(108,63,200,0.15);
    border-radius: 12px;
    font-size: 13px;
    font-family: 'Space Mono', monospace;
    color: rgba(255,255,255,0.7);
  }
  .vp-sequence-dot {
    display: inline-block;
    width: 6px; height: 6px;
    border-radius: 50%;
    background: #A78BFA;
    box-shadow: 0 0 6px #A78BFA;
    flex-shrink: 0;
  }

  @media (max-width: 640px) {
    .vp-main             { padding: 16px 12px; }
    .vp-top              { display: none; }
    .vp-filterbar-track  { width: 100%; }
    .vp-filter-btn       { flex: 1; justify-content: center; padding: 7px 8px; }
    .vp-filter-label     { font-size: 11px; }
    .vp-age-warning      { font-size: 12px; padding: 10px; }
    .vp-sequence-banner  { font-size: 12px; padding: 10px 12px; }
  }
`