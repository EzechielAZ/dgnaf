// features/video-rewards/components/VideoRewardsPlayer.jsx
import { useState, useEffect, useRef, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import CustomVideoPlayer from '../../ecommerce/components/ProductDetail/CustomVideoPlayer'
import VideoWithAds from '../../ads/components/VideoWithAds'
import { useVideoRewards } from '../hooks/useVideoRewards'
import { useAuthContext } from '../../../shared/contexts/AuthContext'
import { supabase } from '../../../shared/lib/supabase'   // ⭐ AJOUT
import RestrictedGuard from './RestrictedGuard'
import {
  ChevronLeft, Trophy, Loader2, Clock, Zap,
  ThumbsUp, ThumbsDown, Share2, MessageSquare,
  Send, Trash2, ChevronDown, ChevronUp,
  CornerDownRight, CheckCircle2,
} from 'lucide-react'

// ── Social Icons ──────────────────────────────────────────────────────────────
const IconWhatsApp = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" width="17" height="17">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
  </svg>
)
const IconFacebook = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" width="17" height="17">
    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
  </svg>
)
const IconTelegram = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" width="17" height="17">
    <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
  </svg>
)

// ── Helpers ───────────────────────────────────────────────────────────────────
function timeAgo(dateStr) {
  const diff = Math.floor((Date.now() - new Date(dateStr)) / 1000)
  if (diff < 60) return `${diff}s`
  if (diff < 3600) return `${Math.floor(diff / 60)} min`
  if (diff < 86400) return `${Math.floor(diff / 3600)} h`
  const d = Math.floor(diff / 86400)
  return d === 1 ? 'hier' : `il y a ${d} j`
}

function initials(name = '') {
  return name.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase() || '?'
}

function fmtCount(n) {
  if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M`
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`
  return String(n)
}

// ── Toast config partagé ──────────────────────────────────────────────────────
const POINTS_TOAST_STYLE = {
  background: '#1a1a1a',
  color: '#fff',
  border: '1px solid rgba(255,107,53,0.4)',
  borderRadius: '10px',
  fontFamily: 'Outfit, sans-serif',
  fontSize: '13px',
  fontWeight: '600',
  padding: '8px 16px',
}

