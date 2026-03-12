// ========== VIDEO LIST — Design system Dashboard ==========

import Skeleton, { SkeletonTheme } from 'react-loading-skeleton'
import 'react-loading-skeleton/dist/skeleton.css'
import VideoCard from './VideoCard'

// ─── Skeleton card ────────────────────────────────────────────────────────────
const SK = ({ children }) => (
  <SkeletonTheme baseColor="#100D20" highlightColor="#1C1735" borderRadius={6} duration={1.5}>
    {children}
  </SkeletonTheme>
)

function VideoCardSkeleton() {
  return (
    <div style={{ border:'1px solid rgba(255,255,255,0.07)', borderRadius:14, overflow:'hidden', background:'#0C0918' }}>
      {/* Thumbnail */}
      <Skeleton height={0} style={{ paddingTop:'50%' }} borderRadius={0} />
      {/* Body */}
      <div style={{ padding:'10px 12px 12px', display:'flex', flexDirection:'column', gap:6 }}>
        {/* Badge + vue — desktop only */}
        <div className="vl-sk-meta">
          <Skeleton width={72} height={18} borderRadius={4} />
          <Skeleton width={32} height={10} />
        </div>
        {/* Titre */}
        <Skeleton width="85%" height={13} />
        <Skeleton width="60%" height={13} />
        {/* Description — 1 ligne sur mobile */}
        <Skeleton width="75%" height={10} />
        {/* Bouton — desktop only */}
        <div className="vl-sk-cta">
          <Skeleton width={88} height={28} borderRadius={7} style={{ marginTop:6 }} />
        </div>
      </div>
    </div>
  )
}

// ─── Section header ───────────────────────────────────────────────────────────
function SectionHead({ icon, title, count }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'baseline', gap: 10,
      marginBottom: 16,
    }}>
      <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.2)', fontFamily: "'Space Mono', monospace" }}>{icon}</span>
      <h2 style={{
        fontFamily: "'Bricolage Grotesque', sans-serif",
        fontSize: 14, fontWeight: 800,
        color: '#fff', letterSpacing: '-0.02em',
      }}>{title}</h2>
      {count !== undefined && (
        <span style={{
          fontSize: 9.5, fontWeight: 700,
          fontFamily: "'Space Mono', monospace",
          color: 'rgba(255,255,255,0.2)',
          background: 'rgba(255,255,255,0.04)',
          border: '1px solid rgba(255,255,255,0.07)',
          borderRadius: 4, padding: '2px 7px',
          letterSpacing: '0.04em',
        }}>{count}</span>
      )}
      <div style={{ flex:1, height:1, background:'rgba(255,255,255,0.05)', marginLeft:4 }} />
    </div>
  )
}

