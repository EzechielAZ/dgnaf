import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuthContext } from '../../../shared/contexts/AuthContext'
import { videoRewardsService } from '../services/videoRewardsService'
import VideoRewardsPlayer from '../components/VideoRewardsPlayer'

// ── Skeleton (light) ────────────────────────────────────────────────────────
function VideoPlayerSkeleton() {
  return (
    <div className="vps-root">
      <div className="vps-header">
        <div className="vps-back" />
        <div className="vps-title" />
        <div className="vps-badge" />
      </div>

      <div className="vps-video-zone">
        <div className="vps-video-placeholder" />
      </div>

      <div className="vps-body">
        <div className="vps-meta">
          <div className="vps-title-line" />
          <div className="vps-progress-bar">
            <div className="vps-progress-track" />
          </div>
          <div className="vps-desc-line" />
        </div>
        <div className="vps-actions">
          <div className="vps-like-pill" />
          <div className="vps-share-chip" />
        </div>
        <div className="vps-comments">
          <div className="vps-cmt-header" />
          <div className="vps-cmt-compose" />
          <div className="vps-cmt-list">
            {[...Array(2)].map((_, i) => (
              <div key={i} className="vps-cmt-item" />
            ))}
          </div>
        </div>
        <div className="vps-reward-card" />
      </div>

      <style>{`
        .vps-root {
          position: fixed;
          inset: 0;
          background: var(--surface-1, #F8FAFC);
          display: flex;
          flex-direction: column;
          z-index: 1000;
          font-family: var(--font-sans, 'Bricolage Grotesque'), sans-serif;
        }
        .vps-header {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 0 16px 0 12px;
          height: 52px;
          background: var(--surface-0, #FFFFFF);
          border-bottom: 1px solid var(--border-subtle, #F1F5F9);
        }
        .vps-back {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          background: var(--surface-2, #F1F5F9);
          animation: vps-pulse 1.5s ease infinite;
        }
        .vps-title {
          flex: 1;
          height: 20px;
          width: 40%;
          background: var(--surface-2, #F1F5F9);
          border-radius: 6px;
          animation: vps-pulse 1.5s ease infinite;
        }
        .vps-badge {
          width: 60px;
          height: 30px;
          background: var(--surface-2, #F1F5F9);
          border-radius: 20px;
          animation: vps-pulse 1.5s ease infinite;
        }
        .vps-video-zone {
          flex-shrink: 0;
          width: 100%;
          aspect-ratio: 16/9;
          max-height: 340px;
          background: #000;
        }
        .vps-video-placeholder {
          width: 100%;
          height: 100%;
          background: linear-gradient(90deg, #E2E8F0 25%, #F1F5F9 50%, #E2E8F0 75%);
          background-size: 200% 100%;
          animation: vps-shimmer 1.5s infinite;
        }
        .vps-body {
          flex: 1;
          overflow-y: auto;
          padding: 16px 16px 32px;
        }
        .vps-meta { margin-bottom: 16px; }
        .vps-title-line {
          height: 20px;
          width: 70%;
          background: var(--surface-2, #F1F5F9);
          border-radius: 6px;
          margin-bottom: 12px;
          animation: vps-pulse 1.5s ease infinite;
        }
        .vps-progress-bar { margin: 12px 0; }
        .vps-progress-track {
          height: 2px;
          background: var(--surface-2, #F1F5F9);
          border-radius: 2px;
          width: 100%;
          position: relative;
          overflow: hidden;
        }
        .vps-progress-track::after {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          width: 30%;
          height: 100%;
          background: var(--border-strong, #CBD5E1);
          border-radius: 2px;
          animation: vps-shimmer-progress 1.5s infinite;
        }
        .vps-desc-line {
          height: 12px;
          width: 100%;
          background: var(--surface-2, #F1F5F9);
          border-radius: 4px;
          margin-top: 8px;
          animation: vps-pulse 1.5s ease infinite;
        }
        .vps-actions {
          display: flex;
          gap: 8px;
          margin: 16px 0;
        }
        .vps-like-pill {
          width: 100px;
          height: 36px;
          background: var(--surface-2, #F1F5F9);
          border-radius: 20px;
          animation: vps-pulse 1.5s ease infinite;
        }
        .vps-share-chip {
          width: 90px;
          height: 36px;
          background: var(--surface-2, #F1F5F9);
          border-radius: 20px;
          animation: vps-pulse 1.5s ease infinite;
        }
        .vps-comments { margin: 20px 0; }
        .vps-cmt-header {
          height: 20px;
          width: 120px;
          background: var(--surface-2, #F1F5F9);
          border-radius: 6px;
          margin-bottom: 16px;
          animation: vps-pulse 1.5s ease infinite;
        }
        .vps-cmt-compose {
          display: flex;
          gap: 12px;
          margin-bottom: 24px;
        }
        .vps-cmt-compose::before {
          content: '';
          width: 32px;
          height: 32px;
          border-radius: 50%;
          background: var(--surface-2, #F1F5F9);
          animation: vps-pulse 1.5s ease infinite;
        }
        .vps-cmt-compose::after {
          content: '';
          flex: 1;
          height: 32px;
          background: var(--surface-2, #F1F5F9);
          border-radius: 12px;
          animation: vps-pulse 1.5s ease infinite;
        }
        .vps-cmt-item {
          height: 70px;
          background: var(--surface-0, #FFFFFF);
          border: 1px solid var(--border-subtle, #F1F5F9);
          border-radius: 12px;
          margin-bottom: 12px;
          animation: vps-pulse 1.5s ease infinite;
        }
        .vps-reward-card {
          height: 80px;
          background: var(--surface-0, #FFFFFF);
          border: 1px solid var(--border-subtle, #F1F5F9);
          border-radius: 16px;
          margin-top: 20px;
          animation: vps-pulse 1.5s ease infinite;
        }
        @keyframes vps-pulse {
          0%, 100% { opacity: 0.4; }
          50% { opacity: 1; }
        }
        @keyframes vps-shimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
        @keyframes vps-shimmer-progress {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(400%); }
        }
      `}</style>
    </div>
  )
}

