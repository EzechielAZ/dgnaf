import { useState, useRef, useEffect, useCallback } from 'react'

// ─── Helpers ──────────────────────────────────────────────────────────────────

const fmt = (s) => {
  if (isNaN(s) || !isFinite(s)) return '0:00'
  const m = Math.floor(s / 60)
  const sec = Math.floor(s % 60)
  return `${m}:${sec.toString().padStart(2, '0')}`
}

// ─── Icônes SVG ───────────────────────────────────────────────────────────────
const IPlay = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
    <path d="M5 3.5L14.5 9L5 14.5V3.5Z" fill="currentColor" />
  </svg>
)
const IPause = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
    <rect x="4" y="3" width="3.5" height="12" fill="currentColor" />
    <rect x="10.5" y="3" width="3.5" height="12" fill="currentColor" />
  </svg>
)
const IReplay = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
    <path d="M9 3C5.686 3 3 5.686 3 9s2.686 6 6 6 6-2.686 6-6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="square" />
    <path d="M13 3.5L9 5.5V1.5L13 3.5Z" fill="currentColor" />
  </svg>
)
const IVolume = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
    <path d="M2 5.5H5L9 2.5V13.5L5 10.5H2V5.5Z" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="miter" />
    <path d="M11 5.5C11.8 6.3 12.3 7.1 12.3 8C12.3 8.9 11.8 9.7 11 10.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="square" />
    <path d="M13 3.5C14.5 4.8 15.3 6.4 15.3 8C15.3 9.6 14.5 11.2 13 12.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="square" />
  </svg>
)
const IMute = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
    <path d="M2 5.5H5L9 2.5V13.5L5 10.5H2V5.5Z" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="miter" />
    <path d="M12 5.5L15 8.5M15 5.5L12 8.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="square" />
  </svg>
)
const IFullscreen = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
    <path d="M1.5 5.5V1.5H5.5M10.5 1.5H14.5V5.5M14.5 10.5V14.5H10.5M5.5 14.5H1.5V10.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="square" />
  </svg>
)
const IExitFullscreen = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
    <path d="M5.5 1.5V5.5H1.5M14.5 5.5H10.5V1.5M10.5 14.5V10.5H14.5M1.5 10.5H5.5V14.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="square" />
  </svg>
)
const IPip = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
    <rect x="1" y="3" width="14" height="10" stroke="currentColor" strokeWidth="1.2" />
    <rect x="8" y="7.5" width="6" height="4.5" fill="currentColor" opacity="0.6" />
  </svg>
)

const Spinner = () => (
  <div className="cvp-spinner" aria-label="Chargement…">
    <svg width="38" height="38" viewBox="0 0 38 38" fill="none">
      <circle cx="19" cy="19" r="16" stroke="rgba(255,255,255,0.07)" strokeWidth="1.5" />
      <circle
        cx="19" cy="19" r="16"
        stroke="rgba(255,255,255,0.88)"
        strokeWidth="1.5"
        strokeDasharray="30 70"
        strokeLinecap="round"
        className="cvp-spinner-arc"
      />
    </svg>
    <div className="cvp-spinner-glow" />
  </div>
)

const SeekIndicator = ({ side, delta, animKey }) => (
  <div key={animKey} className={`cvp-seek-ind cvp-seek-ind--${side}`}>
    <div className="cvp-seek-ripple" />
    <div className="cvp-seek-chevrons">
      {side === 'left'
        ? <><span>‹</span><span>‹</span><span>‹</span></>
        : <><span>›</span><span>›</span><span>›</span></>
      }
    </div>
    <span className="cvp-seek-label">{delta > 0 ? `+${delta}s` : `${delta}s`}</span>
  </div>
)

