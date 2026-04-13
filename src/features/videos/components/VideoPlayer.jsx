// ========== BLOC 11 — VIDEO PLAYER + VIDEO WATCH PAGE ==========
// Charte: Violet #6C3FC8 · Bleu #2B6FE8 · Orange #F97316 · Blanc #FFFFFF

import { useRef, useState, useEffect, useCallback } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useVideos } from '../hooks/useVideos'

// ─── HELPERS ───────────────────────────────────────────────────
const formatTime = (s) => {
  if (!s || isNaN(s)) return '0:00'
  const m = Math.floor(s / 60)
  const sec = Math.floor(s % 60)
  return `${m}:${sec.toString().padStart(2, '0')}`
}

// ─── POINTS EARNED MODAL ───────────────────────────────────────
const PointsModal = ({ video, onConfirm, onCancel }) => (
  <div style={{
    position: 'fixed', inset: 0, zIndex: 200,
    background: 'rgba(13,10,26,0.85)',
    backdropFilter: 'blur(16px)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    padding: 24,
    animation: 'fadeIn 0.3s ease',
  }}>
    <div style={{
      background: 'rgba(255,255,255,0.04)',
      border: '1px solid rgba(255,255,255,0.1)',
      borderRadius: 24,
      padding: 40,
      maxWidth: 420, width: '100%',
      textAlign: 'center',
      animation: 'popIn 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
    }}>
      {/* Trophy icon */}
      <div style={{
        width: 72, height: 72,
        background: 'linear-gradient(135deg, rgba(249,115,22,0.15), rgba(108,63,200,0.15))',
        border: '1px solid rgba(249,115,22,0.25)',
        borderRadius: 20,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        margin: '0 auto 20px',
        fontSize: 32,
      }}>
        🏆
      </div>

      <h3 style={{
        fontFamily: 'Syne, sans-serif',
        fontSize: 22, fontWeight: 800,
        color: '#fff', marginBottom: 8,
      }}>
        Félicitations !
      </h3>

      <p style={{
        fontSize: 14, color: 'rgba(255,255,255,0.45)',
        fontWeight: 300, lineHeight: 1.6, marginBottom: 24,
      }}>
        Vous avez regardé <strong style={{ color: 'rgba(255,255,255,0.8)' }}>"{video?.titre}"</strong>.<br />
        Des points ont été crédités sur votre compte.
      </p>

      {video?.points_max && (
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 8,
          background: 'rgba(249,115,22,0.1)',
          border: '1px solid rgba(249,115,22,0.2)',
          borderRadius: 12, padding: '10px 24px',
          marginBottom: 28,
        }}>
          <span style={{ fontSize: 24, fontFamily: 'Syne, sans-serif', fontWeight: 800, color: '#F97316' }}>
            +{video.points_max}
          </span>
          <span style={{ fontSize: 13, color: 'rgba(249,115,22,0.7)', fontWeight: 500 }}>points gagnés</span>
        </div>
      )}

      <div style={{ display: 'flex', gap: 10 }}>
        <button
          onClick={onCancel}
          style={{
            flex: 1, height: 44,
            background: 'rgba(255,255,255,0.05)',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: 12, color: 'rgba(255,255,255,0.5)',
            fontFamily: 'DM Sans, sans-serif', fontSize: 14,
            cursor: 'pointer', transition: 'all 0.2s',
          }}
          onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.08)'}
          onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
        >
          Plus tard
        </button>
        <button
          onClick={onConfirm}
          style={{
            flex: 2, height: 44,
            background: 'linear-gradient(135deg, #6C3FC8, #2B6FE8)',
            border: 'none', borderRadius: 12,
            color: '#fff',
            fontFamily: 'Syne, sans-serif', fontSize: 14, fontWeight: 700,
            cursor: 'pointer', transition: 'all 0.25s',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
          }}
          onMouseEnter={e => {
            e.currentTarget.style.transform = 'translateY(-1px)'
            e.currentTarget.style.boxShadow = '0 8px 24px rgba(108,63,200,0.4)'
          }}
          onMouseLeave={e => {
            e.currentTarget.style.transform = 'none'
            e.currentTarget.style.boxShadow = 'none'
          }}
        >
          Voir mes points
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M5 12h14M12 5l7 7-7 7"/>
          </svg>
        </button>
      </div>
    </div>
    <style>{`
      @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
      @keyframes popIn { from { opacity: 0; transform: scale(0.9); } to { opacity: 1; transform: scale(1); } }
    `}</style>
  </div>
)