export default function VideoPlayerPage() {
  const { videoId } = useParams()
  const navigate = useNavigate()
  const { user } = useAuthContext()
  const [video, setVideo] = useState(null)
  const [pointsConfig, setPointsConfig] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [lastPointsAwarded, setLastPointsAwarded] = useState(0)

  useEffect(() => {
    if (!videoId) return
    const load = async () => {
      try {
        const { data: videoData, error: videoError } = await videoRewardsService.getVideoById(videoId)
        if (videoError) throw new Error(videoError.message)
        setVideo(videoData)

        const config = await videoRewardsService.getPointsConfig(videoId)
        setPointsConfig(config || {})
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [videoId])

  useEffect(() => {
    if (!video) return

    const setMeta = (property, content) => {
      let el = document.querySelector(`meta[property="${property}"]`)
      if (!el) {
        el = document.createElement('meta')
        el.setAttribute('property', property)
        document.head.appendChild(el)
      }
      el.setAttribute('content', content)
    }

    setMeta('og:title', video.titre)
    setMeta('og:description', video.description || 'Regardez et gagnez des points !')
    setMeta('og:image', video.thumbnail_url || '')
    setMeta('og:url', window.location.href)
    setMeta('og:type', 'video.other')

    return () => {
      ['og:title', 'og:description', 'og:image', 'og:url', 'og:type'].forEach(prop => {
        document.querySelector(`meta[property="${prop}"]`)?.remove()
      })
    }
  }, [video])

  const handleComplete = async (watchedSeconds) => {
    if (!user || !video) return { success: false, points_awarded: 0, message: 'Non connecté' }
    const result = await videoRewardsService.recordWatch(user.id, video.id, watchedSeconds)
    if (result.success && result.points_awarded > 0) {
      setLastPointsAwarded(result.points_awarded)
      setTimeout(() => setLastPointsAwarded(0), 3000)
    }
    return result
  }

  const handleBack = () => {
    navigate('/videos')
  }

  if (loading) return <VideoPlayerSkeleton />
  if (error) return <div className="error-message">Erreur : {error}</div>
  if (!video) return null

  return (
    <VideoRewardsPlayer
      video={video}
      pointsConfig={pointsConfig}
      onComplete={handleComplete}
      onBack={handleBack}
      lastPointsAwarded={lastPointsAwarded}
    />
  )
}