// ─── CSS (inchangé) ───────────────────────────────────────────────────────────
const PLAYER_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@300;400;500&display=swap');

  .cvp-root {
    position: relative;
    width: 100%;
    height: 100%;
    background: #000;
    overflow: hidden;
    cursor: none;
    user-select: none;
    -webkit-tap-highlight-color: transparent;
    outline: none;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
  }
  .cvp-root.cvp-cursor-visible { cursor: default; }

  .cvp-video {
    width: auto;
    height: auto;
    max-width: 100%;
    max-height: 100%;
    object-fit: contain;
    display: block;
    outline: none;
  }

  .cvp-spinner {
    position: absolute;
    top: 50%; left: 50%;
    transform: translate(-50%, -50%);
    z-index: 12;
    pointer-events: none;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .cvp-spinner-arc {
    transform-origin: 19px 19px;
    animation: cvp-spin 0.85s cubic-bezier(0.4,0,0.2,1) infinite;
  }
  .cvp-spinner-glow {
    position: absolute;
    width: 38px;
    height: 38px;
    border-radius: 50%;
    box-shadow: 0 0 18px 2px rgba(255,255,255,0.07);
    pointer-events: none;
  }
  @keyframes cvp-spin { to { transform: rotate(360deg); } }

  .cvp-flash {
    position: absolute;
    top: 50%; left: 50%;
    transform: translate(-50%, -50%) scale(0.6);
    width: 68px; height: 68px;
    border-radius: 50%;
    background: rgba(255,255,255,0.11);
    backdrop-filter: blur(14px);
    -webkit-backdrop-filter: blur(14px);
    display: flex;
    align-items: center;
    justify-content: center;
    color: #fff;
    pointer-events: none;
    opacity: 0;
    z-index: 10;
  }
  .cvp-flash.cvp-flash-active {
    animation: cvp-flash-anim 0.52s cubic-bezier(0.22,1,0.36,1) forwards;
  }
  @keyframes cvp-flash-anim {
    0%   { opacity: 1; transform: translate(-50%,-50%) scale(0.65); }
    35%  { opacity: 1; transform: translate(-50%,-50%) scale(1.08); }
    100% { opacity: 0; transform: translate(-50%,-50%) scale(1.18); }
  }

  .cvp-click-zone { position: absolute; inset: 0; z-index: 5; cursor: inherit; }

  .cvp-gradient {
    position: absolute;
    bottom: 0; left: 0; right: 0;
    height: 190px;
    background: linear-gradient(to top,
      rgba(0,0,0,0.92) 0%,
      rgba(0,0,0,0.4)  55%,
      transparent      100%
    );
    pointer-events: none;
    z-index: 8;
    opacity: 0;
    transition: opacity 0.3s ease;
  }
  .cvp-root.cvp-controls-visible .cvp-gradient { opacity: 1; }

  .cvp-controls {
    position: absolute;
    bottom: 0; left: 0; right: 0;
    z-index: 9;
    padding: 16px 18px;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    gap: 8px;
    opacity: 0;
    transform: translateY(10px);
    transition: opacity 0.28s ease, transform 0.32s cubic-bezier(0.22,1,0.36,1);
    pointer-events: none;
  }
  .cvp-root.cvp-controls-visible .cvp-controls {
    opacity: 1;
    transform: translateY(0);
    pointer-events: all;
  }

  .cvp-progress-wrap {
    position: relative;
    height: 18px;
    display: flex;
    align-items: center;
    cursor: pointer;
  }
  .cvp-progress-track {
    position: relative;
    width: 100%;
    height: 2px;
    background: rgba(255,255,255,0.14);
    transition: height 0.15s ease;
  }
  .cvp-progress-wrap:hover .cvp-progress-track { height: 3.5px; }
  .cvp-progress-buffered {
    position: absolute; top: 0; left: 0; height: 100%;
    background: rgba(255,255,255,0.2);
    pointer-events: none;
    transition: width 0.3s linear;
  }
  .cvp-progress-fill {
    position: absolute; top: 0; left: 0; height: 100%;
    background: #fff; pointer-events: none;
  }
  .cvp-progress-thumb {
    position: absolute; top: 50%;
    width: 11px; height: 11px;
    border-radius: 50%;
    background: #fff;
    transform: translate(-50%, -50%) scale(0);
    transition: transform 0.14s ease;
    pointer-events: none;
    box-shadow: 0 0 0 2.5px rgba(255,255,255,0.18), 0 2px 8px rgba(0,0,0,0.4);
  }
  .cvp-progress-wrap:hover .cvp-progress-thumb { transform: translate(-50%, -50%) scale(1); }

  .cvp-time-tooltip {
    position: absolute;
    bottom: calc(100% + 10px);
    transform: translateX(-50%);
    background: rgba(8,8,8,0.96);
    border: 1px solid rgba(255,255,255,0.09);
    color: rgba(255,255,255,0.88);
    font-family: 'DM Mono', monospace;
    font-size: 9.5px;
    letter-spacing: 0.05em;
    padding: 3px 8px;
    pointer-events: none;
    white-space: nowrap;
    opacity: 0;
    transition: opacity 0.1s ease;
  }
  .cvp-progress-wrap:hover .cvp-time-tooltip { opacity: 1; }

  .cvp-row { display: flex; align-items: center; gap: 2px; }
  .cvp-row-right { margin-left: auto; display: flex; align-items: center; gap: 2px; }

  .cvp-btn {
    width: 34px; height: 34px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: none; border: none;
    color: rgba(255,255,255,0.7);
    cursor: pointer;
    border-radius: 0;
    transition: color 0.14s ease, background 0.14s ease;
    flex-shrink: 0;
  }
  .cvp-btn:hover  { color: #fff; background: rgba(255,255,255,0.06); }
  .cvp-btn:active { background: rgba(255,255,255,0.11); }
  .cvp-btn-play   { width: 38px; height: 38px; color: #fff; }

  .cvp-time {
    font-family: 'DM Mono', monospace;
    font-size: 10px;
    color: rgba(255,255,255,0.45);
    letter-spacing: 0.06em;
    white-space: nowrap;
    padding: 0 6px;
    line-height: 1;
  }
  .cvp-time-current { color: rgba(255,255,255,0.88); }
  .cvp-time-sep     { color: rgba(255,255,255,0.18); margin: 0 2px; }

  .cvp-volume-wrap { display: flex; align-items: center; gap: 2px; }
  .cvp-volume-slider-wrap {
    width: 0;
    overflow: hidden;
    transition: width 0.22s cubic-bezier(0.22,1,0.36,1);
    display: flex;
    align-items: center;
  }
  .cvp-volume-wrap:hover .cvp-volume-slider-wrap { width: 68px; }
  .cvp-volume-slider {
    -webkit-appearance: none; appearance: none;
    width: 62px; height: 2px;
    background: rgba(255,255,255,0.14);
    outline: none; cursor: pointer; border-radius: 0;
    margin: 0 4px;
  }
  .cvp-volume-slider::-webkit-slider-thumb {
    -webkit-appearance: none;
    width: 9px; height: 9px;
    border-radius: 50%;
    background: #fff;
    cursor: pointer;
    box-shadow: 0 0 0 2px rgba(255,255,255,0.14);
  }
  .cvp-volume-slider::-moz-range-thumb {
    width: 9px; height: 9px;
    border-radius: 50%;
    background: #fff;
    cursor: pointer;
    border: none;
  }

  .cvp-sep {
    width: 1px; height: 13px;
    background: rgba(255,255,255,0.09);
    flex-shrink: 0;
    margin: 0 5px;
  }

  .cvp-seek-ind {
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 6px;
    width: 90px;
    pointer-events: none;
    z-index: 11;
    animation: cvp-seek-anim 0.85s cubic-bezier(0.22,1,0.36,1) forwards;
  }
  .cvp-seek-ind--left  { left: 12%; }
  .cvp-seek-ind--right { right: 12%; }

  .cvp-seek-ripple {
    position: absolute;
    width: 90px; height: 90px;
    border-radius: 50%;
    border: 1.5px solid rgba(255,255,255,0.25);
    animation: cvp-ripple 0.85s ease-out forwards;
  }

  .cvp-seek-chevrons {
    display: flex; gap: 2px;
    color: #fff; font-size: 18px;
    line-height: 1; letter-spacing: -2px;
    text-shadow: 0 0 12px rgba(255,255,255,0.4);
  }

  .cvp-seek-label {
    font-family: 'DM Mono', monospace;
    font-size: 10px; font-weight: 500;
    letter-spacing: 0.08em;
    color: rgba(255,255,255,0.75);
  }

  @keyframes cvp-seek-anim {
    0%   { opacity: 0; }
    12%  { opacity: 1; }
    70%  { opacity: 1; }
    100% { opacity: 0; }
  }

  @keyframes cvp-ripple {
    0%   { transform: scale(0.5); opacity: 0.7; }
    100% { transform: scale(1.6); opacity: 0; }
  }

  .cvp-fallback {
    width: 100%; height: 100%;
    display: flex; align-items: center; justify-content: center;
    color: rgba(255,255,255,0.22);
    font-family: 'DM Mono', monospace;
    font-size: 11px; letter-spacing: 0.1em;
    background: #050508;
  }
`

// ─── Composant ────────────────────────────────────────────────────────────────

export default function CustomVideoPlayer({
  src,
  poster,
  autoPlay = true,
  loop = false,
  onUserInteract,
  onVideoPlay,
  onVideoPause,
  onVideoEnded,
  videoId,
  onWatchComplete,
  minWatchSeconds = 30,
}) {
  const rootRef = useRef(null)
  const videoRef = useRef(null)
  const progressRef = useRef(null)
  const hideTimer = useRef(null)
  const flashTimer = useRef(null)
  const tapRef = useRef({ time: 0, side: null, timer: null })
  const interactedRef = useRef(false)

  const playingRef = useRef(false)

  // ══════════════════════════════════════════════════════════════════════════
  // [POINTS] Tracking robuste — CORRIGÉ
  //   • lastTickRef : { video, wall } pour détecter seek / rate abuse
  //   • reportingRef : anti-concurrence sur les appels serveur
  // ══════════════════════════════════════════════════════════════════════════
  const watchedSecondsRef = useRef(0)
  const lastReportedRef = useRef(0)
  const lastTickRef = useRef({ video: 0, wall: 0 })
  const reportingRef = useRef(false)

  const [playing, setPlaying] = useState(false)
  const [ended, setEnded] = useState(false)
  const [waiting, setWaiting] = useState(false)
  const [progress, setProgress] = useState(0)
  const [buffered, setBuffered] = useState(0)
  const [current, setCurrent] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolume] = useState(1)
  const [muted, setMuted] = useState(false)
  const [fullscreen, setFullscreen] = useState(false)
  const [ctrlsVisible, setCtrlsVisible] = useState(false)
  const [cursorVis, setCursorVis] = useState(false)
  const [tooltipX, setTooltipX] = useState(0)
  const [tooltipTime, setTooltipTime] = useState('0:00')
  const [flashActive, setFlashActive] = useState(false)
  const [seekInd, setSeekInd] = useState(null)

  // ────────────────────────────────────────────────────────────────────────
  // [POINTS] Report au serveur
  //   - `force = true` : flush le reste (utile sur `ended`)
  //   - `force = false` : seulement si delta >= minWatchSeconds
  //   - Avance `lastReportedRef` AVANT l'appel → jamais de doublon envoyé
  //     (le serveur doit gérer l'idempotence via idempotency_keys)
  // ────────────────────────────────────────────────────────────────────────
  const reportWatchProgress = useCallback(async (force = false) => {
    if (!videoId || !onWatchComplete) return
    if (reportingRef.current) return

    const delta = Math.floor(watchedSecondsRef.current - lastReportedRef.current)
    if (delta <= 0) return
    if (!force && delta < minWatchSeconds) return

    lastReportedRef.current += delta
    reportingRef.current = true
    try {
      await onWatchComplete(delta)
    } catch (e) {
      console.warn('[CVP] Report de points échoué', e)
    } finally {
      reportingRef.current = false
    }
  }, [videoId, onWatchComplete, minWatchSeconds])

  // ────────────────────────────────────────────────────────────────────────
  // [POINTS] Mise à jour du temps regardé — CORRIGÉ
  //   Compare la progression vidéo au temps réel écoulé (performance.now) :
  //   - seek arrière           → ignoré
  //   - seek avant / rate >1.5× → ignoré, mais on réaligne la référence
  //   - lecture normale         → accumulé en fractionnaire
  // ────────────────────────────────────────────────────────────────────────
  const updateWatchedTime = useCallback((currentTime) => {
    const now = performance.now()
    const last = lastTickRef.current

    if (last.wall === 0) {
      lastTickRef.current = { video: currentTime, wall: now }
      return
    }

    const videoDelta = currentTime - last.video
    const wallDelta = (now - last.wall) / 1000

    lastTickRef.current = { video: currentTime, wall: now }

    // Seek arrière : ne pas créditer
    if (videoDelta < -0.5) return

    // Seek avant ou rate abuse : la vidéo ne peut pas avancer plus vite
    // que le temps réel (tolérance 1.5× pour absorber le jitter des timeupdate)
    if (videoDelta > 0 && wallDelta > 0) {
      const rate = videoDelta / wallDelta
      if (rate > 1.5) return
    }

    if (videoDelta > 0) {
      watchedSecondsRef.current += videoDelta
      if (watchedSecondsRef.current - lastReportedRef.current >= minWatchSeconds) {
        reportWatchProgress()
      }
    }
  }, [reportWatchProgress, minWatchSeconds])

  // Reset du tracking quand la source change
  useEffect(() => {
    watchedSecondsRef.current = 0
    lastReportedRef.current = 0
    lastTickRef.current = { video: 0, wall: 0 }
    reportingRef.current = false
  }, [src])

  useEffect(() => {
    if (autoPlay) interactedRef.current = false
  }, [autoPlay])

  // ── Events vidéo ────────────────────────────────────────────────────────────
  useEffect(() => {
    const v = videoRef.current
    if (!v) return

    v.muted = false
    v.volume = volume

    const onCanPlay = () => {
      setWaiting(false)
      if (autoPlay && v.paused && !playingRef.current) {
        v.play().catch(() => { })
      }
    }

    const onPlay = () => {
      playingRef.current = true
      setPlaying(true)
      setEnded(false)
      // Réinitialise la référence : évite d'inclure le temps de pause
      lastTickRef.current = { video: v.currentTime, wall: performance.now() }
      onVideoPlay?.()
    }

    const onPause = () => {
      playingRef.current = false
      setPlaying(false)
      // Flush si delta >= minWatchSeconds, sinon le prochain report s'en chargera
      reportWatchProgress()
      onVideoPause?.()
    }

    const onEnded = () => {
      playingRef.current = false
      setPlaying(false)
      setEnded(true)
      // CORRECTION bug #3 : force le flush du reste, même si < minWatchSeconds
      reportWatchProgress(true)
      onVideoEnded?.()
    }

    const onWaiting = () => {
      setWaiting(true)
      onVideoPause?.()
    }
    const onPlaying = () => {
      setWaiting(false)
      // Reprise après buffering : réinitialise pour ne pas créditer le gap
      lastTickRef.current = { video: v.currentTime, wall: performance.now() }
      onVideoPlay?.()
    }

    const onMeta = () => setDuration(v.duration || 0)

    const onTime = () => {
      const d = v.duration || 0
      const ct = v.currentTime
      setCurrent(ct)
      setProgress(d ? ct / d : 0)
      if (v.buffered.length)
        setBuffered(v.buffered.end(v.buffered.length - 1) / (d || 1))
      if (playingRef.current) updateWatchedTime(ct)
    }

    const onFs = () => setFullscreen(!!document.fullscreenElement)

    v.addEventListener('canplay', onCanPlay)
    v.addEventListener('play', onPlay)
    v.addEventListener('pause', onPause)
    v.addEventListener('ended', onEnded)
    v.addEventListener('waiting', onWaiting)
    v.addEventListener('playing', onPlaying)
    v.addEventListener('loadedmetadata', onMeta)
    v.addEventListener('timeupdate', onTime)
    v.addEventListener('progress', onTime)
    document.addEventListener('fullscreenchange', onFs)

    return () => {
      v.removeEventListener('canplay', onCanPlay)
      v.removeEventListener('play', onPlay)
      v.removeEventListener('pause', onPause)
      v.removeEventListener('ended', onEnded)
      v.removeEventListener('waiting', onWaiting)
      v.removeEventListener('playing', onPlaying)
      v.removeEventListener('loadedmetadata', onMeta)
      v.removeEventListener('timeupdate', onTime)
      v.removeEventListener('progress', onTime)
      document.removeEventListener('fullscreenchange', onFs)
    }
  }, [src, autoPlay, updateWatchedTime, reportWatchProgress, volume])

  // ── Visibilité contrôles ────────────────────────────────────────────────────
  const showControls = useCallback(() => {
    setCtrlsVisible(true)
    setCursorVis(true)
    clearTimeout(hideTimer.current)
    hideTimer.current = setTimeout(() => {
      setCtrlsVisible(false)
      setCursorVis(false)
    }, 3000)
  }, [])

  useEffect(() => { showControls() }, [showControls])

  const handleMouseMove = useCallback(() => showControls(), [showControls])
  const handleMouseLeave = useCallback(() => {
    clearTimeout(hideTimer.current)
    setCtrlsVisible(false)
    setCursorVis(false)
  }, [])

  // ── Flash centre ────────────────────────────────────────────────────────────
  const triggerFlash = () => {
    clearTimeout(flashTimer.current)
    setFlashActive(false)
    requestAnimationFrame(() => {
      setFlashActive(true)
      flashTimer.current = setTimeout(() => setFlashActive(false), 560)
    })
  }

  // ── Play / Pause ────────────────────────────────────────────────────────────
  const doTogglePlay = useCallback(() => {
    const v = videoRef.current
    if (!v) return
    if (ended) {
      v.currentTime = 0
      v.play().catch(() => { })
    } else if (playingRef.current) {
      v.pause()
    } else {
      v.play().catch(() => { })
    }
    triggerFlash()
    showControls()
  }, [ended, showControls])

  const notifyInteract = useCallback(() => {
    if (!interactedRef.current) {
      interactedRef.current = true
      onUserInteract?.()
    }
  }, [onUserInteract])

  // ── Double-tap / single-tap ─────────────────────────────────────────────────
  const doSeek = useCallback((side) => {
    const v = videoRef.current
    if (!v) return
    const delta = side === 'left' ? -10 : 10
    v.currentTime = Math.max(0, Math.min(v.duration || 0, v.currentTime + delta))
    setSeekInd({ side, delta, key: Date.now() })
    setTimeout(() => setSeekInd(null), 900)
    showControls()
    notifyInteract()
  }, [showControls, notifyInteract])

  const handleVideoClick = useCallback((e) => {
    const now = Date.now()
    const rect = rootRef.current?.getBoundingClientRect()
    if (!rect) return
    const side = (e.clientX - rect.left) < rect.width / 2 ? 'left' : 'right'

    const last = tapRef.current
    const isDouble = (now - last.time) < 280 && side === last.side

    if (isDouble) {
      clearTimeout(last.timer)
      tapRef.current = { time: 0, side: null, timer: null }
      doSeek(side)
    } else {
      const timer = setTimeout(() => {
        doTogglePlay()
        notifyInteract()
        tapRef.current = { time: 0, side: null, timer: null }
      }, 240)
      tapRef.current = { time: now, side, timer }
    }
  }, [doSeek, doTogglePlay, notifyInteract])

  // ── Progress ────────────────────────────────────────────────────────────────
  const seek = (e) => {
    const rect = progressRef.current?.getBoundingClientRect()
    if (!rect) return
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width))
    const v = videoRef.current
    if (!v || !v.duration) return
    v.currentTime = ratio * v.duration
  }

  const handleProgressMove = (e) => {
    const rect = progressRef.current?.getBoundingClientRect()
    if (!rect) return
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width))
    setTooltipX(ratio * 100)
    setTooltipTime(fmt(ratio * (videoRef.current?.duration || 0)))
  }

  // ── Volume ──────────────────────────────────────────────────────────────────
  const toggleMute = () => {
    const v = videoRef.current
    if (!v) return
    v.muted = !v.muted
    setMuted(v.muted)
  }
  const handleVolume = (e) => {
    const val = parseFloat(e.target.value)
    const v = videoRef.current
    if (!v) return
    v.volume = val
    v.muted = val === 0
    setVolume(val)
    setMuted(val === 0)
  }

  // ── Fullscreen ──────────────────────────────────────────────────────────────
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) rootRef.current?.requestFullscreen?.()
    else document.exitFullscreen?.()
  }

  // ── PiP ─────────────────────────────────────────────────────────────────────
  const togglePip = async () => {
    try {
      if (document.pictureInPictureElement) await document.exitPictureInPicture()
      else await videoRef.current?.requestPictureInPicture()
    } catch (_) { }
  }

  // ── Clavier ─────────────────────────────────────────────────────────────────
  useEffect(() => {
    const onKey = (e) => {
      if (document.activeElement !== document.body && !rootRef.current?.contains(document.activeElement)) return
      if (e.code === 'Space') { e.preventDefault(); doTogglePlay() }
      if (e.code === 'ArrowRight') { videoRef.current && (videoRef.current.currentTime += 5) }
      if (e.code === 'ArrowLeft') { videoRef.current && (videoRef.current.currentTime -= 5) }
      if (e.key === 'm') { toggleMute() }
      if (e.key === 'f') { toggleFullscreen() }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [doTogglePlay])

  // ── Rendu ────────────────────────────────────────────────────────────────────
  if (!src) {
    return (
      <>
        <style>{PLAYER_CSS}</style>
        <div className="cvp-fallback">VIDÉO INDISPONIBLE</div>
      </>
    )
  }

  return (
    <>
      <style>{PLAYER_CSS}</style>
      <div
        ref={rootRef}
        tabIndex={0}
        className={[
          'cvp-root',
          ctrlsVisible ? 'cvp-controls-visible' : '',
          cursorVis ? 'cvp-cursor-visible' : '',
        ].join(' ')}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      >
        <video
          ref={videoRef}
          src={src}
          poster={poster}
          loop={loop}
          playsInline
          preload="auto"
          className="cvp-video"
          onError={(e) => console.error('[CVP]', src, e)}
        />

        {waiting && <Spinner />}

        <div className={`cvp-flash${flashActive ? ' cvp-flash-active' : ''}`}>
          {ended ? <IReplay /> : playing ? <IPause /> : <IPlay />}
        </div>

        {seekInd && (
          <SeekIndicator
            side={seekInd.side}
            delta={seekInd.delta}
            animKey={seekInd.key}
          />
        )}

        <div className="cvp-gradient" />
        <div className="cvp-click-zone" onClick={handleVideoClick} />

        <div className="cvp-controls">
          <div
            ref={progressRef}
            className="cvp-progress-wrap"
            onClick={seek}
            onMouseMove={handleProgressMove}
          >
            <div className="cvp-progress-track">
              <div className="cvp-progress-buffered" style={{ width: `${buffered * 100}%` }} />
              <div className="cvp-progress-fill" style={{ width: `${progress * 100}%` }} />
              <div className="cvp-progress-thumb" style={{ left: `${progress * 100}%` }} />
            </div>
            <div className="cvp-time-tooltip" style={{ left: `${tooltipX}%` }}>
              {tooltipTime}
            </div>
          </div>

          <div className="cvp-row">
            <button className="cvp-btn cvp-btn-play" onClick={() => { doTogglePlay(); notifyInteract() }}>
              {ended ? <IReplay /> : playing ? <IPause /> : <IPlay />}
            </button>

            <div className="cvp-volume-wrap">
              <button className="cvp-btn" onClick={toggleMute}>
                {muted ? <IMute /> : <IVolume />}
              </button>
              <div className="cvp-volume-slider-wrap">
                <input
                  type="range" min={0} max={1} step={0.01}
                  value={muted ? 0 : volume}
                  onChange={handleVolume}
                  className="cvp-volume-slider"
                />
              </div>
            </div>

            <div className="cvp-sep" />

            <span className="cvp-time">
              <span className="cvp-time-current">{fmt(current)}</span>
              <span className="cvp-time-sep"> / </span>
              <span>{fmt(duration)}</span>
            </span>

            <div className="cvp-row-right">
              {'pictureInPictureEnabled' in document && (
                <button className="cvp-btn" onClick={togglePip}><IPip /></button>
              )}
              <div className="cvp-sep" />
              <button className="cvp-btn" onClick={toggleFullscreen}>
                {fullscreen ? <IExitFullscreen /> : <IFullscreen />}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}