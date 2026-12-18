import { useState, useEffect, useRef } from 'react'
import { SkipForward, ExternalLink, Volume2, VolumeX } from 'lucide-react'
import styles from './AdPlayer.module.css'

export default function AdPlayer({ ad, onComplete }) {
  const videoRef = useRef(null)
  const [time, setTime] = useState(0)
  const [duration, setDuration] = useState(ad.duration_seconds || 0)
  const [muted, setMuted] = useState(true) // autoplay policy force le mute initial
  const [showCta, setShowCta] = useState(false)
  const [canSkip, setCanSkip] = useState(!ad.skippable || !ad.skip_after_seconds)
  const [ctaClicked, setCtaClicked] = useState(false)
  const completedRef = useRef(false)

  useEffect(() => {
    const v = videoRef.current
    if (!v) return
    v.play().catch(() => {})
    return () => {
      // Coupe réellement l'audio de la pub (un <video> démonté peut continuer à sonner)
      v.pause()
      v.removeAttribute('src')
      v.load()
    }
  }, [])

  const handleTimeUpdate = () => {
    const v = videoRef.current
    if (!v) return
    setTime(v.currentTime)
    if (v.duration && Number.isFinite(v.duration)) setDuration(v.duration)

    if (!showCta && ad.cta_show_after_seconds != null && v.currentTime >= ad.cta_show_after_seconds) {
      setShowCta(true)
    }
    if (!canSkip && ad.skip_after_seconds != null && v.currentTime >= ad.skip_after_seconds) {
      setCanSkip(true)
    }
  }

  const handleEnded = () => {
    if (completedRef.current) return
    completedRef.current = true
    onComplete?.({ statut: 'completed', watched_seconds: Math.round(duration), cta_clicked: ctaClicked })
  }

  const handleSkip = () => {
    if (!canSkip || completedRef.current) return
    completedRef.current = true
    onComplete?.({ statut: 'skipped', watched_seconds: Math.round(time), cta_clicked: ctaClicked })
  }

  const handleError = () => {
    if (completedRef.current) return
    completedRef.current = true
    onComplete?.({ statut: 'error', watched_seconds: Math.round(time), cta_clicked: ctaClicked })
  }

  const handleCtaClick = () => {
    if (!ad.cta_url) return
    setCtaClicked(true)
    window.open(ad.cta_url, ad.cta_new_tab ? '_blank' : '_self', 'noopener,noreferrer')
  }

  const progressPct = duration ? (time / duration) * 100 : 0
  const skipMarkerPct = ad.skip_after_seconds && ad.duration_seconds
    ? (ad.skip_after_seconds / ad.duration_seconds) * 100
    : 0

  return (
    <div className={styles.root}>
      <video
        ref={videoRef}
        src={ad.video_url}
        className={styles.video}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleEnded}
        onError={handleError}
        playsInline
        autoPlay
        muted={muted}
      />

      <div className={styles.badge}>Publicité</div>

      <button
        className={styles.muteBtn}
        onClick={() => setMuted(m => !m)}
        title={muted ? 'Activer le son' : 'Couper le son'}
      >
        {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
      </button>

      {showCta && ad.cta_url && (
        <button className={styles.ctaBtn} onClick={handleCtaClick}>
          {ad.cta_label || 'En savoir plus'}
          <ExternalLink size={14} />
        </button>
      )}

      {ad.skippable && (
        <button
          className={styles.skipBtn}
          onClick={handleSkip}
          disabled={!canSkip}
        >
          {canSkip ? (
            <>Passer <SkipForward size={14} /></>
          ) : (
            `Passer dans ${Math.max(0, Math.ceil((ad.skip_after_seconds || 0) - time))}s`
          )}
        </button>
      )}

      <div className={styles.progress}>
        <div className={styles.progressFill} style={{ width: `${progressPct}%` }} />
        {ad.skippable && ad.skip_after_seconds != null && (
          <div className={styles.skipMarker} style={{ left: `${skipMarkerPct}%` }} />
        )}
      </div>
    </div>
  )
}