// ─── VideoList ────────────────────────────────────────────────────────────────
export default function VideoList({ videos, loading, error }) {

  if (loading) {
    return (
      <SK>
        <style>{LIST_CSS}</style>
        <div className="vl-root">

          {/* Weekly skeleton */}
          <div className="vl-section">
            <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:16 }}>
              <Skeleton width={9} height={9} borderRadius={2} />
              <Skeleton width={160} height={13} />
              <Skeleton width={24} height={18} borderRadius={4} />
              <div style={{ flex:1, height:1, background:'rgba(255,255,255,0.05)' }} />
            </div>
            <div className="vl-weekly">
              <VideoCardSkeleton />
            </div>
          </div>

          {/* Permanentes skeleton — grille 4 cols */}
          <div className="vl-section">
            <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:16 }}>
              <Skeleton width={9} height={9} borderRadius={2} />
              <Skeleton width={130} height={13} />
              <Skeleton width={24} height={18} borderRadius={4} />
              <div style={{ flex:1, height:1, background:'rgba(255,255,255,0.05)' }} />
            </div>
            <div className="vl-grid">
              {[...Array(8)].map((_,i) => <VideoCardSkeleton key={i} />)}
            </div>
          </div>

          {/* Autres skeleton — grille 4 cols */}
          <div className="vl-section">
            <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:16 }}>
              <Skeleton width={9} height={9} borderRadius={2} />
              <Skeleton width={100} height={13} />
              <Skeleton width={24} height={18} borderRadius={4} />
              <div style={{ flex:1, height:1, background:'rgba(255,255,255,0.05)' }} />
            </div>
            <div className="vl-grid">
              {[...Array(4)].map((_,i) => <VideoCardSkeleton key={i} />)}
            </div>
          </div>

        </div>
      </SK>
    )
  }

  if (error) {
    return (
      <div style={{
        padding: '40px 24px', textAlign:'center',
        border: '1px solid rgba(239,68,68,0.12)',
        borderRadius: 14, background: 'rgba(239,68,68,0.04)',
      }}>
        <p style={{ color:'rgba(239,68,68,0.55)', fontFamily:'monospace', fontSize:11, letterSpacing:'0.05em', marginBottom:14 }}>
          {error}
        </p>
      </div>
    )
  }

  if (!videos || videos.length === 0) {
    return (
      <div style={{
        padding: '56px 24px', textAlign:'center',
        border: '1px solid rgba(255,255,255,0.06)',
        borderRadius: 14, background: 'rgba(255,255,255,0.02)',
      }}>
        <div style={{ fontSize:28, marginBottom:12, opacity:0.3 }}>▷</div>
        <p style={{ color:'rgba(255,255,255,0.2)', fontSize:12, fontFamily:"'Space Mono',monospace", letterSpacing:'0.05em' }}>
          AUCUNE VIDÉO DISPONIBLE
        </p>
      </div>
    )
  }

  const weeklyVideo      = videos.find(v => v.type === 'hebdomadaire' && !v.alreadyWatched)
  const permanentVideos  = videos.filter(v => v.type === 'permanente')
  const otherVideos      = videos.filter(v => !['hebdomadaire', 'permanente'].includes(v.type))

  return (
    <>
      <style>{LIST_CSS}</style>
      <div className="vl-root">

        {/* ── Vidéo de la semaine ── */}
        {weeklyVideo && (
          <section className="vl-section">
            <SectionHead icon="◷" title="Vidéo de la semaine" />
            <div className="vl-weekly">
              <VideoCard video={weeklyVideo} />
            </div>
          </section>
        )}

        {/* ── Permanentes ── */}
        {permanentVideos.length > 0 && (
          <section className="vl-section">
            <SectionHead icon="◈" title="Vidéos permanentes" count={permanentVideos.length} />
            <div className="vl-grid">
              {permanentVideos.map(v => <VideoCard key={v.id} video={v} />)}
            </div>
          </section>
        )}

        {/* ── Autres ── */}
        {otherVideos.length > 0 && (
          <section className="vl-section">
            <SectionHead icon="◎" title="Autres vidéos" count={otherVideos.length} />
            <div className="vl-grid">
              {otherVideos.map(v => <VideoCard key={v.id} video={v} />)}
            </div>
          </section>
        )}

      </div>
    </>
  )
}

const LIST_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=Bricolage+Grotesque:opsz,wght@12..96,400;700;800&display=swap');

  .vl-root {
    display: flex;
    flex-direction: column;
    gap: 36px;
  }

  .vl-section { display: flex; flex-direction: column; }

  /* Weekly — carte large unique */
  .vl-weekly {
    max-width: 360px;
  }

  /* Grid — 3 colonnes */
  .vl-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 12px;
  }

  /* Grid — 4 colonnes large, dégradé responsive */
  .vl-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 12px;
  }

  @media (max-width: 1280px) {
    .vl-grid { grid-template-columns: repeat(3, 1fr); }
  }

  @media (max-width: 1024px) {
    .vl-grid { grid-template-columns: repeat(2, 1fr); }
  }


  /* Skeleton mobile — masque badge + bouton comme la vraie card */
@media (max-width: 640px) {   
  .vl-sk-meta { display: none; }
  .vl-sk-cta  { display: none; }
  .vl-grid    { grid-template-columns: repeat(2, 1fr); gap: 8px; }
  .vl-weekly  { max-width: 100%; }
  .vl-root    { gap: 24px; }
}
`