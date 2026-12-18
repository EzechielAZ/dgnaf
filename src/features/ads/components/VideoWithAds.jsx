import { useState, useEffect, useRef } from 'react'
import { HashLoader } from 'react-spinners'
import { useAdServer } from '../hooks/useAdServer'
import AdPlayer from './AdPlayer'

export default function VideoWithAds({ videoId, children, enabled = true, onAdStateChange }) {
  const { ad, loading, finalize } = useAdServer(videoId, { enabled })
  const [showAd, setShowAd] = useState(false)
  const [adFinished, setAdFinished] = useState(false)
  const wrapperRef = useRef(null)
  const videoElRef = useRef(null)
  const triggeredRef = useRef(false)
  const wasPlayingRef = useRef(false)

  // ─── Attacher l'écouteur timeupdate pour mid-roll ─────────────────────
  useEffect(() => {
    if (!ad || !enabled || adFinished || triggeredRef.current) return

    // Attendre que le player enfant soit monté dans le DOM
    const timer = setTimeout(() => {
      const videoEl = wrapperRef.current?.querySelector('video')
      if (!videoEl) {
        console.warn('[VideoWithAds] Aucune balise <video> trouvée dans les children')
        return
      }
      videoElRef.current = videoEl

      const placement = Number(ad.placement_seconds) || 0

      // Pre-roll (placement <= 0) : pause immédiatement + affiche la pub
      if (placement <= 0) {
        triggeredRef.current = true
        wasPlayingRef.current = !videoEl.paused
        videoEl.pause()
        setShowAd(true)
        onAdStateChange?.(true)
        return
      }

      // Mid-roll : attendre que currentTime atteigne placement_seconds
      const handler = () => {
        if (triggeredRef.current) return
        if (videoEl.currentTime >= placement) {
          triggeredRef.current = true
          wasPlayingRef.current = !videoEl.paused
          videoEl.pause()
          setShowAd(true)
          onAdStateChange?.(true)
        }
      }
      videoEl.addEventListener('timeupdate', handler)

      return () => videoEl.removeEventListener('timeupdate', handler)
    }, 150)

    return () => clearTimeout(timer)
  }, [ad, enabled, adFinished, onAdStateChange])

  useEffect(() => {
    if (!showAd) return
    const el = wrapperRef.current?.querySelector('video')
    if (!el) return
    const keepPaused = () => el.pause()
    el.pause()
    el.addEventListener('play', keepPaused)
    return () => el.removeEventListener('play', keepPaused)
  }, [showAd])

  // ─── Fin de la pub : reprendre la vidéo ─────────────────────────────
  const handleAdComplete = async ({ statut, watched_seconds, cta_clicked }) => {
    await finalize({ statut, watched_seconds, cta_clicked })
    setShowAd(false)
    setAdFinished(true)
    onAdStateChange?.(false)

    // Reprendre la lecture si elle était en cours
    if (wasPlayingRef.current) {
      setTimeout(() => {
        const el = wrapperRef.current?.querySelector('video')
        el?.play?.().catch(() => {})
      }, 50)
    }
  }

  if (loading && enabled && !adFinished) {
    return (
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        width: '100%', height: '100%', background: '#000',
      }}>
        <HashLoader color="#6C3FC8" size={36} />
      </div>
    )
  }

  // Le player reste TOUJOURS monté (sinon l'ancien <video> détaché continue de
  // jouer en audio et un second est créé au retour → deux voix en parallèle).
  return (
    <div ref={wrapperRef} style={{ width: '100%', height: '100%', position: 'relative' }}>
      {children}
      {showAd && ad && (
        <div style={{ position: 'absolute', inset: 0, zIndex: 50, background: '#000' }}>
          <AdPlayer ad={ad} onComplete={handleAdComplete} />
        </div>
      )}
    </div>
  )
}
