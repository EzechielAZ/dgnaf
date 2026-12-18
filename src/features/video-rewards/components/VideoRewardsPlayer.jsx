// features/video-rewards/components/VideoRewardsPlayer.jsx
// ========== PLAYER — Minutes Afrignity ==========
// Thème CLAIR (cohérent avec VideoList : blanc / gris / vert #14472F).
// Mobile : lecteur épinglé en haut, contenu qui défile dessous.
// Bureau (≥ 1024 px) : lecteur + infos + commentaires à gauche,
// carte « Votre session » collante à droite.
import { useState, useEffect, useLayoutEffect, useRef, useCallback } from 'react'
import { toast } from 'sonner'
import {
  FilmSlate,
  Trophy,
  Lightning,
  ThumbsUp,
  ShareNetwork,
  ChatCircle,
  PaperPlaneRight,
  Trash,
  CaretDown,
  CaretUp,
  ArrowBendDownRight,
  CheckCircle,
  Timer,
  User,
  X,
  Copy,
  Check,
  Megaphone,
} from '@phosphor-icons/react'
import CustomVideoPlayer from '../../ecommerce/components/ProductDetail/CustomVideoPlayer'
import VideoWithAds from '../../ads/components/VideoWithAds'
import { useVideoRewards } from '../hooks/useVideoRewards'
import { useAuthContext } from '../../../shared/contexts/AuthContext'
import { supabase } from '../../../shared/lib/supabase'
import RestrictedGuard from './RestrictedGuard'

// ── Icônes de réseaux (marques) ───────────────────────────────────────────────
const IconWhatsApp = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18" aria-hidden="true">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
  </svg>
)
const IconFacebook = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18" aria-hidden="true">
    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
  </svg>
)
const IconTelegram = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18" aria-hidden="true">
    <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
  </svg>
)

// ── Helpers ───────────────────────────────────────────────────────────────────
function timeAgo(dateStr) {
  const date = new Date(dateStr)
  if (Number.isNaN(date.getTime())) return ''
  const diff = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000))
  if (diff < 60) return 'à l’instant'
  if (diff < 3600) return `il y a ${Math.floor(diff / 60)} min`
  if (diff < 86400) return `il y a ${Math.floor(diff / 3600)} h`
  const d = Math.floor(diff / 86400)
  if (d === 1) return 'hier'
  if (d < 30) return `il y a ${d} j`
  return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })
}

function initials(name = '') {
  return name.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || '?'
}

const compactFmt = new Intl.NumberFormat('fr-FR', { notation: 'compact', maximumFractionDigits: 1 })
const fmtCount = (n) => compactFmt.format(n || 0)
const fmtNum = (n) => Number(n || 0).toLocaleString('fr-FR', { maximumFractionDigits: 2 })

// ── Style des toasts sonner (partagé) — thème clair ──────────────────────────
const TOAST_STYLE = {
  background: 'linear-gradient(145deg, #0F4D36, #0A3B29)',
  color: '#FFFFFF',
  border: '1px solid rgba(255,255,255,0.12)',
  borderRadius: '12px',
  fontFamily: "var(--font-sans, 'Bricolage Grotesque'), sans-serif",
  fontSize: '13px',
  fontWeight: '600',
  padding: '10px 16px',
  boxShadow: '0 10px 30px -12px rgba(7,43,30,0.5)',
}

