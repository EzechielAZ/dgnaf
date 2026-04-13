import { Trophy } from 'lucide-react'

export default function PointsBadge({ points, videosWatched }) {
  return (
    <div className="points-badge">
      <div className="points-value">
        <Trophy size={16} />
        <span>{points} points</span>
      </div>
      <div className="points-stats">
        {videosWatched} vidéo{videosWatched !== 1 ? 's' : ''} regardée{videosWatched !== 1 ? 's' : ''}
      </div>
      <style>{`
        .points-badge {
          background: rgba(222,105,54,0.1);
          border: 1px solid rgba(222,105,54,0.2);
          border-radius: 16px;
          padding: 12px 20px;
          text-align: center;
        }
        .points-value {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 20px;
          font-weight: 700;
          color: #DE6936;
        }
        .points-stats {
          font-size: 10px;
          color: rgba(255,255,255,0.3);
          margin-top: 4px;
        }
      `}</style>
    </div>
  )
}