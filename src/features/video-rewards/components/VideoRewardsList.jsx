// features/video-rewards/components/VideoRewardsList.jsx
import React from 'react'
import { Play, Trophy, Clock } from 'lucide-react'

// ─── SKELETON ─────────────────────────────────────────────────────────────────
const ListSkeleton = () => (
  <div className="vr-list-skeleton">
    {[1, 2, 3, 4].map(i => (
      <div key={i} className="vr-skeleton-card">
        <div className="vr-skeleton-thumb" />
        <div className="vr-skeleton-info">
          <div className="vr-skeleton-title" />
          <div className="vr-skeleton-desc" />
          <div className="vr-skeleton-meta" />
        </div>
      </div>
    ))}
    <style>{`
      .vr-list-skeleton {
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      .vr-skeleton-card {
        display: flex;
        gap: 16px;
        background: rgba(255,255,255,0.02);
        border: 1px solid rgba(255,255,255,0.06);
        border-radius: 14px;
        padding: 12px;
        animation: pulse 1.5s ease-in-out infinite;
      }
      .vr-skeleton-thumb {
        width: 160px;
        height: 90px;
        background: rgba(255,255,255,0.05);
        border-radius: 10px;
        flex-shrink: 0;
      }
      .vr-skeleton-info {
        flex: 1;
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .vr-skeleton-title {
        width: 60%;
        height: 16px;
        background: rgba(255,255,255,0.05);
        border-radius: 4px;
      }
      .vr-skeleton-desc {
        width: 85%;
        height: 12px;
        background: rgba(255,255,255,0.04);
        border-radius: 4px;
      }
      .vr-skeleton-meta {
        width: 40%;
        height: 10px;
        background: rgba(255,255,255,0.03);
        border-radius: 4px;
      }
      @keyframes pulse {
        0%, 100% { opacity: 1; }
        50% { opacity: 0.6; }
      }
      @media (max-width: 640px) {
        .vr-skeleton-card { flex-direction: column; }
        .vr-skeleton-thumb { width: 100%; height: 180px; }
      }
    `}</style>
  </div>
)

// ─── COMPOSANT CARTE VIDÉO ────────────────────────────────────────────────────
const VideoCard = ({ video, progress, onClick, index }) => {
  const watchedPercent = video.duration && progress 
    ? Math.min(100, (progress / video.duration) * 100) 
    : 0
  const isCompleted = watchedPercent >= 95
  const pointsEarned = progress ? Math.floor(progress / 10) : 0
  const totalPoints = video.duration ? Math.floor(video.duration / 10) : 0

  return (
    <div 
      className="vr-card"
      onClick={() => onClick(video)}
      style={{ animationDelay: `${index * 50}ms` }}
    >
      {/* Thumbnail avec overlay play */}
      <div className="vr-card-thumb">
        {video.thumbnail_url ? (
          <img src={video.thumbnail_url} alt={video.titre} />
        ) : (
          <div className="vr-thumb-placeholder">
            <Play size={24} />
          </div>
        )}
        <div className="vr-play-overlay">
          <Play size={20} />
        </div>
        {watchedPercent > 0 && (
          <div className="vr-progress-ring">
            <svg viewBox="0 0 36 36">
              <path
                className="vr-progress-bg"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
              <path
                className="vr-progress-fill"
                strokeDasharray={`${watchedPercent}, 100`}
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
            </svg>
            <span className="vr-progress-text">{Math.round(watchedPercent)}%</span>
          </div>
        )}
        {isCompleted && (
          <div className="vr-completed-badge">
            <Trophy size={12} />
            <span>Complété</span>
          </div>
        )}
      </div>

      {/* Infos */}
      <div className="vr-card-info">
        <div className="vr-card-header">
          <h3 className="vr-card-title">{video.titre}</h3>
          <div className="vr-points-badge">
            <Trophy size={10} />
            <span>{totalPoints} pts</span>
          </div>
        </div>
        <p className="vr-card-desc">{video.description || 'Aucune description'}</p>
        <div className="vr-card-meta">
          <span className="vr-duration">
            <Clock size={10} />
            {Math.floor(video.duration / 60) || 2}:{Math.floor(video.duration % 60).toString().padStart(2, '0') || '00'}
          </span>
          {progress > 0 && (
            <span className="vr-earned">
              <Trophy size={10} />
              {pointsEarned} / {totalPoints} pts
            </span>
          )}
        </div>
      </div>

      <style>{`
        .vr-card {
          display: flex;
          gap: 16px;
          background: rgba(255,255,255,0.02);
          border: 1px solid rgba(255,255,255,0.06);
          border-radius: 14px;
          padding: 12px;
          cursor: pointer;
          transition: all 0.2s ease;
          animation: fade-up 0.4s ease both;
        }
        .vr-card:hover {
          background: rgba(108,63,200,0.08);
          border-color: rgba(108,63,200,0.25);
          transform: translateY(-2px);
        }
        .vr-card-thumb {
          position: relative;
          width: 160px;
          height: 90px;
          flex-shrink: 0;
          border-radius: 10px;
          overflow: hidden;
          background: #100D1E;
        }
        .vr-card-thumb img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .vr-thumb-placeholder {
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          background: linear-gradient(135deg, #6C3FC8, #2B6FE8);
          color: #fff;
        }
        .vr-play-overlay {
          position: absolute;
          inset: 0;
          background: rgba(0,0,0,0.4);
          display: flex;
          align-items: center;
          justify-content: center;
          opacity: 0;
          transition: opacity 0.2s;
        }
        .vr-card:hover .vr-play-overlay {
          opacity: 1;
        }
        .vr-progress-ring {
          position: absolute;
          bottom: 6px;
          right: 6px;
          width: 32px;
          height: 32px;
        }
        .vr-progress-ring svg {
          width: 100%;
          height: 100%;
          transform: rotate(-90deg);
        }
        .vr-progress-bg {
          fill: none;
          stroke: rgba(255,255,255,0.2);
          stroke-width: 3;
        }
        .vr-progress-fill {
          fill: none;
          stroke: #DE6936;
          stroke-width: 3;
          stroke-linecap: round;
        }
        .vr-progress-text {
          position: absolute;
          inset: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 8px;
          font-weight: 700;
          color: #fff;
        }
        .vr-completed-badge {
          position: absolute;
          top: 6px;
          left: 6px;
          display: flex;
          align-items: center;
          gap: 4px;
          background: rgba(74,222,128,0.9);
          padding: 3px 8px;
          border-radius: 4px;
          font-size: 9px;
          font-weight: 600;
          color: #000;
        }
        .vr-card-info {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .vr-card-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 12px;
        }
        .vr-card-title {
          font-size: 15px;
          font-weight: 600;
          color: #fff;
          line-height: 1.3;
        }
        .vr-points-badge {
          display: flex;
          align-items: center;
          gap: 4px;
          background: rgba(222,105,54,0.15);
          border: 1px solid rgba(222,105,54,0.25);
          padding: 3px 8px;
          border-radius: 20px;
          font-size: 10px;
          font-weight: 600;
          color: #DE6936;
          flex-shrink: 0;
        }
        .vr-card-desc {
          font-size: 12px;
          color: rgba(255,255,255,0.4);
          line-height: 1.4;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        .vr-card-meta {
          display: flex;
          gap: 16px;
          align-items: center;
        }
        .vr-duration, .vr-earned {
          display: flex;
          align-items: center;
          gap: 4px;
          font-size: 10px;
          font-family: 'DM Mono', monospace;
          color: rgba(255,255,255,0.3);
        }
        .vr-earned {
          color: #DE6936;
        }
        @keyframes fade-up {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @media (max-width: 640px) {
          .vr-card { flex-direction: column; }
          .vr-card-thumb { width: 100%; height: 180px; }
        }
      `}</style>
    </div>
  )
}

