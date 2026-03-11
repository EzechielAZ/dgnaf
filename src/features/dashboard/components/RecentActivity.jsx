// ========== BLOC 5 — RECENT ACTIVITY ==========
// Charte: Violet #6C3FC8 · Bleu #2B6FE8 · Orange #F97316 · Blanc #FFFFFF

import { formatDistanceToNow } from 'date-fns'
import { fr } from 'date-fns/locale'

const TYPE_CONFIG = {
  watch: {
    label: 'Vidéo visionnée',
    color: '#6C3FC8',
    bg: 'rgba(108,63,200,0.1)',
    border: 'rgba(108,63,200,0.2)',
    icon: (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <polygon points="5 3 19 12 5 21 5 3"/>
      </svg>
    ),
  },
  achat: {
    label: 'Achat effectué',
    color: '#2B6FE8',
    bg: 'rgba(43,111,232,0.1)',
    border: 'rgba(43,111,232,0.2)',
    icon: (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/>
        <path d="M1 1h4l2.68 13.39a2 2 0 002 1.61h9.72a2 2 0 002-1.61L23 6H6"/>
      </svg>
    ),
  },
  parrainage: {
    label: 'Parrainage',
    color: '#F97316',
    bg: 'rgba(249,115,22,0.1)',
    border: 'rgba(249,115,22,0.2)',
    icon: (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/>
        <circle cx="9" cy="7" r="4"/>
        <path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/>
      </svg>
    ),
  },
  default: {
    label: 'Activité',
    color: 'rgba(255,255,255,0.4)',
    bg: 'rgba(255,255,255,0.05)',
    border: 'rgba(255,255,255,0.08)',
    icon: (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <circle cx="12" cy="12" r="10"/>
        <polyline points="12 6 12 12 16 14"/>
      </svg>
    ),
  },
}

const ActivityRow = ({ activity, index, isLast }) => {
  const cfg = TYPE_CONFIG[activity.type] || TYPE_CONFIG.default

  let timeAgo = ''
  try {
    timeAgo = formatDistanceToNow(new Date(activity.date), { addSuffix: true, locale: fr })
  } catch {
    timeAgo = '—'
  }

  return (
    <div
      style={{
        display: 'flex',
        gap: 14,
        alignItems: 'flex-start',
        animation: `fadeUp 0.4s ease both`,
        animationDelay: `${index * 60}ms`,
      }}
    >
      {/* Timeline column */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0 }}>
        {/* Icon dot */}
        <div style={{
          width: 34, height: 34,
          borderRadius: 10,
          background: cfg.bg,
          border: `1px solid ${cfg.border}`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: cfg.color,
          flexShrink: 0,
          transition: 'box-shadow 0.2s',
        }}>
          {cfg.icon}
        </div>

        {/* Connector line */}
        {!isLast && (
          <div style={{
            width: 1,
            flex: 1,
            minHeight: 20,
            background: 'linear-gradient(to bottom, rgba(255,255,255,0.08), transparent)',
            margin: '4px 0',
          }} />
        )}
      </div>

      {/* Content */}
      <div style={{
        flex: 1,
        paddingBottom: isLast ? 0 : 20,
        paddingTop: 4,
      }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            {/* Type badge */}
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: 4,
              background: cfg.bg,
              border: `1px solid ${cfg.border}`,
              borderRadius: 100,
              padding: '2px 8px',
              marginBottom: 5,
            }}>
              <span style={{ fontSize: 10, fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase', color: cfg.color }}>
                {cfg.label}
              </span>
            </div>

            {/* Title */}
            <div style={{
              fontFamily: 'DM Sans, sans-serif',
              fontSize: 14,
              fontWeight: 500,
              color: 'rgba(255,255,255,0.85)',
              lineHeight: 1.3,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              maxWidth: 240,
            }}>
              {activity.title}
            </div>

            {/* Time */}
            <div style={{
              fontSize: 11,
              color: 'rgba(255,255,255,0.25)',
              marginTop: 3,
              fontWeight: 300,
            }}>
              {timeAgo}
            </div>
          </div>

          {/* Points badge */}
          <div style={{
            flexShrink: 0,
            textAlign: 'right',
          }}>
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              background: 'rgba(34,197,94,0.08)',
              border: '1px solid rgba(34,197,94,0.18)',
              borderRadius: 8,
              padding: '4px 10px',
            }}>
              <span style={{
                fontFamily: 'Syne, sans-serif',
                fontSize: 15,
                fontWeight: 700,
                color: '#22C55E',
              }}>
                +{activity.points}
              </span>
              <span style={{ fontSize: 10, color: 'rgba(34,197,94,0.6)', fontWeight: 500 }}>pts</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

