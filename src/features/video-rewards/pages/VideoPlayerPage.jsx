import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuthContext } from '../../../shared/contexts/AuthContext'
import { videoRewardsService } from '../services/videoRewardsService'
import VideoRewardsPlayer from '../components/VideoRewardsPlayer'

// ── Skeleton component for loading state ─────────────────────────────────────
function VideoPlayerSkeleton() {
  return (
    <div className="vps-root">
      {/* Header skeleton */}
      <div className="vps-header">
        <div className="vps-back" />
        <div className="vps-title" />
        <div className="vps-badge" />
      </div>

      {/* Video player skeleton */}
      <div className="vps-video-zone">
        <div className="vps-video-placeholder" />
      </div>

      {/* Body skeleton */}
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
          background: var(--c-bg, #0f0f0f);
          display: flex;
          flex-direction: column;
          z-index: 1000;
          font-family: 'Outfit', sans-serif;
        }
        .vps-header {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 0 16px 0 12px;
          height: 52px;
          background: var(--c-bg, #0f0f0f);
          border-bottom: 1px solid rgba(255,255,255,0.08);
        }
        .vps-back {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          background: rgba(255,255,255,0.05);
          animation: pulse 1.5s ease infinite;
        }
        .vps-title {
          flex: 1;
          height: 20px;
          width: 40%;
          background: rgba(255,255,255,0.05);
          border-radius: 6px;
          animation: pulse 1.5s ease infinite;
        }
        .vps-badge {
          width: 60px;
          height: 30px;
          background: rgba(255,255,255,0.05);
          border-radius: 20px;
          animation: pulse 1.5s ease infinite;
        }
        .vps-video-zone {
          flex-shrink: 0;
          width: 100%;
          aspect-ratio: 16/9;
          max-height: 340px;
          background: #1a1a1a;
        }
        .vps-video-placeholder {
          width: 100%;
          height: 100%;
          background: linear-gradient(90deg, #1a1a1a 25%, #222 50%, #1a1a1a 75%);
          background-size: 200% 100%;
          animation: shimmer 1.5s infinite;
        }
        .vps-body {
          flex: 1;
          overflow-y: auto;
          padding: 16px 16px 32px;
        }
        .vps-meta {
          margin-bottom: 16px;
        }
        .vps-title-line {
          height: 20px;
          width: 70%;
          background: rgba(255,255,255,0.05);
          border-radius: 6px;
          margin-bottom: 12px;
          animation: pulse 1.5s ease infinite;
        }
        .vps-progress-bar {
          margin: 12px 0;
        }
        .vps-progress-track {
          height: 2px;
          background: rgba(255,255,255,0.05);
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
          background: rgba(255,255,255,0.2);
          border-radius: 2px;
          animation: shimmer-progress 1.5s infinite;
        }
        .vps-desc-line {
          height: 12px;
          width: 100%;
          background: rgba(255,255,255,0.05);
          border-radius: 4px;
          margin-top: 8px;
          animation: pulse 1.5s ease infinite;
        }
        .vps-actions {
          display: flex;
          gap: 8px;
          margin: 16px 0;
        }
        .vps-like-pill {
          width: 100px;
          height: 36px;
          background: rgba(255,255,255,0.05);
          border-radius: 20px;
          animation: pulse 1.5s ease infinite;
        }
        .vps-share-chip {
          width: 90px;
          height: 36px;
          background: rgba(255,255,255,0.05);
          border-radius: 20px;
          animation: pulse 1.5s ease infinite;
        }
        .vps-comments {
          margin: 20px 0;
        }
        .vps-cmt-header {
          height: 20px;
          width: 120px;
          background: rgba(255,255,255,0.05);
          border-radius: 6px;
          margin-bottom: 16px;
          animation: pulse 1.5s ease infinite;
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
          background: rgba(255,255,255,0.05);
          animation: pulse 1.5s ease infinite;
        }
        .vps-cmt-compose::after {
          content: '';
          flex: 1;
          height: 32px;
          background: rgba(255,255,255,0.05);
          border-radius: 12px;
          animation: pulse 1.5s ease infinite;
        }
        .vps-cmt-item {
          height: 70px;
          background: rgba(255,255,255,0.03);
          border-radius: 12px;
          margin-bottom: 12px;
          animation: pulse 1.5s ease infinite;
        }
        .vps-reward-card {
          height: 80px;
          background: rgba(255,255,255,0.03);
          border-radius: 16px;
          margin-top: 20px;
          animation: pulse 1.5s ease infinite;
        }
        @keyframes pulse {
          0%, 100% { opacity: 0.3; }
          50% { opacity: 0.8; }
        }
        @keyframes shimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
        @keyframes shimmer-progress {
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

  // Cleanup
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