// ─── COMPOSANT PRINCIPAL ──────────────────────────────────────────────────────
export default function VideoRewardsList({ videos, watchProgress, loading, error, onSelectVideo }) {
  if (loading) return <ListSkeleton />

  if (error) {
    return (
      <div className="vr-error">
        <p>{error}</p>
        <style>{`
          .vr-error {
            text-align: center;
            padding: 60px 20px;
            color: rgba(239,68,68,0.7);
            font-size: 14px;
          }
        `}</style>
      </div>
    )
  }

  if (!videos || videos.length === 0) {
    return (
      <div className="vr-empty">
        <div className="vr-empty-icon">🎬</div>
        <p className="vr-empty-title">Aucune vidéo disponible</p>
        <p className="vr-empty-sub">Revenez plus tard pour découvrir de nouveaux contenus.</p>
        <style>{`
          .vr-empty {
            text-align: center;
            padding: 80px 20px;
          }
          .vr-empty-icon {
            font-size: 48px;
            margin-bottom: 16px;
            opacity: 0.5;
          }
          .vr-empty-title {
            font-size: 16px;
            font-weight: 600;
            color: rgba(255,255,255,0.3);
            margin-bottom: 6px;
          }
          .vr-empty-sub {
            font-size: 13px;
            color: rgba(255,255,255,0.15);
          }
        `}</style>
      </div>
    )
  }

  return (
    <div className="vr-list">
      <div className="vr-list-header">
        <span className="vr-list-count">{videos.length} vidéo{videos.length !== 1 ? 's' : ''}</span>
        <span className="vr-list-sort">Les plus récentes</span>
      </div>
      <div className="vr-list-grid">
        {videos.map((video, index) => (
          <VideoCard
            key={video.id}
            video={video}
            progress={watchProgress[video.id]?.progress || 0}
            onClick={onSelectVideo}
            index={index}
          />
        ))}
      </div>
      <style>{`
        .vr-list {
          max-width: 1200px;
          margin: 0 auto;
        }
        .vr-list-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
        }
        .vr-list-count {
          font-size: 11px;
          font-family: 'DM Mono', monospace;
          color: rgba(255,255,255,0.25);
          letter-spacing: 0.05em;
        }
        .vr-list-sort {
          font-size: 11px;
          color: #A78BFA;
          cursor: pointer;
        }
        .vr-list-grid {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
      `}</style>
    </div>
  )
}