// ─────────────────────────────────────────────────────────────────────────────
export default function VideoRewardsPlayer({
  video,
  pointsConfig,
  onComplete,
  onBack,
  lastPointsAwarded = 0,
}) {
  const navigate = useNavigate()
  const videoZoneRef = useRef(null)
  const { user } = useAuthContext()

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
  const [toastVisible, setToastVisible] = useState(false)
  const [toastMsg, setToastMsg] = useState('')
  const [watchedSec, setWatchedSec] = useState(0)
  const [copied, setCopied] = useState(false)
  const [descExpanded, setDescExpanded] = useState(false)
  const [shareOpen, setShareOpen] = useState(false)
  const [showDetailsBanner, setShowDetailsBanner] = useState(false)

  // Ads : on met en pause le timer pendant la pub
  const [adPlaying, setAdPlaying] = useState(false)

  // ⭐ NOUVEAU : refs pour le multiplicateur
  const rpcCallCountRef = useRef(0)
  const multiplierAppliedRef = useRef(false)

  // Comments
  const [commentText, setCommentText] = useState('')
  const [replyTo, setReplyTo] = useState(null)
  const [videoLikePending, setVideoLikePending] = useState(false)
  const [likePending, setLikePending] = useState(() => new Set())
  const commentLikedHistory = useRef(new Set())
  const commentInputRef = useRef(null)
  const watchIntervalRef = useRef(null)

  // ── Config ────────────────────────────────────────────────────────────────
  const minWatchSeconds = pointsConfig?.min_seconds ?? 30
  const pointsPerSecond = pointsConfig?.points_per_second ?? 0.1
  const maxPointsPerVideo = pointsConfig?.max_points_per_video ?? 500
  const watchRatio = Math.min(watchedSec / minWatchSeconds, 1)

  const likeCount = videoLikes[video.id] ?? 0
  const isLiked = userLiked[video.id] ?? false
  const comments = videoComments[video.id] ?? []
  const isLoadingComments = commentLoading[video.id] ?? false
  const topComments = comments.filter(c => !c.parent_comment_id)

  useEffect(() => { initSocialData(video.id) }, [video.id, initSocialData])

  // ── Toast interne ─────────────────────────────────────────────────────────
  const showToast = useCallback((msg) => {
    setToastMsg(msg); setToastVisible(true)
    setTimeout(() => setToastVisible(false), 3000)
  }, [])

  // ── Watch timer ───────────────────────────────────────────────────────────
  const startTick = useCallback(() => {
    if (watchIntervalRef.current) return
    if (adPlaying) return
    watchIntervalRef.current = setInterval(() => {
      setWatchedSec(s => s + 1)
    }, 1000)
  }, [adPlaying])

  const stopTick = useCallback(() => {
    clearInterval(watchIntervalRef.current)
    watchIntervalRef.current = null
  }, [])

  useEffect(() => () => stopTick(), [stopTick])

  // Met le timer en pause quand la pub démarre
  useEffect(() => {
    if (adPlaying) stopTick()
  }, [adPlaying, stopTick])

  const handleVideoEnded = useCallback(() => {
    setWatchedSec(0)
    stopTick()
  }, [stopTick])

  // ── ⭐ Watch complete : record + multiplicateur ──────────────────────────
  const handleWatchComplete = async (watchedSeconds) => {
    if (isSubmitting) return
    setIsSubmitting(true)

    rpcCallCountRef.current += 1
    const isFirstCall = rpcCallCountRef.current === 1

    try {
      const result = await onComplete?.(watchedSeconds)

      if (result?.success && result.points_awarded > 0) {
        let totalAwarded = result.points_awarded

        // 🎁 Multiplicateur (le SQL gère la différence)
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
            showToast(
              `🎁 Pub regardée ×${bonusData.multiplier} — +${bonusData.bonus_points} pts`
            )
          }
        } catch (e) {
          console.warn('[watch_multiplier]', e)
        }

        setSessionPoints(prev => prev + totalAwarded)

        if (isFirstCall && !firstGainRef.current) {
          firstGainRef.current = true
          showToast('Points en cours d\'accumulation !')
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
        style: POINTS_TOAST_STYLE,
      })
      return
    }

    setLikePending(prev => new Set(prev).add(commentId))
    const result = await toggleCommentLike(commentId)
    setLikePending(prev => {
      const s = new Set(prev)
      s.delete(commentId)
      return s
    })

    if (!result.success) {
      toast.error(result.error || 'Impossible de liker ce commentaire', {
        duration: 3500,
        position: 'top-center',
        style: POINTS_TOAST_STYLE,
      })
      return
    }

    if (result.liked && !commentLikedHistory.current.has(commentId)) {
      commentLikedHistory.current.add(commentId)
      toast.success('+1 point pour votre interaction', {
        duration: 2200,
        position: 'top-center',
        style: POINTS_TOAST_STYLE,
      })
    }
  }

  // ── Share & Copy ─────────────────────────────────────────────────────────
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
    try {
      await navigator.clipboard.writeText(shareUrl)
      setCopied(true); showToast('Lien copié !')
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      const textarea = document.createElement('textarea')
      textarea.value = shareUrl
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      document.body.removeChild(textarea)
      setCopied(true); showToast('Lien copié !')
      setTimeout(() => setCopied(false), 2000)
    }
  }

  // ── Comments ──────────────────────────────────────────────────────────────
  const handleSubmitComment = async (e) => {
    e.preventDefault()
    const text = commentText.trim()
    if (!text) return
    await addComment(video.id, text, replyTo?.id ?? null)
    setCommentText(''); setReplyTo(null)
  }
  const handleReply = (cmt) => {
    setReplyTo({ id: cmt.id, author: cmt.user?.nom_complet ?? 'Utilisateur' })
    setTimeout(() => commentInputRef.current?.focus(), 100)
  }

  // ── Scroll banner logic ───────────────────────────────────────────────────
  useEffect(() => {
    const scrollContainer = document.querySelector('.vrp-body')
    if (!scrollContainer || !videoZoneRef.current) return

    const handleScroll = () => {
      const videoRect = videoZoneRef.current.getBoundingClientRect()
      const containerRect = scrollContainer.getBoundingClientRect()
      const videoHidden = videoRect.top < containerRect.top + 20
      setShowDetailsBanner(videoHidden)
    }

    scrollContainer.addEventListener('scroll', handleScroll)
    handleScroll()

    return () => scrollContainer.removeEventListener('scroll', handleScroll)
  }, [])

  const rewardLabel = `${pointsPerSecond} pts/s`

  // ─────────────────────────────────────────────────────────────────────────
  return (
    <RestrictedGuard video={video}>
      <div className="vrp-root">

        {/* ════════════════════════════════ HEADER ═══════════════════════════ */}
        <header className="vrp-header">
          <button className="vrp-back" onClick={() => { stopTick(); onBack ? onBack() : navigate('/video-rewards') }} aria-label="Retour">
            <ChevronLeft size={18} strokeWidth={2.2} />
          </button>

          <div className="vrp-header-title">
            <span className="vrp-header-label">Vidéo &amp; Récompenses</span>
          </div>

          <div className={`vrp-pts-chip${sessionPoints > 0 ? ' vrp-pts-chip--active' : ''}`}>
            <Trophy size={11} strokeWidth={2.5} />
            <span>{sessionPoints}</span>
            <span className="vrp-pts-chip-unit">pts</span>
          </div>
        </header>

        {/* ════════════════════════════════ VIDEO + ADS ══════════════════════ */}
        <div className="vrp-video-zone" ref={videoZoneRef}>
          <VideoWithAds
            videoId={video.id}
            onAdStateChange={setAdPlaying}
          >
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

        {/* ════════════════════════════════ SCROLLABLE BODY ══════════════════ */}
        <div className="vrp-body">

          {/* Bandeau "Détails" YouTube-like */}
          <div className={`vrp-details-banner ${showDetailsBanner ? 'vrp-details-banner--visible' : ''}`}>
            <span>📄 Détails</span>
          </div>

          {/* ── BLOC 1 · Titre & meta ───────────────────────────────────── */}
          <section className="vrp-section vrp-section--title">
            <h1 className="vrp-title">{video.titre}</h1>

            <div className="vrp-progress-inline">
              <div className="vrp-progress-track">
                <div
                  className={`vrp-progress-fill${watchRatio >= 1 ? ' vrp-progress-fill--done' : ''}`}
                  style={{ width: `${watchRatio * 100}%` }}
                />
              </div>
              <div className="vrp-progress-meta">
                <span className="vrp-progress-txt">
                  <Clock size={10} />
                  {Math.min(watchedSec, minWatchSeconds)}s / {minWatchSeconds}s
                </span>
                {watchRatio >= 1 && !isSubmitting &&
                  <span className="vrp-progress-pending">Seuil atteint – calcul…</span>}
                {watchRatio >= 1 && isSubmitting &&
                  <span className="vrp-progress-pending">Enregistrement…</span>}
              </div>
            </div>

            {video.description && (
              <div className={`vrp-desc-box${descExpanded ? ' vrp-desc-box--open' : ''}`}>
                <p className="vrp-desc-text">{video.description}</p>
                <button className="vrp-desc-toggle" onClick={() => setDescExpanded(o => !o)}>
                  {descExpanded ? <><ChevronUp size={12} /> Réduire</> : <><ChevronDown size={12} /> Suite</>}
                </button>
              </div>
            )}
          </section>

          <div className="vrp-divider" />

          {/* ── BLOC 2 · Interactions (like · dislike · share) ──────────── */}
          <section className="vrp-section vrp-section--actions">
            <div className="vrp-actions-row">
              <div className="vrp-ld-pill">
                <button
                  className={`vrp-ld-btn vrp-ld-btn--like${isLiked ? ' vrp-ld-btn--active' : ''}`}
                  onClick={handleLike}
                  disabled={videoLikePending}
                  aria-label="J'aime"
                >
                  <ThumbsUp size={14} strokeWidth={isLiked ? 2.5 : 1.8} />
                  <span className="vrp-ld-count">{fmtCount(likeCount)}</span>
                </button>
                <div className="vrp-ld-sep" />
                <button className="vrp-ld-btn vrp-ld-btn--dislike" aria-label="Je n'aime pas">
                  <ThumbsDown size={14} strokeWidth={1.8} />
                </button>
              </div>

              <button
                className={`vrp-action-chip${shareOpen ? ' vrp-action-chip--active' : ''}`}
                onClick={() => setShareOpen(o => !o)}
              >
                <Share2 size={13} />
                <span>Partager</span>
              </button>
            </div>
          </section>

          {/* ── BLOC 3 · Partage ─────────────────────────────────────────── */}
          {shareOpen && (
            <section className="vrp-section vrp-section--share">
              <div className="vrp-share-panel">
                <p className="vrp-share-heading">
                  <Share2 size={12} />
                  Partager cette vidéo
                </p>
                <div className="vrp-share-networks">
                  <button className="vrp-share-net vrp-share-net--wa" onClick={() => handleShare('whatsapp')}>
                    <span className="vrp-share-net-ico"><IconWhatsApp /></span>
                    <span>WhatsApp</span>
                  </button>
                  <button className="vrp-share-net vrp-share-net--fb" onClick={() => handleShare('facebook')}>
                    <span className="vrp-share-net-ico"><IconFacebook /></span>
                    <span>Facebook</span>
                  </button>
                  <button className="vrp-share-net vrp-share-net--tg" onClick={() => handleShare('telegram')}>
                    <span className="vrp-share-net-ico"><IconTelegram /></span>
                    <span>Telegram</span>
                  </button>
                </div>
                <div className="vrp-share-link-row">
                  <span className="vrp-share-link-url">{shareUrl}</span>
                  <button
                    className={`vrp-share-copy${copied ? ' vrp-share-copy--ok' : ''}`}
                    onClick={handleCopy}
                  >
                    {copied ? <><CheckCircle2 size={12} /> Copié</> : 'Copier'}
                  </button>
                </div>
              </div>
            </section>
          )}

          <div className="vrp-divider" />

          {/* ── BLOC 4 · Commentaires ────────────────────────────────────── */}
          <section className="vrp-section vrp-section--comments">

            <div className="vrp-cmt-header">
              <h2 className="vrp-cmt-heading">
                Commentaires
                <span className="vrp-cmt-count-badge">{topComments.length}</span>
              </h2>
            </div>

            <div className="vrp-cmt-compose">
              <div className="vrp-cmt-compose-avatar">U</div>
              <div className="vrp-cmt-compose-right">
                {replyTo && (
                  <div className="vrp-reply-tag">
                    <CornerDownRight size={10} />
                    Répondre à <strong>{replyTo.author}</strong>
                    <button className="vrp-reply-tag-close" onClick={() => setReplyTo(null)}>✕</button>
                  </div>
                )}
                <form className="vrp-cmt-form" onSubmit={handleSubmitComment}>
                  <input
                    ref={commentInputRef}
                    className="vrp-cmt-input"
                    type="text"
                    placeholder={replyTo ? `Répondre à ${replyTo.author}…` : 'Ajouter un commentaire public…'}
                    value={commentText}
                    onChange={e => setCommentText(e.target.value)}
                    maxLength={500}
                  />
                  <div className="vrp-cmt-form-actions">
                    <span className="vrp-cmt-charcount">{commentText.length}/500</span>
                    <button type="button" className="vrp-cmt-cancel" onClick={() => { setCommentText(''); setReplyTo(null) }}>
                      Annuler
                    </button>
                    <button
                      type="submit"
                      className={`vrp-cmt-submit${commentText.trim() ? ' vrp-cmt-submit--active' : ''}`}
                      disabled={!commentText.trim()}
                    >
                      <Send size={12} />
                      Commenter
                    </button>
                  </div>
                </form>
              </div>
            </div>

            <div className="vrp-points-hint">
              <Trophy size={12} strokeWidth={2} />
              <span>Gagnez des points en commentant, en likant et en répondant aux autres membres</span>
            </div>

            <div className="vrp-cmt-list">
              {isLoadingComments ? (
                <div className="vrp-cmt-loader">
                  <Loader2 size={18} className="vrp-spin" />
                  <span>Chargement des commentaires…</span>
                </div>
              ) : topComments.length === 0 ? (
                <div className="vrp-cmt-empty">
                  <MessageSquare size={28} strokeWidth={1.2} />
                  <p>Aucun commentaire pour le moment.</p>
                  <span>Soyez le premier à partager votre avis !</span>
                </div>
              ) : (
                topComments.map(cmt => (
                  <CommentItem
                    key={cmt.id}
                    comment={cmt}
                    currentUserId={currentUserId}
                    onReply={handleReply}
                    onDelete={(id) => deleteComment(video.id, id)}
                    onLike={handleCommentLike}
                    likePending={likePending.has(cmt.id)}
                    replies={comments.filter(c => c.parent_comment_id === cmt.id)}
                  />
                ))
              )}
            </div>
          </section>

          <div className="vrp-divider" />

          {/* ── BLOC 5 · Récompense (footer) ─────────────────────────────── */}
          <section className="vrp-section vrp-section--reward vrp-section--reward-footer">
            <div className="vrp-reward-card">
              <div className="vrp-reward-left">
                <div className="vrp-reward-icon-wrap">
                  <Zap size={16} />
                </div>
                <div>
                  <p className="vrp-reward-label">Récompense</p>
                  <p className="vrp-reward-value">
                    {pointsPerSecond} pt{pointsPerSecond > 1 ? 's' : ''} / seconde
                  </p>
                  <p className="vrp-reward-sub">
                    Seuil minimum : {minWatchSeconds}s · Aucun plafond de points
                  </p>
                </div>
              </div>
              <div className="vrp-reward-badge">
                {rewardLabel}
              </div>
            </div>
          </section>

          <div style={{ height: 32 }} />
        </div>

        {/* ── Toast interne ────────────────────────────────────────────────── */}
        {toastVisible && (
          <div className="vrp-toast">
            <Trophy size={13} />
            <span>{toastMsg}</span>
          </div>
        )}

        <style>{CSS}</style>
      </div>
    </RestrictedGuard>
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
  likePending = false,
  currentUserId = null,
  replies = [],
}) {
  const [showReplies, setShowReplies] = useState(false)
  const isOwn = !!currentUserId && comment.user_id === currentUserId
  const authorName = isOwn ? 'Vous' : (comment.user?.nom_complet || 'Utilisateur')
  const isLiked = comment.user_liked === true
  const likeCount = comment.like_count || 0

  return (
    <div className="vrp-cmt-item">
      <div className="vrp-cmt-ava">{initials(authorName)}</div>
      <div className="vrp-cmt-body">
        <div className="vrp-cmt-byline">
          <span className="vrp-cmt-author">
            {authorName}
            {isOwn && <span className="vrp-cmt-you-badge">· vous</span>}
          </span>
          <span className="vrp-cmt-time">{timeAgo(comment.created_at)}</span>
        </div>
        <p className="vrp-cmt-text">{comment.contenu ?? comment.content}</p>

        <div className="vrp-cmt-toolbar">
          <button
            className={`vrp-cmt-tool-btn vrp-cmt-tool-btn--like${isLiked ? ' vrp-cmt-tool-btn--liked' : ''}`}
            onClick={() => onLike?.(comment.id)}
            disabled={likePending}
            aria-label={isLiked ? "Retirer le like" : "J'aime"}
            aria-pressed={isLiked}
          >
            <ThumbsUp
              size={11}
              strokeWidth={isLiked ? 2.4 : 1.8}
              fill={isLiked ? 'currentColor' : 'none'}
            />
            {likeCount > 0 && <span className="vrp-cmt-like-count">{likeCount}</span>}
          </button>
          <button className="vrp-cmt-tool-btn" onClick={() => onReply(comment)}>
            Répondre
          </button>
          {isOwn && (
            <button className="vrp-cmt-tool-btn vrp-cmt-tool-btn--del" onClick={() => onDelete(comment.id)}>
              <Trash2 size={11} />
            </button>
          )}
        </div>

        {replies.length > 0 && (
          <button className="vrp-replies-toggle" onClick={() => setShowReplies(s => !s)}>
            {showReplies ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
            {replies.length} réponse{replies.length > 1 ? 's' : ''}
          </button>
        )}

        {showReplies && (
          <div className="vrp-replies">
            {replies.map(rep => {
              const repIsOwn = !!currentUserId && rep.user_id === currentUserId
              const repAuthorName = repIsOwn ? 'Vous' : (rep.user?.nom_complet || 'Utilisateur')
              const repLiked = rep.user_liked === true
              const repLikeCount = rep.like_count || 0
              return (
                <div key={rep.id} className="vrp-reply-item">
                  <div className="vrp-cmt-ava vrp-cmt-ava--sm">{initials(repAuthorName)}</div>
                  <div className="vrp-cmt-body">
                    <div className="vrp-cmt-byline">
                      <span className="vrp-cmt-author">
                        {repAuthorName}
                        {repIsOwn && <span className="vrp-cmt-you-badge">· vous</span>}
                      </span>
                      <span className="vrp-cmt-time">{timeAgo(rep.created_at)}</span>
                    </div>
                    <p className="vrp-cmt-text">{rep.contenu ?? rep.content}</p>
                    <div className="vrp-cmt-toolbar">
                      <button
                        className={`vrp-cmt-tool-btn vrp-cmt-tool-btn--like${repLiked ? ' vrp-cmt-tool-btn--liked' : ''}`}
                        onClick={() => onLike?.(rep.id)}
                        disabled={likePending}
                        aria-label={repLiked ? "Retirer le like" : "J'aime"}
                        aria-pressed={repLiked}
                      >
                        <ThumbsUp
                          size={11}
                          strokeWidth={repLiked ? 2.4 : 1.8}
                          fill={repLiked ? 'currentColor' : 'none'}
                        />
                        {repLikeCount > 0 && <span className="vrp-cmt-like-count">{repLikeCount}</span>}
                      </button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// CSS (inchangé)
// ─────────────────────────────────────────────────────────────────────────────
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap');

  .vrp-root *, .vrp-root *::before, .vrp-root *::after {
    box-sizing: border-box; margin: 0; padding: 0;
  }
  .vrp-root {
    --c-bg:       #0f0f0f;
    --c-surface:  #1a1a1a;
    --c-surface2: #222222;
    --c-border:   rgba(255,255,255,0.08);
    --c-border2:  rgba(255,255,255,0.12);
    --c-text:     #f1f1f1;
    --c-text-2:   rgba(255,255,255,0.55);
    --c-text-3:   rgba(255,255,255,0.28);
    --c-accent:   #ff6b35;
    --c-accent-2: #ff9a6c;
    --c-blue:     #3ea6ff;
    --c-green:    #2ba640;
    --c-red:      #f43f5e;
    --r-sm:       8px;
    --r-md:       12px;
    --r-lg:       16px;
    --font:       'Outfit', 'Helvetica Neue', sans-serif;
    --font-mono:  'JetBrains Mono', monospace;

    position: fixed; inset: 0;
    background: var(--c-bg);
    display: flex; flex-direction: column;
    z-index: 1000; color: var(--c-text);
    font-family: var(--font);
    overflow: hidden;
  }

  /* ── HEADER ────────────────────────────────────────────────────────────── */
  .vrp-header {
    display: flex; align-items: center; gap: 10px;
    padding: 0 16px 0 12px;
    height: 52px; flex-shrink: 0;
    background: var(--c-bg);
    border-bottom: 1px solid var(--c-border);
  }
  .vrp-back {
    width: 36px; height: 36px; border-radius: 50%;
    display: flex; align-items: center; justify-content: center;
    background: transparent; border: none;
    color: var(--c-text); cursor: pointer;
    transition: background 0.15s;
    margin-left: -4px;
  }
  .vrp-back:hover { background: var(--c-surface2); }
  .vrp-header-title { flex: 1; min-width: 0; }
  .vrp-header-label {
    font-size: 14px; font-weight: 600; color: var(--c-text);
    white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
  }
  .vrp-pts-chip {
    display: flex; align-items: center; gap: 5px;
    padding: 5px 12px; border-radius: 20px;
    background: var(--c-surface2);
    border: 1px solid var(--c-border);
    font-size: 12px; font-weight: 700; color: var(--c-text-3);
    font-family: var(--font-mono);
    transition: all 0.3s;
  }
  .vrp-pts-chip--active {
    background: rgba(255,107,53,0.12);
    border-color: rgba(255,107,53,0.35);
    color: var(--c-accent);
    animation: chip-pop 0.5s cubic-bezier(0.34,1.56,0.64,1);
  }
  .vrp-pts-chip-unit { font-size: 9px; font-weight: 500; opacity: 0.6; }
  @keyframes chip-pop {
    0% { transform: scale(1); } 50% { transform: scale(1.14); } 100% { transform: scale(1); }
  }

  /* ── VIDEO ─────────────────────────────────────────────────────────────── */
  .vrp-video-zone {
    flex-shrink: 0; width: 100%;
    aspect-ratio: 16/9; max-height: 340px;
    background: #000; overflow: hidden;
  }
  .vrp-video-zone > * { width: 100% !important; height: 100% !important; }

  .vrp-video-zone video,
  .vrp-video-zone .custom-video-player,
  .vrp-video-zone .video-js,
  .vrp-video-zone .vjs-control-bar,
  .vrp-video-zone [class*="controls"] {
    width: 100% !important;
    display: flex !important;
  }

  /* ── Bandeau Détails ──────────────────────────────────────────────────── */
  .vrp-details-banner {
    position: sticky;
    top: 0;
    width: 100%;
    background: rgba(26, 26, 26, 0.95);
    backdrop-filter: blur(12px);
    border-bottom: 1px solid var(--c-border);
    padding: 10px 16px;
    font-size: 13px;
    font-weight: 600;
    color: var(--c-text-2);
    letter-spacing: 0.3px;
    transform: translateY(-100%);
    opacity: 0;
    transition: transform 0.35s cubic-bezier(0.2, 0.9, 0.4, 1.1), opacity 0.3s ease;
    z-index: 100;
    pointer-events: none;
  }
  .vrp-details-banner--visible {
    transform: translateY(0);
    opacity: 1;
    pointer-events: auto;
  }

  /* ── BODY ──────────────────────────────────────────────────────────────── */
  .vrp-body {
    flex: 1; overflow-y: auto;
    scrollbar-width: thin;
    scrollbar-color: rgba(255,255,255,0.06) transparent;
  }
  .vrp-body::-webkit-scrollbar { width: 3px; }
  .vrp-body::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.07); border-radius: 4px; }

  .vrp-section { padding: 16px 16px; }
  .vrp-divider { height: 1px; background: var(--c-border); margin: 0; }

  /* ── TITRE ─────────────────────────────────────────────────────────────── */
  .vrp-title {
    font-size: 16px; font-weight: 700; line-height: 1.35;
    color: var(--c-text); letter-spacing: -0.01em; margin-bottom: 12px;
  }

  .vrp-progress-inline { margin-bottom: 12px; }
  .vrp-progress-track {
    width: 100%; height: 2px;
    background: var(--c-surface2);
    border-radius: 2px; overflow: hidden;
    margin-bottom: 5px;
  }
  .vrp-progress-fill {
    height: 100%;
    background: linear-gradient(90deg, var(--c-accent), var(--c-accent-2));
    border-radius: 2px;
    transition: width 0.85s cubic-bezier(0.22,1,0.36,1);
  }
  .vrp-progress-fill--done { background: linear-gradient(90deg, var(--c-green), #4ade80); }
  .vrp-progress-meta {
    display: flex; align-items: center; justify-content: space-between;
  }
  .vrp-progress-txt {
    display: flex; align-items: center; gap: 4px;
    font-size: 10px; color: var(--c-text-3); font-family: var(--font-mono);
  }
  .vrp-progress-pending { font-size: 10px; color: var(--c-text-3); font-style: italic; }

  .vrp-desc-box {
    font-size: 13px; line-height: 1.65;
    color: var(--c-text-2);
    background: var(--c-surface);
    border-radius: var(--r-md);
    padding: 12px 14px;
    border: 1px solid var(--c-border);
  }
  .vrp-desc-text {
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
    transition: all 0.2s;
  }
  .vrp-desc-box--open .vrp-desc-text {
    -webkit-line-clamp: unset;
    overflow: visible;
  }
  .vrp-desc-toggle {
    display: inline-flex; align-items: center; gap: 4px;
    margin-top: 7px;
    font-size: 12px; font-weight: 600; color: var(--c-text);
    background: none; border: none; cursor: pointer;
    padding: 0; opacity: 0.65; transition: opacity 0.15s;
  }
  .vrp-desc-toggle:hover { opacity: 1; }

  /* ── ACTIONS ROW ───────────────────────────────────────────────────────── */
  .vrp-section--actions { padding: 12px 16px; }
  .vrp-actions-row {
    display: flex; align-items: center; gap: 8px; flex-wrap: wrap;
  }

  .vrp-ld-pill {
    display: flex; align-items: stretch;
    background: var(--c-surface);
    border: 1px solid var(--c-border);
    border-radius: 20px; overflow: hidden; flex-shrink: 0;
  }
  .vrp-ld-btn {
    display: flex; align-items: center; gap: 6px;
    padding: 8px 14px;
    background: transparent; border: none;
    color: var(--c-text-2); cursor: pointer;
    font-size: 13px; font-weight: 600; font-family: var(--font);
    transition: background 0.15s, color 0.15s;
  }
  .vrp-ld-btn:hover { background: var(--c-surface2); color: var(--c-text); }
  .vrp-ld-btn--like.vrp-ld-btn--active {
    color: var(--c-blue);
    background: rgba(62,166,255,0.08);
  }
  .vrp-ld-btn--like.vrp-ld-btn--active:hover { background: rgba(62,166,255,0.13); }
  .vrp-ld-count { font-family: var(--font-mono); font-size: 12px; }
  .vrp-ld-sep { width: 1px; background: var(--c-border); align-self: stretch; }

  .vrp-action-chip {
    display: flex; align-items: center; gap: 7px;
    padding: 8px 14px; border-radius: 20px;
    background: var(--c-surface);
    border: 1px solid var(--c-border);
    color: var(--c-text-2);
    font-size: 13px; font-weight: 600; font-family: var(--font);
    cursor: pointer; transition: all 0.15s; flex-shrink: 0;
  }
  .vrp-action-chip:hover { background: var(--c-surface2); color: var(--c-text); }
  .vrp-action-chip--active {
    background: rgba(255,107,53,0.1);
    border-color: rgba(255,107,53,0.3);
    color: var(--c-accent);
  }

  /* ── SHARE PANEL ───────────────────────────────────────────────────────── */
  .vrp-section--share { padding: 0 16px 14px; }
  .vrp-share-panel {
    background: var(--c-surface);
    border: 1px solid var(--c-border);
    border-radius: var(--r-lg);
    padding: 16px;
    animation: slide-down 0.22s cubic-bezier(0.22,1,0.36,1) both;
  }
  @keyframes slide-down {
    from { opacity: 0; transform: translateY(-6px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  .vrp-share-heading {
    display: flex; align-items: center; gap: 6px;
    font-size: 12px; font-weight: 600;
    color: var(--c-text-3); text-transform: uppercase; letter-spacing: 0.08em;
    margin-bottom: 14px;
  }
  .vrp-share-networks {
    display: flex; gap: 10px; margin-bottom: 14px;
  }
  .vrp-share-net {
    display: flex; flex-direction: column; align-items: center; gap: 7px;
    padding: 12px 0; flex: 1;
    border-radius: var(--r-md);
    border: 1px solid var(--c-border);
    background: var(--c-surface2);
    color: var(--c-text-2);
    font-size: 11px; font-weight: 600;
    cursor: pointer; transition: all 0.17s;
  }
  .vrp-share-net:hover { transform: translateY(-2px); }
  .vrp-share-net-ico {
    width: 36px; height: 36px; border-radius: 50%;
    display: flex; align-items: center; justify-content: center;
    background: var(--c-bg);
    border: 1px solid var(--c-border);
  }
  .vrp-share-net--wa:hover { border-color: rgba(37,211,102,0.4); color: #25D366; }
  .vrp-share-net--wa:hover .vrp-share-net-ico { background: rgba(37,211,102,0.08); border-color: rgba(37,211,102,0.3); color: #25D366; }
  .vrp-share-net--fb:hover { border-color: rgba(24,119,242,0.4); color: #1877F2; }
  .vrp-share-net--fb:hover .vrp-share-net-ico { background: rgba(24,119,242,0.08); border-color: rgba(24,119,242,0.3); color: #1877F2; }
  .vrp-share-net--tg:hover { border-color: rgba(0,136,204,0.4); color: #0088CC; }
  .vrp-share-net--tg:hover .vrp-share-net-ico { background: rgba(0,136,204,0.08); border-color: rgba(0,136,204,0.3); color: #0088CC; }

  .vrp-share-link-row {
    display: flex; align-items: center;
    background: var(--c-bg);
    border: 1px solid var(--c-border);
    border-radius: var(--r-sm);
    overflow: hidden;
  }
  .vrp-share-link-url {
    flex: 1; padding: 8px 12px;
    font-size: 11px; font-family: var(--font-mono);
    color: var(--c-text-3);
    white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
  }
  .vrp-share-copy {
    flex-shrink: 0; padding: 8px 14px;
    background: var(--c-surface2); border: none; border-left: 1px solid var(--c-border);
    font-size: 12px; font-weight: 700; color: var(--c-text-2);
    font-family: var(--font); cursor: pointer;
    display: flex; align-items: center; gap: 5px;
    transition: all 0.15s;
  }
  .vrp-share-copy:hover { color: var(--c-text); }
  .vrp-share-copy--ok { color: #4ade80 !important; }

  /* ── COMMENTAIRES ──────────────────────────────────────────────────────── */
  .vrp-section--comments { padding: 16px 16px 0; }

  .vrp-cmt-header { margin-bottom: 18px; }
  .vrp-cmt-heading {
    font-size: 16px; font-weight: 700; color: var(--c-text);
    display: flex; align-items: center; gap: 10px;
  }
  .vrp-cmt-count-badge {
    font-size: 12px; font-family: var(--font-mono);
    color: var(--c-text-3); font-weight: 500;
  }

  .vrp-cmt-compose {
    display: flex; gap: 12px;
    margin-bottom: 24px;
  }
  .vrp-cmt-compose-avatar {
    width: 32px; height: 32px; border-radius: 50%; flex-shrink: 0;
    background: var(--c-surface2);
    border: 1px solid var(--c-border);
    display: flex; align-items: center; justify-content: center;
    font-size: 11px; font-weight: 700; color: var(--c-text-3);
    margin-top: 2px;
  }
  .vrp-cmt-compose-right { flex: 1; min-width: 0; }
  .vrp-reply-tag {
    display: inline-flex; align-items: center; gap: 5px;
    margin-bottom: 7px; padding: 4px 10px;
    background: rgba(255,107,53,0.07);
    border: 1px solid rgba(255,107,53,0.18);
    border-radius: var(--r-sm);
    font-size: 11px; color: var(--c-text-2);
  }
  .vrp-reply-tag strong { color: var(--c-accent); }
  .vrp-reply-tag-close {
    background: none; border: none; cursor: pointer;
    color: var(--c-text-3); font-size: 11px; margin-left: 4px; padding: 0;
  }
  .vrp-cmt-form { display: flex; flex-direction: column; gap: 8px; }
  .vrp-cmt-input {
    width: 100%;
    background: transparent;
    border: none; border-bottom: 1.5px solid var(--c-border);
    padding: 6px 0;
    font-size: 14px; font-family: var(--font);
    color: var(--c-text); outline: none;
    transition: border-color 0.18s;
  }
  .vrp-cmt-input::placeholder { color: var(--c-text-3); }
  .vrp-cmt-input:focus { border-bottom-color: var(--c-text-2); }
  .vrp-cmt-form-actions {
    display: flex; align-items: center; gap: 8px;
  }
  .vrp-cmt-charcount {
    font-size: 11px; font-family: var(--font-mono);
    color: var(--c-text-3); margin-right: auto;
  }
  .vrp-cmt-cancel {
    padding: 7px 14px; border-radius: 20px;
    background: transparent; border: none;
    font-size: 13px; font-weight: 600; color: var(--c-text-3);
    font-family: var(--font); cursor: pointer;
    transition: color 0.15s;
  }
  .vrp-cmt-cancel:hover { color: var(--c-text); }
  .vrp-cmt-submit {
    display: flex; align-items: center; gap: 6px;
    padding: 7px 16px; border-radius: 20px;
    background: var(--c-surface2);
    border: 1px solid var(--c-border);
    font-size: 13px; font-weight: 700; color: var(--c-text-3);
    font-family: var(--font); cursor: not-allowed;
    transition: all 0.18s;
  }
  .vrp-cmt-submit--active {
    background: var(--c-blue);
    border-color: transparent;
    color: #fff; cursor: pointer;
  }
  .vrp-cmt-submit--active:hover { opacity: 0.88; }

  .vrp-cmt-list { display: flex; flex-direction: column; }
  .vrp-cmt-loader {
    display: flex; align-items: center; gap: 10px;
    padding: 28px 0;
    font-size: 13px; color: var(--c-text-3);
  }
  .vrp-cmt-empty {
    display: flex; flex-direction: column; align-items: center; gap: 8px;
    padding: 36px 0;
    color: var(--c-text-3);
    text-align: center;
  }
  .vrp-cmt-empty p { font-size: 14px; font-weight: 600; color: var(--c-text-2); }
  .vrp-cmt-empty span { font-size: 12px; }

  .vrp-cmt-item {
    display: flex; gap: 12px;
    padding: 14px 0;
    border-bottom: 1px solid rgba(255,255,255,0.04);
  }
  .vrp-cmt-item:last-child { border-bottom: none; }
  .vrp-cmt-ava {
    width: 32px; height: 32px; border-radius: 50%; flex-shrink: 0;
    background: linear-gradient(135deg, rgba(255,107,53,0.2), rgba(255,107,53,0.07));
    border: 1px solid rgba(255,107,53,0.18);
    display: flex; align-items: center; justify-content: center;
    font-size: 11px; font-weight: 800; color: var(--c-accent);
    font-family: var(--font-mono);
  }
  .vrp-cmt-ava--sm { width: 26px; height: 26px; font-size: 9px; }
  .vrp-cmt-body { flex: 1; min-width: 0; }
  .vrp-cmt-byline {
    display: flex; align-items: baseline; gap: 8px;
    margin-bottom: 5px;
  }
  .vrp-cmt-author { font-size: 13px; font-weight: 700; color: var(--c-text); }
  .vrp-cmt-time { font-size: 11px; color: var(--c-text-3); font-family: var(--font-mono); }
  .vrp-cmt-text {
    font-size: 13px; line-height: 1.6;
    color: var(--c-text-2); word-break: break-word;
    margin-bottom: 8px;
  }
  .vrp-cmt-toolbar {
    display: flex; align-items: center; gap: 4px;
  }
  .vrp-cmt-tool-btn {
    display: flex; align-items: center; gap: 4px;
    padding: 4px 10px; border-radius: 20px;
    background: none; border: none;
    font-size: 12px; font-weight: 600; color: var(--c-text-3);
    font-family: var(--font); cursor: pointer;
    transition: background 0.13s, color 0.13s;
  }
  .vrp-cmt-tool-btn:hover { background: var(--c-surface2); color: var(--c-text); }
  .vrp-cmt-tool-btn--like:hover { color: var(--c-blue); }
  .vrp-cmt-tool-btn--del:hover { color: var(--c-red); }

  .vrp-cmt-you-badge {
    font-size: 10px;
    font-weight: 500;
    color: rgba(255,107,53,0.7);
    margin-left: 6px;
    font-family: var(--font-mono);
  }

  .vrp-cmt-tool-btn--liked {
    color: #3EA6FF !important;
  }
  .vrp-cmt-tool-btn--liked:hover {
    background: rgba(62,166,255,0.08) !important;
  }
  .vrp-cmt-like-count {
    font-family: var(--font-mono);
    font-size: 10px;
    font-weight: 600;
    margin-left: 3px;
    letter-spacing: 0.02em;
  }

  .vrp-points-hint {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 10px 14px;
    margin-bottom: 16px;
    background: rgba(255,107,53,0.06);
    border: 1px solid rgba(255,107,53,0.18);
    border-radius: 10px;
    font-size: 12px;
    line-height: 1.5;
    color: rgba(255,107,53,0.85);
  }
  .vrp-points-hint svg {
    flex-shrink: 0;
    color: #FF6B35;
  }

  .vrp-replies-toggle {
    display: inline-flex; align-items: center; gap: 5px;
    margin-top: 8px; padding: 5px 10px;
    background: none; border: none;
    font-size: 12px; font-weight: 700; color: var(--c-blue);
    font-family: var(--font); cursor: pointer;
    border-radius: 20px; transition: background 0.13s;
  }
  .vrp-replies-toggle:hover { background: rgba(62,166,255,0.07); }
  .vrp-replies {
    display: flex; flex-direction: column; gap: 0;
    margin-top: 10px; margin-left: 4px;
    padding-left: 16px;
    border-left: 2px solid var(--c-border);
  }
  .vrp-reply-item {
    display: flex; gap: 10px;
    padding: 10px 0;
    border-bottom: 1px solid rgba(255,255,255,0.03);
  }
  .vrp-reply-item:last-child { border-bottom: none; }

  /* ── REWARD CARD ───────────────────────────────────────────────────────── */
  .vrp-section--reward-footer {
    padding: 16px 16px 24px;
  }
  .vrp-reward-card {
    display: flex; align-items: center; justify-content: space-between; gap: 14px;
    padding: 14px 16px;
    background: var(--c-surface);
    border: 1px solid var(--c-border);
    border-radius: var(--r-lg);
  }
  .vrp-reward-left { display: flex; align-items: center; gap: 12px; }
  .vrp-reward-icon-wrap {
    width: 38px; height: 38px; border-radius: var(--r-sm);
    background: rgba(255,107,53,0.1);
    border: 1px solid rgba(255,107,53,0.2);
    display: flex; align-items: center; justify-content: center;
    color: var(--c-accent); flex-shrink: 0;
  }
  .vrp-reward-label {
    font-size: 10px; font-weight: 600; letter-spacing: 0.1em; text-transform: uppercase;
    color: var(--c-text-3); margin-bottom: 3px;
  }
  .vrp-reward-value { font-size: 13px; font-weight: 700; color: var(--c-text); }
  .vrp-reward-sub {
    font-size: 10px; color: var(--c-text-3); font-family: var(--font-mono); margin-top: 2px;
  }
  .vrp-reward-badge {
    flex-shrink: 0;
    padding: 6px 14px; border-radius: 20px;
    background: rgba(255,107,53,0.08);
    border: 1px solid rgba(255,107,53,0.2);
    font-size: 12px; font-weight: 800; color: var(--c-accent);
    font-family: var(--font-mono);
    transition: all 0.3s;
  }

  /* ── TOAST interne ─────────────────────────────────────────────────────── */
  .vrp-toast {
    position: fixed; bottom: 24px; left: 50%;
    transform: translateX(-50%);
    display: flex; align-items: center; gap: 8px;
    padding: 10px 20px; border-radius: 20px;
    background: rgba(15,15,15,0.96);
    backdrop-filter: blur(24px); -webkit-backdrop-filter: blur(24px);
    border: 1px solid rgba(255,107,53,0.3);
    color: var(--c-accent); font-size: 13px; font-weight: 700;
    box-shadow: 0 10px 40px rgba(0,0,0,0.7);
    z-index: 9999; white-space: nowrap;
    animation: toast-up 0.28s cubic-bezier(0.22,1,0.36,1) both;
  }
  @keyframes toast-up {
    from { opacity: 0; transform: translateX(-50%) translateY(10px); }
    to   { opacity: 1; transform: translateX(-50%) translateY(0); }
  }

  /* ── LOADING OVERLAY ───────────────────────────────────────────────────── */
  .vrp-overlay {
    position: absolute; inset: 0;
    background: rgba(0,0,0,0.7); backdrop-filter: blur(6px);
    display: flex; align-items: center; justify-content: center;
    z-index: 8888;
  }
  .vrp-overlay-card {
    display: flex; flex-direction: column; align-items: center; gap: 12px;
    padding: 28px 36px;
    background: var(--c-surface);
    border: 1px solid var(--c-border);
    border-radius: var(--r-lg);
    font-size: 13px; font-weight: 600; color: var(--c-text-2);
    box-shadow: 0 20px 60px rgba(0,0,0,0.6);
  }
  .vrp-spin { color: var(--c-accent); animation: spin 0.85s linear infinite; }
  @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
`

export { VideoRewardsPlayer }