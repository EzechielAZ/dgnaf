// features/video-rewards/pages/VideoRewardsPage.jsx
import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useAuthContext } from '../../../shared/contexts/AuthContext'
import { useVideoRewards } from '../hooks/useVideoRewards'
import VideoRewardsPlayer from '../components/VideoRewardsPlayer'
import VideoRewardsList from '../components/VideoRewardsList'
import PointsBadge from '../components/PointsBadge'

export default function VideoRewardsPage() {
  const { videoId } = useParams()
  const navigate = useNavigate()
  const { user } = useAuthContext()
  const { 
    videos, 
    currentVideo,
    watchProgress,
    pointsConfig,
    userStats,
    loading, 
    error,
    loadVideo,
    recordWatch,
    loadUserStats
  } = useVideoRewards()

  const [showPlayer, setShowPlayer] = useState(!!videoId)
  const [lastPointsAwarded, setLastPointsAwarded] = useState(0)

  useEffect(() => {
    if (videoId) {
      loadVideo(videoId)
      setShowPlayer(true)
    }
  }, [videoId, loadVideo])

  const handleSelectVideo = (video) => {
    navigate(`/video-rewards/${video.id}`)
  }

  const handleBackToList = () => {
    navigate('/video-rewards')
    setShowPlayer(false)
    loadUserStats()
    setLastPointsAwarded(0)
  }

  const handleComplete = async (watchedSeconds) => {
    if (currentVideo) {
      const result = await recordWatch(currentVideo.id, watchedSeconds)
      if (result.success && result.points_awarded > 0) {
        setLastPointsAwarded(result.points_awarded)
        // Optionnel : afficher une notification pendant quelques secondes
        setTimeout(() => setLastPointsAwarded(0), 3000)
      }
    }
  }

  if (showPlayer && currentVideo) {
    // Récupérer la config de points pour cette vidéo (utilisée dans le player)
    const config = pointsConfig[currentVideo.id] || {}
    return (
      <VideoRewardsPlayer
        video={currentVideo}
        pointsConfig={config}
        onComplete={handleComplete}
        onBack={handleBackToList}
        lastPointsAwarded={lastPointsAwarded}
      />
    )
  }

  return (
    <div className="vr-page">
      <div className="vr-header">
        <div>
          <p className="vr-eyebrow">
            <span className="vr-dot" />
            Video Rewards
          </p>
          <h1 className="vr-title">Gagnez des points</h1>
          <p className="vr-subtitle">Regardez des vidéos et accumulez des récompenses</p>
        </div>
        <PointsBadge points={userStats.totalPoints} videosWatched={userStats.videosWatched} />
      </div>

      <div className="vr-sep" />

      <VideoRewardsList
        videos={videos}
        watchProgress={watchProgress}
        pointsConfig={pointsConfig}
        loading={loading}
        error={error}
        onSelectVideo={handleSelectVideo}
      />

      <style>{`
        .vr-page {
          min-height: 100vh;
          background: #080610;
          padding: 80px 20px 40px;
        }
        .vr-header {
          max-width: 1200px;
          margin: 0 auto 28px;
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          flex-wrap: wrap;
          gap: 20px;
        }
        .vr-eyebrow {
          font-size: 11.5px;
          color: rgba(255,255,255,0.26);
          margin-bottom: 5px;
          display: flex;
          align-items: center;
          gap: 7px;
        }
        .vr-dot {
          width: 6px;
          height: 6px;
          background: #DE6936;
          border-radius: 50%;
          display: inline-block;
        }
        .vr-title {
          font-size: 28px;
          font-weight: 800;
          margin-bottom: 4px;
        }
        .vr-subtitle {
          font-size: 14px;
          color: rgba(255,255,255,0.4);
        }
        .vr-sep {
          max-width: 1200px;
          margin: 0 auto 24px;
          height: 1px;
          background: rgba(255,255,255,0.04);
        }
        @media (max-width: 640px) {
          .vr-page { padding: 60px 16px 32px; }
          .vr-title { font-size: 22px; }
        }
      `}</style>
    </div>
  )
}