const EmptyState = () => (
  <div style={{
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '40px 0',
    gap: 16,
  }}>
    <div style={{
      width: 56, height: 56,
      background: 'rgba(255,255,255,0.03)',
      border: '1px solid rgba(255,255,255,0.07)',
      borderRadius: 16,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="1.5">
        <path d="M12 2v20M2 12h20"/>
      </svg>
    </div>
    <div style={{ textAlign: 'center' }}>
      <p style={{ fontSize: 14, fontWeight: 500, color: 'rgba(255,255,255,0.4)', marginBottom: 4 }}>
        Aucune activité pour l'instant
      </p>
      <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.2)', fontWeight: 300 }}>
        Commencez par regarder une vidéo pour gagner vos premiers points.
      </p>
    </div>
  </div>
)

export default function RecentActivity({ watches, history }) {
  const activities = [
    ...(watches?.map(w => ({
      id: w.id,
      type: 'watch',
      title: w.video?.titre || 'Vidéo',
      points: w.points_gagnes,
      date: w.date_visionnage,
    })) || []),
    ...(history?.filter(h => h.source_type !== 'video').map(h => ({
      id: h.id,
      type: h.source_type,
      title: h.source_type === 'achat' ? 'Achat boutique' : h.source_type,
      points: h.montant,
      date: h.date,
    })) || []),
  ].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 6)

  const totalPoints = activities.reduce((sum, a) => sum + (a.points || 0), 0)

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@600;700&family=DM+Sans:wght@300;400;500&display=swap');

        .act-root {
          font-family: 'DM Sans', sans-serif;
          background: rgba(255,255,255,0.03);
          border: 1px solid rgba(255,255,255,0.07);
          border-radius: 18px;
          padding: 28px;
        }

        .act-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 28px;
        }

        .act-title-group {}

        .act-title {
          font-family: 'Syne', sans-serif;
          font-size: 16px;
          font-weight: 700;
          color: #fff;
          margin-bottom: 2px;
        }

        .act-subtitle {
          font-size: 12px;
          color: rgba(255,255,255,0.25);
          font-weight: 300;
        }

        .act-total {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 2px;
        }

        .act-total-value {
          font-family: 'Syne', sans-serif;
          font-size: 20px;
          font-weight: 700;
          color: #22C55E;
          line-height: 1;
        }

        .act-total-label {
          font-size: 10px;
          font-weight: 600;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: rgba(34,197,94,0.5);
        }

        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .act-see-all {
          margin-top: 20px;
          padding-top: 16px;
          border-top: 1px solid rgba(255,255,255,0.05);
          display: flex;
          justify-content: center;
        }

        .see-all-btn {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-size: 12px;
          font-weight: 500;
          color: rgba(255,255,255,0.3);
          background: none;
          border: none;
          cursor: pointer;
          transition: color 0.2s;
          text-decoration: none;
        }

        .see-all-btn:hover { color: #6C3FC8; }
      `}</style>

      <div className="act-root">
        <div className="act-header">
          <div className="act-title-group">
            <div className="act-title">Activité récente</div>
            <div className="act-subtitle">
              {activities.length > 0
                ? `${activities.length} événement${activities.length > 1 ? 's' : ''} récent${activities.length > 1 ? 's' : ''}`
                : 'Aucune activité'}
            </div>
          </div>

          {activities.length > 0 && (
            <div className="act-total">
              <div className="act-total-value">+{totalPoints.toLocaleString()}</div>
              <div className="act-total-label">pts récents</div>
            </div>
          )}
        </div>

        {activities.length === 0 ? (
          <EmptyState />
        ) : (
          <div>
            {activities.map((activity, index) => (
              <ActivityRow
                key={activity.id}
                activity={activity}
                index={index}
                isLast={index === activities.length - 1}
              />
            ))}
          </div>
        )}

        {activities.length > 0 && (
          <div className="act-see-all">
            <a href="/historique" className="see-all-btn">
              Voir tout l'historique
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M5 12h14M12 5l7 7-7 7"/>
              </svg>
            </a>
          </div>
        )}
      </div>
    </>
  )
}