// ─── VIDEO PLAYER ──────────────────────────────────────────────
export function VideoPlayer({ video, onFinish }) {
  const videoRef = useRef(null)
  const progressRef = useRef(null)
  const navigate = useNavigate()

  const [playing, setPlaying] = useState(false)
  const [progress, setProgress] = useState(0)
  const [duration, setDuration] = useState(0)
  const [currentTime, setCurrentTime] = useState(0)
  const [timeWatched, setTimeWatched] = useState(0)
  const [volume, setVolume] = useState(1)
  const [muted, setMuted] = useState(false)
  const [showControls, setShowControls] = useState(true)
  const [showConfirm, setShowConfirm] = useState(false)
  const [fullscreen, setFullscreen] = useState(false)
  const hideTimer = useRef(null)

  // Auto-hide controls
  const resetHideTimer = useCallback(() => {
    setShowControls(true)
    clearTimeout(hideTimer.current)
    if (playing) {
      hideTimer.current = setTimeout(() => setShowControls(false), 3000)
    }
  }, [playing])

  useEffect(() => {
    const el = videoRef.current
    if (!el) return

    const onTimeUpdate = () => {
      setCurrentTime(el.currentTime)
      setProgress((el.currentTime / el.duration) * 100 || 0)
      setTimeWatched(Math.floor(el.currentTime))
    }
    const onLoadedMetadata = () => setDuration(el.duration)
    const onEnded = () => { setPlaying(false); setShowControls(true); setShowConfirm(true) }
    const onPlay = () => setPlaying(true)
    const onPause = () => { setPlaying(false); setShowControls(true) }

    el.addEventListener('timeupdate', onTimeUpdate)
    el.addEventListener('loadedmetadata', onLoadedMetadata)
    el.addEventListener('ended', onEnded)
    el.addEventListener('play', onPlay)
    el.addEventListener('pause', onPause)

    return () => {
      el.removeEventListener('timeupdate', onTimeUpdate)
      el.removeEventListener('loadedmetadata', onLoadedMetadata)
      el.removeEventListener('ended', onEnded)
      el.removeEventListener('play', onPlay)
      el.removeEventListener('pause', onPause)
    }
  }, [])

  const togglePlay = () => {
    const el = videoRef.current
    if (!el) return
    playing ? el.pause() : el.play()
    resetHideTimer()
  }

  const handleProgressClick = (e) => {
    const rect = progressRef.current.getBoundingClientRect()
    const pct = (e.clientX - rect.left) / rect.width
    if (videoRef.current) videoRef.current.currentTime = pct * duration
  }

  const toggleMute = () => {
    if (videoRef.current) videoRef.current.muted = !muted
    setMuted(!muted)
  }

  const handleVolume = (e) => {
    const v = parseFloat(e.target.value)
    if (videoRef.current) videoRef.current.volume = v
    setVolume(v)
    setMuted(v === 0)
  }

  const handleConfirm = async () => {
    setShowConfirm(false)
    await onFinish(timeWatched)
    navigate('/videos')
  }

  const handleCancel = () => {
    setShowConfirm(false)
    navigate('/videos')
  }

  const skip = (s) => {
    if (videoRef.current) videoRef.current.currentTime = Math.max(0, Math.min(duration, currentTime + s))
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@600;700&family=DM+Sans:wght@400;500&display=swap');
        @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&display=swap');

        /* ── WRAPPER : hauteur fixe, le video s'adapte dedans ── */
        .player-wrap {
          position: relative;
          width: 100%;
          height: 62vh;
          max-height: 520px;
          background: #000;
          border-radius: 16px;
          overflow: hidden;
          cursor: pointer;
          user-select: none;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        /* ── VIDEO : remplit la hauteur, ratio préservé par object-fit ── */
        .player-video {
          display: block;
          width: 100%;
          height: 100%;
          object-fit: contain;
        }

        /* Controls overlay */
        .player-controls {
          position: absolute;
          bottom: 0; left: 0; right: 0;
          background: linear-gradient(to top, rgba(0,0,0,0.85) 0%, transparent 100%);
          padding: 40px 20px 16px;
          transition: opacity 0.3s;
        }

        .player-controls.hidden { opacity: 0; pointer-events: none; }

        /* Progress bar */
        .progress-track {
          width: 100%; height: 4px;
          background: rgba(255,255,255,0.15);
          border-radius: 100px;
          cursor: pointer;
          position: relative;
          margin-bottom: 14px;
          transition: height 0.2s;
        }

        .player-wrap:hover .progress-track { height: 6px; }

        .progress-fill {
          height: 100%;
          background: linear-gradient(90deg, #6C3FC8, #2B6FE8);
          border-radius: 100px;
          position: relative;
          transition: width 0.1s linear;
        }

        .progress-thumb {
          position: absolute;
          right: -6px; top: 50%;
          transform: translateY(-50%);
          width: 12px; height: 12px;
          background: #fff;
          border-radius: 50%;
          opacity: 0;
          transition: opacity 0.2s;
          box-shadow: 0 0 8px rgba(108,63,200,0.6);
        }

        .player-wrap:hover .progress-thumb { opacity: 1; }

        /* Bottom row */
        .ctrl-row {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .ctrl-btn {
          background: none;
          border: none;
          color: rgba(255,255,255,0.7);
          cursor: pointer;
          padding: 4px;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: color 0.2s, transform 0.15s;
          border-radius: 4px;
          flex-shrink: 0;
        }

        .ctrl-btn:hover { color: #fff; transform: scale(1.1); }

        .ctrl-btn.play-main {
          width: 38px; height: 38px;
          background: rgba(255,255,255,0.1);
          border-radius: 50%;
          backdrop-filter: blur(8px);
        }
        .ctrl-btn.play-main:hover { background: #6C3FC8; color: #fff; transform: scale(1.08); }

        .time-display {
          font-family: 'DM Mono', monospace;
          font-size: 12px;
          color: rgba(255,255,255,0.55);
          white-space: nowrap;
        }

        .spacer { flex: 1; }

        /* Volume */
        .volume-wrap { display: flex; align-items: center; gap: 8px; }
        .volume-slider {
          -webkit-appearance: none;
          width: 70px; height: 3px;
          background: rgba(255,255,255,0.2);
          border-radius: 100px;
          cursor: pointer;
          outline: none;
        }
        .volume-slider::-webkit-slider-thumb {
          -webkit-appearance: none;
          width: 12px; height: 12px;
          background: #fff;
          border-radius: 50%;
        }

        /* Play overlay (center) */
        .play-center-overlay {
          position: absolute;
          top: 50%; left: 50%;
          transform: translate(-50%, -50%);
          width: 72px; height: 72px;
          background: rgba(255,255,255,0.1);
          border: 1px solid rgba(255,255,255,0.2);
          border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
          backdrop-filter: blur(10px);
          transition: all 0.25s;
          pointer-events: none;
        }

        .player-wrap:hover .play-center-overlay {
          background: rgba(108,63,200,0.3);
          border-color: rgba(108,63,200,0.5);
        }

        /* Points progress bar at top */
        .points-bar {
          position: absolute;
          top: 0; left: 0; right: 0;
          height: 2px;
          background: rgba(249,115,22,0.15);
          z-index: 10;
        }
        .points-bar-fill {
          height: 100%;
          background: #F97316;
          transition: width 0.5s ease;
        }
      `}</style>

      <div
        className="player-wrap"
        onMouseMove={resetHideTimer}
        onClick={togglePlay}
      >
        {/* Points progress at top */}
        <div className="points-bar">
          <div className="points-bar-fill" style={{ width: `${progress}%` }} />
        </div>

        <video
          ref={videoRef}
          src={video.url}
          className="player-video"
          playsInline
        />

        {/* Center play button when paused */}
        {!playing && (
          <div className="play-center-overlay">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="white">
              <polygon points="5 3 19 12 5 21 5 3"/>
            </svg>
          </div>
        )}

        {/* Controls */}
        <div className={`player-controls ${!showControls ? 'hidden' : ''}`} onClick={e => e.stopPropagation()}>
          {/* Progress */}
          <div
            ref={progressRef}
            className="progress-track"
            onClick={handleProgressClick}
          >
            <div className="progress-fill" style={{ width: `${progress}%` }}>
              <div className="progress-thumb" />
            </div>
          </div>

          {/* Controls row */}
          <div className="ctrl-row">
            {/* Play/pause */}
            <button className="ctrl-btn play-main" onClick={togglePlay}>
              {playing ? (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="white">
                  <rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/>
                </svg>
              ) : (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="white">
                  <polygon points="5 3 19 12 5 21 5 3"/>
                </svg>
              )}
            </button>

            {/* Skip -10 */}
            <button className="ctrl-btn" onClick={() => skip(-10)} title="−10s">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-3.51"/>
              </svg>
            </button>

            {/* Skip +10 */}
            <button className="ctrl-btn" onClick={() => skip(10)} title="+10s">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-.49-3.51"/>
              </svg>
            </button>

            {/* Time */}
            <span className="time-display">
              {formatTime(currentTime)} / {formatTime(duration)}
            </span>

            <div className="spacer" />

            {/* Volume */}
            <div className="volume-wrap">
              <button className="ctrl-btn" onClick={toggleMute}>
                {muted || volume === 0 ? (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
                    <line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/>
                  </svg>
                ) : (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
                    <path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"/>
                  </svg>
                )}
              </button>
              <input
                type="range" min="0" max="1" step="0.05"
                value={muted ? 0 : volume}
                onChange={handleVolume}
                className="volume-slider"
                onClick={e => e.stopPropagation()}
              />
            </div>

            {/* Points indicator */}
            {video.points_max && (
              <div style={{
                display: 'flex', alignItems: 'center', gap: 4,
                background: 'rgba(249,115,22,0.1)',
                border: '1px solid rgba(249,115,22,0.2)',
                borderRadius: 8, padding: '4px 10px',
              }}>
                <span style={{ fontSize: 11, fontWeight: 600, color: '#F97316' }}>
                  ⚡ {video.points_max} pts
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Confirm modal */}
      {showConfirm && (
        <PointsModal video={video} onConfirm={handleConfirm} onCancel={handleCancel} />
      )}
    </>
  )
}

// ─── VIDEO WATCH PAGE ──────────────────────────────────────────
export default function VideoWatchPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { currentVideo, loading, error, loadVideo, finishWatching } = useVideos()

  useEffect(() => {
    if (id) loadVideo(id)
  }, [id, loadVideo])

  const handleFinish = async (timeWatched) => {
    const result = await finishWatching(timeWatched)
    if (result?.success) navigate('/videos?watched=true')
  }

  if (loading) return (
    <div style={{
      minHeight: '100vh', background: '#0D0A1A',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>
      <div style={{
        width: 40, height: 40,
        border: '2px solid rgba(108,63,200,0.15)',
        borderTopColor: '#6C3FC8', borderRadius: '50%',
        animation: 'spin 0.8s linear infinite',
      }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )

  if (error || !currentVideo) return (
    <div style={{
      minHeight: '100vh', background: '#0D0A1A',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontFamily: 'DM Sans, sans-serif',
    }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{
          width: 64, height: 64,
          background: 'rgba(239,68,68,0.08)',
          border: '1px solid rgba(239,68,68,0.15)',
          borderRadius: 18,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          margin: '0 auto 16px',
        }}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="rgba(239,68,68,0.6)" strokeWidth="1.5">
            <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
          </svg>
        </div>
        <p style={{ color: 'rgba(239,68,68,0.7)', fontSize: 14, marginBottom: 20 }}>
          {error || 'Vidéo introuvable'}
        </p>
        <button
          onClick={() => navigate('/videos')}
          style={{
            padding: '10px 24px',
            background: 'linear-gradient(135deg, #6C3FC8, #2B6FE8)',
            border: 'none', borderRadius: 10,
            color: '#fff', fontFamily: 'Syne, sans-serif',
            fontSize: 13, fontWeight: 600, cursor: 'pointer',
          }}
        >
          Retour aux vidéos
        </button>
      </div>
    </div>
  )

  if (currentVideo.alreadyWatched) return (
    <div style={{
      minHeight: '100vh', background: '#0D0A1A',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontFamily: 'DM Sans, sans-serif',
    }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{
          width: 64, height: 64, fontSize: 28,
          background: 'rgba(34,197,94,0.08)',
          border: '1px solid rgba(34,197,94,0.15)',
          borderRadius: 18,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          margin: '0 auto 16px',
        }}>✓</div>
        <p style={{
          fontFamily: 'Syne, sans-serif', fontSize: 18, fontWeight: 700,
          color: '#fff', marginBottom: 6,
        }}>
          Déjà regardée
        </p>
        <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.3)', marginBottom: 24 }}>
          Vous avez déjà visionné cette vidéo et gagné vos points.
        </p>
        <button
          onClick={() => navigate('/videos')}
          style={{
            padding: '10px 24px',
            background: 'linear-gradient(135deg, #6C3FC8, #2B6FE8)',
            border: 'none', borderRadius: 10,
            color: '#fff', fontFamily: 'Syne, sans-serif',
            fontSize: 13, fontWeight: 600, cursor: 'pointer',
          }}
        >
          Voir d'autres vidéos
        </button>
      </div>
    </div>
  )

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@600;700;800&family=DM+Sans:wght@300;400;500&display=swap');
      `}</style>

      <div style={{ minHeight: '100vh', background: '#0D0A1A', fontFamily: 'DM Sans, sans-serif' }}>
        {/* Top bar */}
        <div style={{
          position: 'sticky', top: 0, zIndex: 50,
          background: 'rgba(13,10,26,0.85)',
          backdropFilter: 'blur(20px)',
          borderBottom: '1px solid rgba(255,255,255,0.06)',
          padding: '0 32px', height: 60,
          display: 'flex', alignItems: 'center', gap: 16,
        }}>
          <button
            onClick={() => navigate('/videos')}
            style={{
              display: 'flex', alignItems: 'center', gap: 7,
              background: 'rgba(255,255,255,0.05)',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: 8, padding: '7px 14px',
              color: 'rgba(255,255,255,0.5)',
              fontFamily: 'DM Sans, sans-serif', fontSize: 13,
              cursor: 'pointer', transition: 'all 0.2s',
            }}
            onMouseEnter={e => e.currentTarget.style.color = '#fff'}
            onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.5)'}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M19 12H5M12 5l-7 7 7 7"/>
            </svg>
            Vidéos
          </button>

          <div style={{
            flex: 1,
            fontFamily: 'Syne, sans-serif',
            fontSize: 15, fontWeight: 600,
            color: 'rgba(255,255,255,0.7)',
            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
          }}>
            {currentVideo.titre}
          </div>

          {currentVideo.points_max && (
            <div style={{
              display: 'flex', alignItems: 'center', gap: 5,
              background: 'rgba(249,115,22,0.08)',
              border: '1px solid rgba(249,115,22,0.15)',
              borderRadius: 8, padding: '5px 12px',
              fontSize: 12, fontWeight: 600, color: '#F97316',
              flexShrink: 0,
            }}>
              ⚡ {currentVideo.points_max} pts max
            </div>
          )}
        </div>

        {/* Main */}
        <div style={{ maxWidth: 900, margin: '0 auto', padding: '32px 24px' }}>
          {/* Player — pas de wrapper supplémentaire, le composant gère sa propre hauteur */}
          <div style={{ marginBottom: 28 }}>
            <VideoPlayer video={currentVideo} onFinish={handleFinish} />
          </div>

          {/* Info */}
          <div style={{
            background: 'rgba(255,255,255,0.03)',
            border: '1px solid rgba(255,255,255,0.07)',
            borderRadius: 16, padding: '24px',
          }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16, marginBottom: 12 }}>
              <h1 style={{
                fontFamily: 'Syne, sans-serif',
                fontSize: 22, fontWeight: 800,
                color: '#fff', lineHeight: 1.25,
              }}>
                {currentVideo.titre}
              </h1>

              {currentVideo.module && (
                <span style={{
                  flexShrink: 0,
                  fontSize: 11, fontWeight: 600, letterSpacing: '0.08em',
                  textTransform: 'uppercase', color: '#6C3FC8',
                  background: 'rgba(108,63,200,0.1)',
                  border: '1px solid rgba(108,63,200,0.2)',
                  borderRadius: 100, padding: '4px 12px',
                }}>
                  {currentVideo.module}
                </span>
              )}
            </div>

            {currentVideo.description && (
              <p style={{
                fontSize: 14, color: 'rgba(255,255,255,0.4)',
                fontWeight: 300, lineHeight: 1.7,
              }}>
                {currentVideo.description}
              </p>
            )}
          </div>
        </div>
      </div>
    </>
  )
}