// ─────────────────────────────────────────────────────────────────────────────
export default function VideoRewardsPlayer({ video, pointsConfig, onComplete, onBack }) {
  useAuthContext() // contexte requis par les hooks enfants (réservé)

  const {
    videoLikes, userLiked, toggleLike,
    videoComments, commentLoading,
    addComment, deleteComment, initSocialData,
    toggleCommentLike,
    currentUserId,
  } = useVideoRewards()

  // ── State ─────────────────────────────────────────────────────────────────
  const [sessionPoints, setSessionPoints] = useState(0)
  const firstGainRef = useRef(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [validated, setValidated] = useState(false)
  const [toastVisible, setToastVisible] = useState(false)
  const [toastMsg, setToastMsg] = useState('')
  const toastTimer = useRef(null)
  const [watchedSec, setWatchedSec] = useState(0)
  const [copied, setCopied] = useState(false)
  const [descExpanded, setDescExpanded] = useState(false)
  const [descOverflow, setDescOverflow] = useState(false)
  const descRef = useRef(null)
  const [shareOpen, setShareOpen] = useState(false)

  // Ads : le timer est en pause pendant la pub
  const [adPlaying, setAdPlaying] = useState(false)

  // Multiplicateur
  const rpcCallCountRef = useRef(0)
  const multiplierAppliedRef = useRef(false)

  // Commentaires
  const [commentText, setCommentText] = useState('')
  const [composeOpen, setComposeOpen] = useState(false)
  const [posting, setPosting] = useState(false)
  const [replyTo, setReplyTo] = useState(null)
  const [videoLikePending, setVideoLikePending] = useState(false)
  const [likePending, setLikePending] = useState(() => new Set())
  const commentLikedHistory = useRef(new Set())
  const commentInputRef = useRef(null)
  const watchIntervalRef = useRef(null)

  // ── Config ────────────────────────────────────────────────────────────────
  const minWatchSeconds = pointsConfig?.min_seconds ?? 30
  const pointsPerSecond = pointsConfig?.points_per_second ?? 0.1
  const watchRatio = Math.min(watchedSec / minWatchSeconds, 1)
  const remainingSec = Math.max(minWatchSeconds - watchedSec, 0)

  const likeCount = videoLikes[video.id] ?? 0
  const isLiked = userLiked[video.id] ?? false
  const comments = videoComments[video.id] ?? []
  const isLoadingComments = commentLoading[video.id] ?? false
  const topComments = comments.filter((c) => !c.parent_comment_id)

  const hasDescription = !!video.description?.trim()
  const displayDescription = hasDescription
    ? video.description
    : 'Aucune description pour cette vidéo.'

  useEffect(() => { initSocialData(video.id) }, [video.id, initSocialData])
  useEffect(() => { setDescExpanded(false) }, [video.id])

  // ── Description : bouton « Suite » seulement si le texte dépasse 2 lignes ──
  useLayoutEffect(() => {
    const el = descRef.current
    if (!el) return undefined
    if (!hasDescription) { setDescOverflow(false); return undefined }
    const measure = () => {
      if (descExpanded) return
      setDescOverflow(el.scrollHeight > el.clientHeight + 1)
    }
    measure()
    if (typeof ResizeObserver === 'undefined') return undefined
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [video.description, descExpanded, hasDescription])

  // ── Toast interne ─────────────────────────────────────────────────────────
  const showToast = useCallback((msg) => {
    setToastMsg(msg)
    setToastVisible(true)
    clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToastVisible(false), 3000)
  }, [])
  useEffect(() => () => clearTimeout(toastTimer.current), [])

  // ── Watch timer ───────────────────────────────────────────────────────────
  const startTick = useCallback(() => {
    if (watchIntervalRef.current) return
    if (adPlaying) return
    watchIntervalRef.current = setInterval(() => {
      setWatchedSec((s) => s + 1)
    }, 1000)
  }, [adPlaying])

  const stopTick = useCallback(() => {
    clearInterval(watchIntervalRef.current)
    watchIntervalRef.current = null
  }, [])

  useEffect(() => () => stopTick(), [stopTick])

  useEffect(() => {
    if (adPlaying) stopTick()
  }, [adPlaying, stopTick])

  const handleVideoEnded = useCallback(() => {
    setWatchedSec(0)
    stopTick()
  }, [stopTick])

  // ── Watch complete : enregistrement + multiplicateur ─────────────────────
  const handleWatchComplete = async (watchedSeconds) => {
    if (isSubmitting) return
    setIsSubmitting(true)

    rpcCallCountRef.current += 1
    const isFirstCall = rpcCallCountRef.current === 1

    try {
      const result = await onComplete?.(watchedSeconds)
      if (result?.success) setValidated(true)

      if (result?.success && result.points_awarded > 0) {
        let totalAwarded = result.points_awarded

        // Multiplicateur (le SQL gère la différence)
        try {
          const { data: bonusData, error: bonusErr } = await supabase.rpc(
            'rpc_apply_watch_multiplier',
            { p_video_id: video.id, p_base_points: result.points_awarded }
          )

          if (bonusErr) {
            console.warn('[watch_multiplier]', bonusErr)
          } else if (bonusData?.bonus_applied) {
            totalAwarded += bonusData.bonus_points
            multiplierAppliedRef.current = true
            showToast(`Pub regardée ×${bonusData.multiplier} : +${bonusData.bonus_points} pts`)
          }
        } catch (e) {
          console.warn('[watch_multiplier]', e)
        }

        setSessionPoints((prev) => prev + totalAwarded)

        if (isFirstCall && !firstGainRef.current) {
          firstGainRef.current = true
          showToast('Vos points s’accumulent !')
        }
      } else if (result?.message) {
        console.warn('Points non attribués:', result.message)
      }
    } catch (err) {
      console.error("Erreur lors de l'enregistrement:", err)
    } finally {
      setIsSubmitting(false)
    }
  }

  // ── Like vidéo ────────────────────────────────────────────────────────────
  const handleLike = async () => {
    if (videoLikePending) return
    setVideoLikePending(true)
    try { await toggleLike(video.id) }
    finally { setVideoLikePending(false) }
  }

  // ── Like commentaire ─────────────────────────────────────────────────────
  const handleCommentLike = async (commentId) => {
    if (likePending.has(commentId)) return

    if (!currentUserId) {
      toast.error('Connectez-vous pour aimer un commentaire', {
        duration: 2500,
        position: 'top-center',
        style: TOAST_STYLE,
      })
      return
    }

    setLikePending((prev) => new Set(prev).add(commentId))
    const result = await toggleCommentLike(commentId)
    setLikePending((prev) => {
      const s = new Set(prev)
      s.delete(commentId)
      return s
    })

    if (!result.success) {
      toast.error(result.error || 'Impossible d’aimer ce commentaire', {
        duration: 3500,
        position: 'top-center',
        style: TOAST_STYLE,
      })
      return
    }

    if (result.liked && !commentLikedHistory.current.has(commentId)) {
      commentLikedHistory.current.add(commentId)
      toast.success('+1 point pour votre interaction', {
        duration: 2200,
        position: 'top-center',
        style: TOAST_STYLE,
      })
    }
  }

  // ── Partage & copie ──────────────────────────────────────────────────────
  const shareUrl = typeof window !== 'undefined'
    ? `${window.location.origin}/api/og?videoId=${video.id}`
    : ''
  const shareText = `🎬 ${video.titre} — Regardez et gagnez des points !`

  const handleShare = (net) => {
    const u = encodeURIComponent(shareUrl)
    const t = encodeURIComponent(shareText)
    const map = {
      whatsapp: `https://wa.me/?text=${t}%20${u}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${u}`,
      telegram: `https://t.me/share/url?url=${u}&text=${t}`,
    }
    window.open(map[net], '_blank', 'noopener,noreferrer')
  }

  const handleCopy = async () => {
    const done = () => {
      setCopied(true)
      showToast('Lien copié')
      setTimeout(() => setCopied(false), 2000)
    }
    try {
      await navigator.clipboard.writeText(shareUrl)
      done()
    } catch (err) {
      const textarea = document.createElement('textarea')
      textarea.value = shareUrl
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      document.body.removeChild(textarea)
      done()
    }
  }

  // ── Commentaires ──────────────────────────────────────────────────────────
  const handleSubmitComment = async (e) => {
    e.preventDefault()
    const text = commentText.trim()
    if (!text || posting) return
    setPosting(true)
    try {
      const res = await addComment(video.id, text, replyTo?.id ?? null)
      if (res && res.success === false) {
        toast.error(res.error || 'Impossible de publier le commentaire', {
          duration: 3500,
          position: 'top-center',
          style: TOAST_STYLE,
        })
        return
      }
      setCommentText('')
      setReplyTo(null)
      setComposeOpen(false)
    } catch (err) {
      console.error('Erreur commentaire:', err)
      toast.error('Impossible de publier le commentaire', {
        duration: 3500,
        position: 'top-center',
        style: TOAST_STYLE,
      })
    } finally {
      setPosting(false)
    }
  }

  const cancelCompose = () => {
    setCommentText('')
    setReplyTo(null)
    setComposeOpen(false)
    commentInputRef.current?.blur()
  }

  const handleReply = (cmt) => {
    setReplyTo({ id: cmt.id, author: cmt.user?.nom_complet ?? 'Utilisateur' })
    setComposeOpen(true)
    setTimeout(() => {
      commentInputRef.current?.focus()
      commentInputRef.current?.scrollIntoView({ block: 'center', behavior: 'smooth' })
    }, 60)
  }

  // ── Statut de la session (une seule ligne, toujours cohérente) ───────────
  let status
  if (adPlaying) {
    status = { Icon: Megaphone, text: 'Publicité en cours, le chronomètre est en pause' }
  } else if (isSubmitting) {
    status = { spinner: true, text: 'Enregistrement…' }
  } else if (validated) {
    status = { Icon: CheckCircle, fill: true, text: 'Vidéo validée', done: true }
  } else if (watchRatio >= 1) {
    status = { Icon: CheckCircle, fill: true, text: 'Seuil atteint', done: true }
  } else if (watchedSec > 0) {
    status = { Icon: Timer, text: `Encore ${remainingSec} s pour valider la vidéo` }
  } else {
    status = { Icon: Timer, text: `Regardez ${minWatchSeconds} s pour valider la vidéo` }
  }

  const progressPct = Math.round(watchRatio * 100)
  const showComposeActions = composeOpen || !!commentText || !!replyTo

  // ─────────────────────────────────────────────────────────────────────────
  return (
    <RestrictedGuard video={video}>
      <div className="vrp-root">
        <style>{CSS}</style>

        {/* ═══════════════ EN-TÊTE ═══════════════ */}
        <header className="vrp-header">
          <div className="vrp-brand">
            <span className="vrp-mark" aria-hidden="true">
              <FilmSlate size={16} weight="fill" />
            </span>
            <span className="vrp-brand-name">Minutes Afrignity</span>
            <span className="vrp-brand-divider" aria-hidden="true" />
            <span className="vrp-brand-status">Écoute en cours</span>
          </div>

          <div
            className={`vrp-pts-chip${sessionPoints > 0 ? ' vrp-pts-chip--active' : ''}`}
            aria-label={`${fmtNum(sessionPoints)} points gagnés`}
          >
            <Trophy size={15} weight="fill" aria-hidden="true" />
            <span key={sessionPoints} className={sessionPoints > 0 ? 'vrp-bump' : undefined}>
              {fmtNum(sessionPoints)}
            </span>
            <small>pts</small>
          </div>
        </header>

        {/* ═══════════════ CONTENU ═══════════════ */}
        <div className="vrp-scroll">
          <div className="vrp-layout">

            {/* ── Lecteur (épinglé sur mobile) ── */}
            <div className="vrp-stage">
              <div className="vrp-video-zone">
                <VideoWithAds videoId={video.id} onAdStateChange={setAdPlaying}>
                  <CustomVideoPlayer
                    src={video.url}
                    poster={video.thumbnail_url}
                    autoPlay={false}
                    loop={false}
                    videoId={video.id}
                    onWatchComplete={handleWatchComplete}
                    minWatchSeconds={minWatchSeconds}
                    onUserInteract={startTick}
                    onVideoPause={stopTick}
                    onVideoPlay={startTick}
                    onVideoEnded={handleVideoEnded}
                  />
                </VideoWithAds>
              </div>
              <div
                className="vrp-stage-bar"
                role="progressbar"
                aria-label="Progression vers la validation"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={progressPct}
              >
                <span
                  className={watchRatio >= 1 ? 'is-done' : undefined}
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            {/* ── Titre, actions, description ── */}
            <section className="vrp-info" aria-label="Informations sur la vidéo">
              <h1 className="vrp-title">{video.titre}</h1>

              {(video.duree || video.alreadyWatched) && (
                <div className="vrp-tags">
                  {video.duree && (
                    <span className="vrp-tag">
                      <Timer size={13} weight="bold" aria-hidden="true" />
                      {video.duree}
                    </span>
                  )}
                  {video.alreadyWatched && (
                    <span className="vrp-tag">
                      <CheckCircle size={13} weight="fill" aria-hidden="true" />
                      Déjà vue
                    </span>
                  )}
                </div>
              )}

              <div className="vrp-actions">
                <button
                  type="button"
                  className={`vrp-pill${isLiked ? ' vrp-pill--on' : ''}`}
                  onClick={handleLike}
                  disabled={videoLikePending}
                  aria-pressed={isLiked}
                  aria-label={isLiked ? 'Retirer mon j’aime' : 'J’aime'}
                >
                  <ThumbsUp size={17} weight={isLiked ? 'fill' : 'bold'} aria-hidden="true" />
                  <span>{fmtCount(likeCount)}</span>
                </button>

                <button
                  type="button"
                  className={`vrp-pill${shareOpen ? ' vrp-pill--on' : ''}`}
                  onClick={() => setShareOpen((o) => !o)}
                  aria-expanded={shareOpen}
                  aria-controls="vrp-share"
                >
                  <ShareNetwork size={17} weight="bold" aria-hidden="true" />
                  <span>Partager</span>
                </button>
              </div>

              {shareOpen && (
                <div id="vrp-share" className="vrp-share">
                  <div className="vrp-share-head">
                    <h2>Partager cette vidéo</h2>
                    <button
                      type="button"
                      className="vrp-mini"
                      onClick={() => setShareOpen(false)}
                      aria-label="Fermer le partage"
                    >
                      <X size={14} weight="bold" />
                    </button>
                  </div>

                  <div className="vrp-share-nets">
                    <button type="button" className="vrp-net" onClick={() => handleShare('whatsapp')}>
                      <span className="vrp-net-ico"><IconWhatsApp /></span>
                      WhatsApp
                    </button>
                    <button type="button" className="vrp-net" onClick={() => handleShare('facebook')}>
                      <span className="vrp-net-ico"><IconFacebook /></span>
                      Facebook
                    </button>
                    <button type="button" className="vrp-net" onClick={() => handleShare('telegram')}>
                      <span className="vrp-net-ico"><IconTelegram /></span>
                      Telegram
                    </button>
                  </div>

                  <div className="vrp-linkrow">
                    <input
                      className="vrp-linkrow-url"
                      readOnly
                      value={shareUrl}
                      aria-label="Lien de la vidéo"
                      onFocus={(e) => e.target.select()}
                    />
                    <button
                      type="button"
                      className={`vrp-linkrow-btn${copied ? ' is-ok' : ''}`}
                      onClick={handleCopy}
                    >
                      {copied ? (
                        <><Check size={14} weight="bold" aria-hidden="true" /> Copié</>
                      ) : (
                        <><Copy size={14} weight="bold" aria-hidden="true" /> Copier</>
                      )}
                    </button>
                  </div>
                </div>
              )}

              <div className={`vrp-desc${descExpanded ? ' vrp-desc--open' : ''}${!hasDescription ? ' vrp-desc--empty' : ''}`}>
                <p ref={descRef} className="vrp-desc-text">{displayDescription}</p>
                {hasDescription && (descOverflow || descExpanded) && (
                  <button
                    type="button"
                    className="vrp-desc-toggle"
                    onClick={() => setDescExpanded((o) => !o)}
                    aria-expanded={descExpanded}
                  >
                    {descExpanded ? (
                      <><CaretUp size={13} weight="bold" aria-hidden="true" /> Réduire</>
                    ) : (
                      <><CaretDown size={13} weight="bold" aria-hidden="true" /> Afficher la suite</>
                    )}
                  </button>
                )}
              </div>
            </section>

            {/* ── Carte « Votre session » ── */}
            <aside className="vrp-side" aria-label="Récompense de la session">
              <div className="vrp-card">
                <div className="vrp-card-head">
                  <span className="vrp-badge" aria-hidden="true">
                    <Lightning size={16} weight="fill" />
                  </span>
                  <h2>Votre session</h2>
                </div>

                <p className="vrp-score" aria-live="polite">
                  <span key={sessionPoints} className={sessionPoints > 0 ? 'vrp-bump' : undefined}>
                    {fmtNum(sessionPoints)}
                  </span>
                  <small>points gagnés</small>
                </p>

                <div className="vrp-meter">
                  <div
                    className="vrp-meter-track"
                    role="progressbar"
                    aria-label="Progression vers la validation"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={progressPct}
                  >
                    <span
                      className={watchRatio >= 1 ? 'is-done' : undefined}
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                  <p className="vrp-meter-count">
                    {Math.min(watchedSec, minWatchSeconds)} s / {minWatchSeconds} s
                  </p>
                </div>

                <p className={`vrp-status${status.done ? ' vrp-status--done' : ''}`} role="status">
                  {status.spinner ? (
                    <span className="vrp-spinner vrp-spinner--sm" aria-hidden="true" />
                  ) : (
                    <status.Icon size={16} weight={status.fill ? 'fill' : 'bold'} aria-hidden="true" />
                  )}
                  <span>{status.text}</span>
                </p>

                <dl className="vrp-stats">
                  <div>
                    <dt>Récompense</dt>
                    <dd>{fmtNum(pointsPerSecond)} {pointsPerSecond >= 2 ? 'pts' : 'pt'} / s</dd>
                  </div>
                  <div>
                    <dt>Seuil minimum</dt>
                    <dd>{minWatchSeconds} s</dd>
                  </div>
                  <div>
                    <dt>Plafond</dt>
                    <dd>Aucun</dd>
                  </div>
                </dl>
              </div>
            </aside>

            {/* ── Commentaires ── */}
            <section className="vrp-comments" aria-labelledby="vrp-cmt-title">
              <h2 id="vrp-cmt-title" className="vrp-cmt-title">
                Commentaires
                <span className="vrp-cmt-count">{comments.length}</span>
              </h2>

              <div className="vrp-hint">
                <Trophy size={15} weight="fill" aria-hidden="true" />
                <p>Gagnez des points en commentant, en aimant et en répondant aux autres membres.</p>
              </div>

              <div className="vrp-compose">
                <span className="vrp-ava vrp-ava--me" aria-hidden="true">
                  <User size={16} weight="bold" />
                </span>
                <div className="vrp-compose-main">
                  {replyTo && (
                    <div className="vrp-reply-tag">
                      <ArrowBendDownRight size={13} weight="bold" aria-hidden="true" />
                      <span>Réponse à <strong>{replyTo.author}</strong></span>
                      <button
                        type="button"
                        className="vrp-mini vrp-mini--sm"
                        onClick={() => setReplyTo(null)}
                        aria-label="Annuler la réponse"
                      >
                        <X size={12} weight="bold" />
                      </button>
                    </div>
                  )}

                  <form className="vrp-form" onSubmit={handleSubmitComment}>
                    <input
                      ref={commentInputRef}
                      className="vrp-input"
                      type="text"
                      placeholder={replyTo ? `Répondre à ${replyTo.author}…` : 'Ajouter un commentaire…'}
                      aria-label="Votre commentaire"
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      onFocus={() => setComposeOpen(true)}
                      maxLength={500}
                      disabled={posting}
                    />
                    {showComposeActions && (
                      <div className="vrp-form-actions">
                        <span className="vrp-count">{commentText.length}/500</span>
                        <button type="button" className="vrp-btn vrp-btn--ghost" onClick={cancelCompose}>
                          Annuler
                        </button>
                        <button
                          type="submit"
                          className="vrp-btn vrp-btn--primary"
                          disabled={!commentText.trim() || posting}
                        >
                          {posting ? (
                            <span className="vrp-spinner vrp-spinner--sm vrp-spinner--light" aria-hidden="true" />
                          ) : (
                            <PaperPlaneRight size={14} weight="fill" aria-hidden="true" />
                          )}
                          {replyTo ? 'Répondre' : 'Commenter'}
                        </button>
                      </div>
                    )}
                  </form>
                </div>
              </div>

              <div className="vrp-list">
                {isLoadingComments ? (
                  <div className="vrp-loading" role="status">
                    <span className="vrp-spinner" aria-hidden="true" />
                    <span>Chargement des commentaires…</span>
                  </div>
                ) : topComments.length === 0 ? (
                  <div className="vrp-empty">
                    <span className="vrp-empty-ico" aria-hidden="true">
                      <ChatCircle size={20} weight="bold" />
                    </span>
                    <h3>Aucun commentaire pour le moment</h3>
                    <p>Soyez le premier à partager votre avis.</p>
                  </div>
                ) : (
                  topComments.map((cmt) => (
                    <CommentItem
                      key={cmt.id}
                      comment={cmt}
                      currentUserId={currentUserId}
                      onReply={handleReply}
                      onDelete={(id) => deleteComment(video.id, id)}
                      onLike={handleCommentLike}
                      pendingLikes={likePending}
                      replies={comments.filter((c) => c.parent_comment_id === cmt.id)}
                    />
                  ))
                )}
              </div>
            </section>
          </div>
        </div>

        {/* ── Toast interne ── */}
        {toastVisible && (
          <div className="vrp-toast" role="status" aria-live="polite">
            <Trophy size={15} weight="fill" aria-hidden="true" />
            <span>{toastMsg}</span>
          </div>
        )}
      </div>
    </RestrictedGuard>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Like d'un commentaire (réutilisé pour les réponses)
// ─────────────────────────────────────────────────────────────────────────────
function LikeButton({ liked, count, pending, onClick }) {
  return (
    <button
      type="button"
      className={`vrp-tool${liked ? ' vrp-tool--on' : ''}`}
      onClick={onClick}
      disabled={pending}
      aria-label={liked ? 'Retirer mon j’aime' : 'J’aime'}
      aria-pressed={liked}
    >
      <ThumbsUp size={14} weight={liked ? 'fill' : 'bold'} aria-hidden="true" />
      {count > 0 && <span>{count}</span>}
    </button>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// CommentItem
// ─────────────────────────────────────────────────────────────────────────────
function CommentItem({
  comment,
  onReply,
  onDelete,
  onLike,
  pendingLikes,
  currentUserId = null,
  replies = [],
}) {
  const [showReplies, setShowReplies] = useState(false)
  const [confirmDel, setConfirmDel] = useState(false)
  const prevReplies = useRef(replies.length)

  // Une nouvelle réponse (la mienne) déplie automatiquement le fil
  useEffect(() => {
    if (replies.length > prevReplies.current) setShowReplies(true)
    prevReplies.current = replies.length
  }, [replies.length])

  const isOwn = !!currentUserId && comment.user_id === currentUserId
  const authorName = isOwn ? 'Vous' : (comment.user?.nom_complet || 'Utilisateur')

  return (
    <article className="vrp-cmt">
      <span className="vrp-ava" aria-hidden="true">{initials(authorName)}</span>
      <div className="vrp-cmt-body">
        <header className="vrp-cmt-by">
          <span className="vrp-cmt-author">{authorName}</span>
          {isOwn && <span className="vrp-you">Auteur</span>}
          <time className="vrp-cmt-time" dateTime={comment.created_at}>{timeAgo(comment.created_at)}</time>
        </header>
        <p className="vrp-cmt-text">{comment.contenu ?? comment.content}</p>

        <div className="vrp-tools">
          <LikeButton
            liked={comment.user_liked === true}
            count={comment.like_count || 0}
            pending={pendingLikes.has(comment.id)}
            onClick={() => onLike?.(comment.id)}
          />
          <button type="button" className="vrp-tool" onClick={() => onReply(comment)}>
            Répondre
          </button>

          {isOwn && (confirmDel ? (
            <span className="vrp-confirm" role="group" aria-label="Confirmer la suppression">
              <span>Supprimer ?</span>
              <button
                type="button"
                className="vrp-tool vrp-tool--danger"
                onClick={() => { setConfirmDel(false); onDelete(comment.id) }}
              >
                Oui
              </button>
              <button type="button" className="vrp-tool" onClick={() => setConfirmDel(false)}>
                Non
              </button>
            </span>
          ) : (
            <button
              type="button"
              className="vrp-tool vrp-tool--icon"
              onClick={() => setConfirmDel(true)}
              aria-label="Supprimer le commentaire"
            >
              <Trash size={14} weight="bold" aria-hidden="true" />
            </button>
          ))}
        </div>

        {replies.length > 0 && (
          <button
            type="button"
            className="vrp-replies-toggle"
            onClick={() => setShowReplies((s) => !s)}
            aria-expanded={showReplies}
          >
            {showReplies ? <CaretUp size={13} weight="bold" /> : <CaretDown size={13} weight="bold" />}
            {replies.length} réponse{replies.length > 1 ? 's' : ''}
          </button>
        )}

        {showReplies && (
          <div className="vrp-replies">
            {replies.map((rep) => {
              const repIsOwn = !!currentUserId && rep.user_id === currentUserId
              const repAuthor = repIsOwn ? 'Vous' : (rep.user?.nom_complet || 'Utilisateur')
              return (
                <article key={rep.id} className="vrp-cmt vrp-cmt--reply">
                  <span className="vrp-ava vrp-ava--sm" aria-hidden="true">{initials(repAuthor)}</span>
                  <div className="vrp-cmt-body">
                    <header className="vrp-cmt-by">
                      <span className="vrp-cmt-author">{repAuthor}</span>
                      {repIsOwn && <span className="vrp-you">Auteur</span>}
                      <time className="vrp-cmt-time" dateTime={rep.created_at}>{timeAgo(rep.created_at)}</time>
                    </header>
                    <p className="vrp-cmt-text">{rep.contenu ?? rep.content}</p>
                    <div className="vrp-tools">
                      <LikeButton
                        liked={rep.user_liked === true}
                        count={rep.like_count || 0}
                        pending={pendingLikes.has(rep.id)}
                        onClick={() => onLike?.(rep.id)}
                      />
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </div>
    </article>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// CSS — THÈME CLAIR
// ─────────────────────────────────────────────────────────────────────────────
const CSS = `
  .vrp-root *, .vrp-root *::before, .vrp-root *::after { box-sizing: border-box; margin: 0; padding: 0; }

  .vrp-root {
    /* Palette alignée sur VideoList : blanc / gris / vert #14472F */
    --p-bg: #FFFFFF;
    --p-s1: #FFFFFF;
    --p-s2: #F4F4F5;
    --p-s3: #EFEFF1;
    --p-line: #E4E4E7;
    --p-line-2: #D4D4D8;
    --p-text: #0A0A0A;
    --p-text-2: #52525B;
    --p-text-3: #A1A1AA;
    --p-green: #14472F;
    --p-ink: #0A0A0A;

    position: fixed;
    inset: 0;
    z-index: 1000;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    background: var(--p-bg);
    color: var(--p-text);
    font-family: var(--font-sans, 'Bricolage Grotesque'), sans-serif;
    font-variant-numeric: tabular-nums;
    -webkit-font-smoothing: antialiased;
  }
  .vrp-root button { font-family: inherit; color: inherit; }
  .vrp-root :focus-visible { outline: 2px solid var(--p-ink); outline-offset: 2px; }

  /* ── En-tête ── */
  .vrp-header {
    flex-shrink: 0;
    display: flex;
    align-items: center;
    gap: 12px;
    height: calc(56px + env(safe-area-inset-top, 0px));
    padding: env(safe-area-inset-top, 0px) clamp(12px, 3vw, 24px) 0;
    background: var(--p-bg);
    border-bottom: 1px solid var(--p-line);
  }

  .vrp-brand { flex: 1; min-width: 0; display: flex; align-items: center; gap: 10px; }
  .vrp-mark {
    flex-shrink: 0;
    width: 30px;
    height: 30px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: var(--p-ink);
    border-radius: 9px;
    color: #FFFFFF;
  }
  .vrp-brand-name {
    font-size: 14.5px;
    font-weight: 650;
    letter-spacing: -0.015em;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    color: var(--p-ink);
  }
  .vrp-brand-divider {
    flex-shrink: 0;
    width: 1px;
    height: 16px;
    background: var(--p-line-2);
  }
  .vrp-brand-status {
    font-size: 12.5px;
    font-weight: 500;
    letter-spacing: -0.005em;
    color: var(--p-text-2);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .vrp-pts-chip {
    flex-shrink: 0;
    height: 38px;
    display: inline-flex;
    align-items: center;
    gap: 7px;
    padding: 0 13px 0 11px;
    background: var(--p-s2);
    border: 1px solid var(--p-line);
    border-radius: 11px;
    font-size: 14px;
    font-weight: 700;
    color: var(--p-text-2);
    transition: background 250ms, color 250ms, border-color 250ms;
  }
  .vrp-pts-chip small { font-size: 11.5px; font-weight: 500; color: var(--p-text-3); }
  .vrp-pts-chip--active { background: var(--p-green); border-color: var(--p-green); color: #FFFFFF; }
  .vrp-pts-chip--active small { color: rgba(255, 255, 255, 0.7); }

  @keyframes vrp-bump { 0% { transform: scale(1); } 40% { transform: scale(1.22); } 100% { transform: scale(1); } }
  .vrp-bump { display: inline-block; animation: vrp-bump 420ms cubic-bezier(0.34, 1.56, 0.64, 1); }

  /* ── Zone de défilement + mise en page ── */
  .vrp-scroll {
    flex: 1;
    overflow-y: auto;
    overscroll-behavior: contain;
    scrollbar-width: thin;
    scrollbar-color: rgba(10, 10, 10, 0.18) transparent;
  }
  .vrp-scroll::-webkit-scrollbar { width: 6px; }
  .vrp-scroll::-webkit-scrollbar-thumb { background: rgba(10, 10, 10, 0.18); border-radius: 6px; }

  /* Mobile : colonne, lecteur épinglé */
  .vrp-layout { display: flex; flex-direction: column; max-width: 1240px; margin: 0 auto; }
  .vrp-stage { order: 1; position: sticky; top: 0; z-index: 10; background: #000; }
  .vrp-info { order: 2; padding: 18px 16px 4px; }
  .vrp-side { order: 3; padding: 16px; }
  .vrp-comments { order: 4; padding: 8px 16px calc(48px + env(safe-area-inset-bottom, 0px)); }

  /* ── Lecteur ── */
  .vrp-video-zone {
    width: 100%;
    aspect-ratio: 16 / 9;
    max-height: 56vh;
    max-height: 56dvh;
    background: #000;
    overflow: hidden;
  }
  .vrp-video-zone > * { width: 100% !important; height: 100% !important; }
  .vrp-video-zone video,
  .vrp-video-zone .custom-video-player,
  .vrp-video-zone .video-js,
  .vrp-video-zone .vjs-control-bar,
  .vrp-video-zone [class*="controls"] { width: 100% !important; display: flex !important; }

  .vrp-stage-bar { height: 3px; background: var(--p-line); }
  .vrp-stage-bar > span {
    display: block;
    height: 100%;
    background: var(--p-ink);
    transition: width 850ms cubic-bezier(0.22, 1, 0.36, 1);
  }
  .vrp-stage-bar > span.is-done { background: var(--p-green); }

  /* ── Titre, tags, actions ── */
  .vrp-title {
    font-size: 19px;
    font-weight: 700;
    line-height: 1.3;
    letter-spacing: -0.022em;
    text-wrap: balance;
    color: var(--p-ink);
  }
  .vrp-tags { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
  .vrp-tag {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    height: 26px;
    padding: 0 10px 0 8px;
    background: var(--p-s2);
    border: 1px solid var(--p-line);
    border-radius: 8px;
    font-size: 12.5px;
    font-weight: 600;
    color: var(--p-text-2);
  }

  .vrp-actions { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 16px; }
  .vrp-pill {
    height: 40px;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 0 16px 0 14px;
    background: var(--p-s2);
    border: 1px solid var(--p-line);
    border-radius: 12px;
    font-size: 14px;
    font-weight: 600;
    color: var(--p-ink);
    cursor: pointer;
    transition: background 150ms, border-color 150ms, color 150ms, transform 120ms;
  }
  .vrp-pill:hover:not(:disabled) { background: var(--p-s3); border-color: var(--p-line-2); }
  .vrp-pill:active:not(:disabled) { transform: scale(0.97); }
  .vrp-pill:disabled { opacity: 0.6; cursor: progress; }
  .vrp-pill--on,
  .vrp-pill--on:hover:not(:disabled) {
    background: var(--p-green);
    border-color: var(--p-green);
    color: #FFFFFF;
  }
  .vrp-pill--on svg,
  .vrp-pill--on span,
  .vrp-pill--on:hover:not(:disabled) svg,
  .vrp-pill--on:hover:not(:disabled) span { color: #FFFFFF; }

  /* ── Partage ── */
  @keyframes vrp-drop { from { opacity: 0; transform: translateY(-6px); } to { opacity: 1; transform: none; } }
  .vrp-share {
    margin-top: 14px;
    padding: 16px;
    background: var(--p-bg);
    border: 1px solid var(--p-line);
    border-radius: 16px;
    box-shadow: 0 2px 10px -4px rgba(10, 10, 10, 0.08);
    animation: vrp-drop 220ms cubic-bezier(0.22, 1, 0.36, 1) both;
  }
  .vrp-share-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 14px; }
  .vrp-share-head h2 { font-size: 14px; font-weight: 650; letter-spacing: -0.01em; color: var(--p-ink); }
  .vrp-mini {
    width: 30px;
    height: 30px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: transparent;
    border: 0;
    border-radius: 8px;
    color: var(--p-text-2);
    cursor: pointer;
    transition: background 140ms, color 140ms;
  }
  .vrp-mini:hover { background: var(--p-s3); color: var(--p-ink); }
  .vrp-mini--sm { width: 22px; height: 22px; border-radius: 6px; }

  .vrp-share-nets { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-bottom: 12px; }
  .vrp-net {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    padding: 12px 4px 10px;
    background: var(--p-s2);
    border: 1px solid var(--p-line);
    border-radius: 12px;
    font-size: 12px;
    font-weight: 600;
    color: var(--p-text-2);
    cursor: pointer;
    transition: background 150ms, border-color 150ms, color 150ms;
  }
  .vrp-net:hover { background: var(--p-s3); border-color: var(--p-line-2); color: var(--p-ink); }
  .vrp-net-ico {
    width: 38px;
    height: 38px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: var(--p-bg);
    border: 1px solid var(--p-line);
    border-radius: 10px;
    color: var(--p-ink);
  }

  .vrp-linkrow {
    display: flex;
    align-items: stretch;
    height: 42px;
    background: var(--p-bg);
    border: 1px solid var(--p-line);
    border-radius: 11px;
    overflow: hidden;
  }
  .vrp-linkrow-url {
    flex: 1;
    min-width: 0;
    padding: 0 12px;
    background: transparent;
    border: 0;
    outline: none;
    font-family: inherit;
    font-size: 13px;
    color: var(--p-text-2);
    text-overflow: ellipsis;
  }
  .vrp-linkrow-btn {
    flex-shrink: 0;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 0 14px;
    background: var(--p-s3);
    border: 0;
    border-left: 1px solid var(--p-line);
    font-size: 13px;
    font-weight: 650;
    color: var(--p-ink);
    cursor: pointer;
    transition: background 140ms;
  }
  .vrp-linkrow-btn:hover { background: var(--p-line); }
  .vrp-linkrow-btn.is-ok { background: var(--p-green); color: #FFFFFF; }

  /* ── Description ── */
  .vrp-desc {
    margin-top: 16px;
    padding: 14px 16px;
    background: var(--p-s2);
    border: 1px solid var(--p-line);
    border-radius: 14px;
  }
  .vrp-desc--empty { background: var(--p-s2); }
  .vrp-desc-text {
    font-size: 14px;
    line-height: 1.65;
    color: var(--p-text-2);
    white-space: pre-line;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
  .vrp-desc--empty .vrp-desc-text { color: var(--p-text-3); font-style: italic; }
  .vrp-desc--open .vrp-desc-text { -webkit-line-clamp: unset; display: block; overflow: visible; }
  .vrp-desc-toggle {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    margin-top: 10px;
    padding: 0;
    background: none;
    border: 0;
    font-size: 13px;
    font-weight: 650;
    color: var(--p-ink);
    cursor: pointer;
    opacity: 0.8;
    transition: opacity 140ms;
  }
  .vrp-desc-toggle:hover { opacity: 1; }

  /* ── Carte « Votre session » ── */
  .vrp-card {
    padding: 18px;
    background: var(--p-bg);
    border: 1px solid var(--p-line);
    border-radius: 18px;
    box-shadow: 0 2px 12px -6px rgba(10, 10, 10, 0.08);
  }
  .vrp-card-head { display: flex; align-items: center; gap: 10px; }
  .vrp-card-head h2 { font-size: 14.5px; font-weight: 650; letter-spacing: -0.012em; color: var(--p-ink); }
  .vrp-badge {
    width: 30px;
    height: 30px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: var(--p-green);
    border-radius: 9px;
    color: #FFFFFF;
  }
  .vrp-score { display: flex; align-items: baseline; gap: 8px; margin-top: 16px; }
  .vrp-score > span { font-size: 38px; font-weight: 750; letter-spacing: -0.04em; line-height: 1; color: var(--p-ink); }
  .vrp-score small { font-size: 13px; font-weight: 500; color: var(--p-text-2); }

  .vrp-meter { margin-top: 16px; }
  .vrp-meter-track { height: 6px; background: var(--p-s3); border-radius: 9999px; overflow: hidden; }
  .vrp-meter-track > span {
    display: block;
    height: 100%;
    background: var(--p-ink);
    border-radius: inherit;
    transition: width 850ms cubic-bezier(0.22, 1, 0.36, 1);
  }
  .vrp-meter-track > span.is-done { background: var(--p-green); }
  .vrp-meter-count { margin-top: 8px; font-size: 12.5px; font-weight: 500; color: var(--p-text-2); }

  .vrp-status {
    display: flex;
    align-items: center;
    gap: 9px;
    margin-top: 14px;
    padding: 10px 12px;
    background: var(--p-s2);
    border: 1px solid var(--p-line);
    border-radius: 11px;
    font-size: 13px;
    font-weight: 550;
    line-height: 1.35;
    color: var(--p-text-2);
  }
  .vrp-status svg, .vrp-status .vrp-spinner { flex-shrink: 0; }
  .vrp-status--done { background: var(--p-green); border-color: var(--p-green); color: #FFFFFF; }
  .vrp-status--done svg { color: #FFFFFF; }

  .vrp-stats { margin-top: 16px; border-top: 1px solid var(--p-line); }
  .vrp-stats > div {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 11px 0;
    border-bottom: 1px solid var(--p-line);
    font-size: 13px;
  }
  .vrp-stats > div:last-child { border-bottom: 0; padding-bottom: 0; }
  .vrp-stats dt { color: var(--p-text-2); }
  .vrp-stats dd { font-weight: 650; color: var(--p-ink); }

  /* ── Commentaires ── */
  .vrp-cmt-title { display: flex; align-items: center; gap: 10px; font-size: 17px; font-weight: 700; letter-spacing: -0.02em; color: var(--p-ink); }
  .vrp-cmt-count {
    min-width: 24px;
    height: 22px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 0 8px;
    background: var(--p-s3);
    border-radius: 7px;
    font-size: 12px;
    font-weight: 650;
    color: var(--p-text-2);
  }
  .vrp-hint {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    margin-top: 14px;
    padding: 11px 14px;
    background: var(--p-s2);
    border: 1px solid var(--p-line);
    border-radius: 12px;
    font-size: 13px;
    line-height: 1.5;
    color: var(--p-text-2);
  }
  .vrp-hint svg { flex-shrink: 0; margin-top: 2px; color: var(--p-green); }

  .vrp-compose { display: flex; gap: 12px; margin: 22px 0 8px; }
  .vrp-compose-main { flex: 1; min-width: 0; }
  .vrp-ava {
    flex-shrink: 0;
    width: 34px;
    height: 34px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: var(--p-s3);
    border: 1px solid var(--p-line);
    border-radius: 50%;
    font-size: 12px;
    font-weight: 700;
    color: var(--p-text-2);
  }
  .vrp-ava--sm { width: 28px; height: 28px; font-size: 10.5px; }
  .vrp-ava--me { background: var(--p-ink); border-color: var(--p-ink); color: #FFFFFF; }

  .vrp-reply-tag {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    margin-bottom: 8px;
    padding: 3px 4px 3px 9px;
    background: var(--p-s2);
    border: 1px solid var(--p-line);
    border-radius: 8px;
    font-size: 12px;
    color: var(--p-text-2);
  }
  .vrp-reply-tag strong { color: var(--p-ink); font-weight: 650; }

  .vrp-form { display: flex; flex-direction: column; gap: 10px; }
  .vrp-input {
    width: 100%;
    height: 42px;
    padding: 0 2px;
    background: transparent;
    border: 0;
    border-bottom: 1.5px solid var(--p-line-2);
    border-radius: 0;
    outline: none;
    font-family: inherit;
    font-size: 15px;
    color: var(--p-ink);
    transition: border-color 160ms;
  }
  .vrp-input::placeholder { color: var(--p-text-3); }
  .vrp-input:focus { border-bottom-color: var(--p-ink); }
  .vrp-input:disabled { opacity: 0.6; }

  .vrp-form-actions { display: flex; align-items: center; gap: 8px; animation: vrp-drop 180ms ease-out both; }
  .vrp-count { margin-right: auto; font-size: 12px; color: var(--p-text-3); }
  .vrp-btn {
    height: 38px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 7px;
    padding: 0 16px;
    border: 1px solid transparent;
    border-radius: 11px;
    font-size: 13.5px;
    font-weight: 650;
    cursor: pointer;
    transition: background 150ms, opacity 150ms, transform 120ms;
  }
  .vrp-btn:active:not(:disabled) { transform: scale(0.97); }
  .vrp-btn--ghost { background: transparent; color: var(--p-text-2); }
  .vrp-btn--ghost:hover { background: var(--p-s3); color: var(--p-ink); }
  .vrp-btn--primary { background: var(--p-ink); color: #FFFFFF; }
  .vrp-btn--primary svg { color: #FFFFFF; }
  .vrp-btn--primary:hover:not(:disabled) { background: #27272A; color: #FFFFFF; }
  .vrp-btn--primary:disabled { background: var(--p-s3); color: var(--p-text-3); cursor: not-allowed; }
  .vrp-btn--primary:disabled svg { color: var(--p-text-3); }

  .vrp-list { display: flex; flex-direction: column; margin-top: 8px; }
  .vrp-cmt { display: flex; gap: 12px; padding: 16px 0; border-bottom: 1px solid var(--p-line); }
  .vrp-list > .vrp-cmt:last-child { border-bottom: 0; }
  .vrp-cmt-body { flex: 1; min-width: 0; }
  .vrp-cmt-by { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; margin-bottom: 4px; }
  .vrp-cmt-author { font-size: 13.5px; font-weight: 700; color: var(--p-ink); }
  .vrp-you {
    height: 18px;
    display: inline-flex;
    align-items: center;
    padding: 0 7px;
    background: var(--p-green);
    border-radius: 6px;
    font-size: 11px;
    font-weight: 650;
    color: #FFFFFF;
  }
  .vrp-cmt-time { font-size: 12px; color: var(--p-text-3); }
  .vrp-cmt-text { font-size: 14px; line-height: 1.6; color: var(--p-text-2); word-break: break-word; white-space: pre-line; }

  .vrp-tools { display: flex; align-items: center; flex-wrap: wrap; gap: 4px; margin: 8px 0 0 -8px; }
  .vrp-tool {
    height: 30px;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 0 10px;
    background: transparent;
    border: 0;
    border-radius: 9px;
    font-size: 12.5px;
    font-weight: 650;
    color: var(--p-text-2);
    cursor: pointer;
    transition: background 140ms, color 140ms;
  }
  .vrp-tool:hover:not(:disabled) { background: var(--p-s3); color: var(--p-ink); }
  .vrp-tool:disabled { opacity: 0.55; cursor: progress; }
  .vrp-tool--on { color: var(--p-green); }
  .vrp-tool--on svg { color: var(--p-green); }
  .vrp-tool--icon { width: 30px; padding: 0; justify-content: center; }
  .vrp-tool--danger,
  .vrp-tool--danger:hover:not(:disabled) {
    background: var(--p-ink);
    color: #FFFFFF;
  }
  .vrp-tool--danger svg { color: #FFFFFF; }
  .vrp-confirm { display: inline-flex; align-items: center; gap: 2px; font-size: 12.5px; color: var(--p-text-2); padding-left: 8px; }

  .vrp-replies-toggle {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    height: 30px;
    margin: 6px 0 0 -8px;
    padding: 0 10px;
    background: transparent;
    border: 0;
    border-radius: 9px;
    font-size: 12.5px;
    font-weight: 650;
    color: var(--p-ink);
    cursor: pointer;
    transition: background 140ms;
  }
  .vrp-replies-toggle:hover { background: var(--p-s3); }
  .vrp-replies { margin-top: 6px; padding-left: 16px; border-left: 1.5px solid var(--p-line-2); }
  .vrp-cmt--reply { padding: 12px 0; border-bottom: 0; }

  .vrp-loading { display: flex; align-items: center; gap: 12px; padding: 36px 0; font-size: 13.5px; color: var(--p-text-2); }
  .vrp-empty { display: flex; flex-direction: column; align-items: center; padding: 44px 16px; text-align: center; }
  .vrp-empty-ico {
    width: 44px;
    height: 44px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 14px;
    background: var(--p-ink);
    border-radius: 12px;
    color: #FFFFFF;
  }
  .vrp-empty h3 { font-size: 15px; font-weight: 650; letter-spacing: -0.012em; color: var(--p-ink); }
  .vrp-empty p { margin-top: 4px; font-size: 13.5px; color: var(--p-text-2); }

  /* ── Spinner fin ── */
  @keyframes vrp-spin { to { transform: rotate(360deg); } }
  .vrp-spinner {
    width: 20px;
    height: 20px;
    border: 1.5px solid rgba(10, 10, 10, 0.15);
    border-top-color: var(--p-ink);
    border-radius: 50%;
    animation: vrp-spin 0.7s linear infinite;
  }
  .vrp-spinner--sm { width: 15px; height: 15px; }
  .vrp-spinner--light { border-color: rgba(255, 255, 255, 0.3); border-top-color: #FFFFFF; }

  /* ── Toast interne ── */
  @keyframes vrp-toast-in { from { opacity: 0; transform: translate(-50%, 10px); } to { opacity: 1; transform: translate(-50%, 0); } }
  .vrp-toast {
    position: fixed;
    left: 50%;
    bottom: calc(24px + env(safe-area-inset-bottom, 0px));
    z-index: 9999;
    max-width: calc(100vw - 32px);
    display: flex;
    align-items: center;
    gap: 9px;
    padding: 11px 18px 11px 14px;
    background: linear-gradient(145deg, #0F4D36, #0A3B29);
    border-radius: 12px;
    box-shadow: 0 14px 40px -10px rgba(7, 43, 30, 0.5);
    font-size: 13.5px;
    font-weight: 650;
    color: #FFFFFF;
    transform: translateX(-50%);
    animation: vrp-toast-in 260ms cubic-bezier(0.22, 1, 0.36, 1) both;
  }
  .vrp-toast span { overflow: hidden; text-overflow: ellipsis; }
  .vrp-toast svg { color: #FFFFFF; }

  /* ── Bureau ── */
  @media (min-width: 1024px) {
    .vrp-pts-chip { display: none; }
    .vrp-layout {
      display: grid;
      grid-template-columns: minmax(0, 1fr) 360px;
      grid-template-areas:
        'stage side'
        'info side'
        'comments side';
      grid-template-rows: auto auto 1fr;
      column-gap: 32px;
      padding: 24px 32px 64px;
    }
    .vrp-stage { grid-area: stage; order: 0; position: static; border-radius: 18px; overflow: hidden; }
    .vrp-video-zone { max-height: 72vh; max-height: 72dvh; }
    .vrp-stage-bar { display: none; }
    .vrp-info { grid-area: info; order: 0; padding: 22px 0 0; }
    .vrp-title { font-size: 22px; }
    .vrp-side { grid-area: side; order: 0; position: sticky; top: 24px; align-self: start; padding: 0; }
    .vrp-comments { grid-area: comments; order: 0; padding: 32px 0 0; }
  }

  @media (max-width: 380px) {
    .vrp-brand-name { display: none; }
    .vrp-brand-divider { display: none; }
  }

  @media (prefers-reduced-motion: reduce) {
    .vrp-share, .vrp-form-actions, .vrp-toast, .vrp-bump { animation: none; }
    .vrp-stage-bar > span, .vrp-meter-track > span { transition: none; }
    .vrp-spinner { animation-duration: 1.6s; }
  }
`

export { VideoRewardsPlayer }