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
    loadUserStats,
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
        setTimeout(() => setLastPointsAwarded(0), 3000)
      }
    }
  }

  if (showPlayer && currentVideo) {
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
    <>
      <style>{CSS}</style>

      <div className="vr-page">
        {/* ══ HEADER ══ */}
        <header className="vr-page-header">
          <div className="vr-page-titles">
            <p className="vr-page-eyebrow">
              <span className="vr-page-eyebrow-dot" />
              Video Rewards
            </p>
            <h1 className="vr-page-title">Gagnez des points</h1>
            <p className="vr-page-subtitle">
              Regardez des vidéos et accumulez des récompenses.
            </p>
          </div>

          <PointsBadge
            points={userStats?.totalPoints}
            videosWatched={userStats?.videosWatched}
          />
        </header>

        <div className="vr-page-divider" />

        {/* ══ LISTE ══ */}
        <VideoRewardsList
          videos={videos}
          watchProgress={watchProgress}
          pointsConfig={pointsConfig}
          loading={loading}
          error={error}
          onSelectVideo={handleSelectVideo}
        />
      </div>
    </>
  )
}

// ─── CSS ──────────────────────────────────────────────────────────────────────
const CSS = `
  .vr-page {
    max-width: 1248px;
    margin: 0 auto;
    padding: var(--space-8, 32px) clamp(20px, 5vw, 48px) var(--space-12, 48px);
  }

  /* ── Header ─────────────────────────────────────────────────────────── */
  .vr-page-header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: var(--space-6, 24px);
    margin-bottom: var(--space-6, 24px);
    flex-wrap: wrap;
  }

  .vr-page-titles {
    display: flex;
    flex-direction: column;
    gap: 6px;
    min-width: 0;
    flex: 1;
  }

  .vr-page-eyebrow {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    font-family: var(--font-mono, 'Space Mono'), monospace;
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--text-tertiary, #94A3B8);
    margin: 0;
  }

  .vr-page-eyebrow-dot {
    width: 6px; height: 6px;
    background: var(--brand-orange, #EA580C);
    border-radius: 50%;
    box-shadow: 0 0 6px rgba(234, 88, 12, 0.4);
    flex-shrink: 0;
  }

  .vr-page-title {
    font-family: var(--font-sans, 'Bricolage Grotesque'), sans-serif;
    font-size: clamp(26px, 3vw, 34px);
    font-weight: 800;
    letter-spacing: -0.028em;
    line-height: 1.1;
    color: var(--text-strong, #0F172A);
    margin: 0;
  }

  .vr-page-subtitle {
    font-size: 14px;
    font-weight: 400;
    line-height: 1.5;
    color: var(--text-secondary, #475569);
    margin: 0;
    max-width: 520px;
  }

  .vr-page-divider {
    height: 1px;
    background: var(--border-subtle, #F1F5F9);
    margin-bottom: var(--space-6, 24px);
  }

  /* ── Responsive ─────────────────────────────────────────────────────── */
  @media (max-width: 640px) {
    .vr-page {
      padding: var(--space-6, 24px) clamp(16px, 5vw, 24px) var(--space-10, 40px);
    }
    .vr-page-header {
      flex-direction: column;
      align-items: stretch;
      gap: var(--space-4, 16px);
    }
    .vr-page-title { font-size: 24px; }
    .vr-page-subtitle { font-size: 13px; }
  }
`