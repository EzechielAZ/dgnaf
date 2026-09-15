// ========== DASHBOARD — Design system Dashboard ==========
// Fix animation : border-spin isolé sur ::after (pseudo), fade-up libre sur l'élément
// Icônes SVG grises sur les stat cards

import { useState } from 'react'
import { useAuthContext } from '../../../shared/contexts/AuthContext'
import { useDashboard } from '../hooks/useDashboard'
import AffiliationLinks from '../components/AffiliationLinks'
import RecentActivity from '../components/RecentActivity'
import WeeklyVideoPreview from '../components/WeeklyVideoPreview'
import Skeleton, { SkeletonTheme } from 'react-loading-skeleton'
import 'react-loading-skeleton/dist/skeleton.css'

const SK = ({ children }) => (
  <SkeletonTheme baseColor="#100D20" highlightColor="#1C1735" borderRadius={6} duration={1.5}>
    {children}
  </SkeletonTheme>
)

// ─── SVG ICONS — grises, intuitives ──────────────────────────────────────────
const IconPersonal = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
    <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/>
    <circle cx="12" cy="7" r="4"/>
  </svg>
)
const IconDirect = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
    <line x1="5" y1="12" x2="19" y2="12"/>
    <polyline points="12 5 19 12 12 19"/>
  </svg>
)
const IconNetwork = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
    <circle cx="12" cy="5" r="2"/><circle cx="5" cy="19" r="2"/><circle cx="19" cy="19" r="2"/>
    <line x1="12" y1="7" x2="5" y2="17"/><line x1="12" y1="7" x2="19" y2="17"/>
  </svg>
)
const IconTotal = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
    <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
  </svg>
)

// ─── SKELETON ─────────────────────────────────────────────────────────────────
function DashboardSkeleton() {
  return (
    <SK>
      <style>{CSS}</style>
      <div className="d-root">
        <main className="d-main">
          <div className="p-top">
            <div>
              <Skeleton width={120} height={10} style={{ marginBottom:7 }} />
              <Skeleton width={180} height={22} />
            </div>
            <div style={{ textAlign:'right' }}>
              <Skeleton width={100} height={9} style={{ marginBottom:5 }} />
              <Skeleton width={36} height={8} />
            </div>
          </div>

          <div className="stats-grid">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="gc-rest">
                <div className="stat-inner">
                  <div style={{ display:'flex', justifyContent:'space-between', marginBottom:14 }}>
                    <Skeleton width={30} height={30} borderRadius={7} />
                    <Skeleton width={38} height={17} borderRadius={4} />
                  </div>
                  <Skeleton width="62%" height={32} style={{ marginBottom:8 }} />
                  <Skeleton width="72%" height={9} style={{ marginBottom:16 }} />
                  <Skeleton height={1} borderRadius={2} />
                </div>
              </div>
            ))}
          </div>

          <div className="gc-rest ref-panel-wrap">
            <div className="ref-panel">
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:18, paddingBottom:14, borderBottom:'1px solid rgba(255,255,255,0.04)' }}>
                <div style={{ display:'flex', gap:12 }}>
                  <Skeleton width={160} height={12} /><Skeleton width={85} height={9} />
                </div>
                <Skeleton width={50} height={18} borderRadius={4} />
              </div>
              <div style={{ display:'flex', alignItems:'center' }}>
                {[...Array(3)].map((_, i) => (
                  <div key={i} style={{ display:'contents' }}>
                    <div style={{ flex:1, padding:'2px 22px', display:'flex', alignItems:'center', gap:12 }}>
                      <Skeleton width={18} height={18} borderRadius={3} />
                      <div>
                        <Skeleton width={48} height={24} style={{ marginBottom:6 }} />
                        <Skeleton width={82} height={8} />
                      </div>
                    </div>
                    {i < 2 && <div className="ref-divider" />}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="bottom-grid">
            {[...Array(2)].map((_, i) => (
              <div key={i} className="gc-rest sk-panel">
                <Skeleton width={110} height={11} style={{ marginBottom:18 }} />
                <Skeleton height={36} borderRadius={8} style={{ marginBottom:8 }} />
                <Skeleton height={36} borderRadius={8} style={{ marginBottom:8 }} />
                <Skeleton width="45%" height={9} />
              </div>
            ))}
          </div>

          <div className="gc-rest sk-panel">
            <Skeleton width={130} height={11} style={{ marginBottom:20 }} />
            {[...Array(4)].map((_, i) => (
              <div key={i} style={{ display:'flex', alignItems:'center', gap:14, marginBottom: i < 3 ? 18 : 0 }}>
                <Skeleton width={32} height={32} borderRadius={8} />
                <div style={{ flex:1 }}>
                  <Skeleton width="50%" height={10} style={{ marginBottom:6 }} />
                  <Skeleton width="28%" height={8} />
                </div>
                <Skeleton width={44} height={16} borderRadius={4} />
              </div>
            ))}
          </div>
        </main>
      </div>
    </SK>
  )
}

// ─── GLOW CARD ────────────────────────────────────────────────────────────────
// Fix : l'animation border-spin tourne sur le pseudo-élément ::after via CSS class
// L'élément lui-même reste libre pour fade-up
const GlowCard = ({ color = 'violet', children, className = '', style = {} }) => {
  const [hov, setHov] = useState(false)

  const GRADS = {
    violet: '#6C3FC8,#2B6FE8,#6C3FC8',
    blue:   '#2B6FE8,#00D4FF,#2B6FE8',
    orange: '#F97316,#FBBF24,#F97316',
    white:  'rgba(255,255,255,.6),rgba(255,255,255,.15),rgba(255,255,255,.6)',
    subtle: 'rgba(108,63,200,.5),rgba(43,111,232,.28),rgba(108,63,200,.5)',
  }

  // On passe la palette comme CSS var string — le ::after la lit via CSS
  const palette = GRADS[color] || GRADS.violet

  return (
    <div
      className={`gc-base gc-${color} ${hov ? 'gc-hover' : 'gc-rest'} ${className}`}
      style={{ '--palette': palette, ...style }}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
    >
      {children}
    </div>
  )
}

// ─── STAT CARD ────────────────────────────────────────────────────────────────
const STAT_ICONS = { violet: <IconPersonal />, blue: <IconDirect />, orange: <IconNetwork />, white: <IconTotal /> }
const ACCENTS    = { violet: '#6C3FC8', blue: '#2B6FE8', orange: '#F97316', white: 'rgba(255,255,255,.55)' }

const StatCard = ({ label, value, delta, color, index }) => (
  <GlowCard color={color} className="stat-entry" style={{ animationDelay:`${index * 80}ms` }}>
    <div className="stat-inner" style={{ '--accent': ACCENTS[color] }}>
      <div className="stat-top">
        <span className="stat-icon">{STAT_ICONS[color]}</span>
        {delta !== undefined && (
          <span className={`stat-delta ${delta >= 0 ? 'pos' : 'neg'}`}>
            {delta >= 0 ? '↑' : '↓'}{Math.abs(delta)}%
          </span>
        )}
      </div>
      <div className="stat-value">
        {(value || 0).toLocaleString()}
        <sup className="stat-unit">pts</sup>
      </div>
      <div className="stat-label">{label}</div>
      <div className="stat-bar" />
    </div>
  </GlowCard>
)

// ─── REFERRAL STAT ────────────────────────────────────────────────────────────
const ReferralStat = ({ label, value, svgIcon }) => (
  <div className="ref-stat">
    <div className="ref-icon">{svgIcon}</div>
    <div>
      <div className="ref-value">{value}</div>
      <div className="ref-label">{label}</div>
    </div>
  </div>
)

// ─── DASHBOARD ────────────────────────────────────────────────────────────────
export default function Dashboard() {
  const auth      = useAuthContext()
  const dashboard = useDashboard()

  if (auth.loading || dashboard.loading) return <DashboardSkeleton />

  if (!auth.user) return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'#080610' }}>
      <p style={{ color:'rgba(239,68,68,0.5)', fontFamily:'monospace', fontSize:11 }}>NON AUTHENTIFIÉ</p>
    </div>
  )

  if (dashboard.error) return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'#080610' }}>
      <div style={{ textAlign:'center' }}>
        <p style={{ color:'rgba(239,68,68,0.45)', fontFamily:'monospace', fontSize:11, marginBottom:14 }}>{dashboard.error}</p>
        <button onClick={dashboard.refresh} style={{ padding:'6px 16px', background:'rgba(108,63,200,0.12)', border:'1px solid rgba(108,63,200,0.25)', borderRadius:6, color:'#A78BFA', cursor:'pointer', fontSize:10, fontFamily:'monospace' }}>RETRY</button>
      </div>
    </div>
  )

  const hour     = new Date().getHours()
  const greeting = hour < 12 ? 'Bonjour' : hour < 18 ? 'Après-midi' : 'Bonsoir'

  return (
    <>
      <style>{CSS}</style>
      <div className="d-root">
        <main className="d-main">

          {/* Top */}
          <div className="p-top">
            <div>
              <p className="p-greeting">
                <span className="p-live" />
                {greeting},&nbsp;<strong>{auth.profile?.nom_complet?.split(' ')[0] || 'Utilisateur'}</strong>
              </p>
              <h1 className="p-title">Tableau de bord</h1>
            </div>
            <div className="p-meta">
              <span className="p-date">{new Date().toLocaleDateString('fr-FR', { weekday:'long', day:'numeric', month:'long' })}</span>
              <span className="p-year">{new Date().getFullYear()}</span>
            </div>
          </div>

          {/* Stats */}
          <div className="stats-grid">
            <StatCard index={0} label="Points personnels" value={dashboard.points?.personnel} delta={12}  color="violet" />
            <StatCard index={1} label="Parrainage direct"  value={dashboard.points?.direct}    delta={8}   color="blue"   />
            <StatCard index={2} label="Réseau élargi"      value={dashboard.points?.indirect}  delta={-3}  color="orange" />
            <StatCard index={3} label="Total des points"   value={dashboard.points?.total}     delta={15}  color="white"  />
          </div>

          {/* Referral */}
          <GlowCard color="subtle" className="ref-panel-wrap">
            <div className="ref-panel">
              <div className="ref-panel-head">
                <div className="panel-title-row">
                  <span className="panel-title">Statistiques de parrainage</span>
                  <span className="panel-sub">Réseau multi-niveaux</span>
                </div>
                <div className="panel-tag">● Actif</div>
              </div>
              <div className="ref-row">
                <ReferralStat
                  label="Filleuls directs"
                  value={dashboard.referralStats?.direct || 0}
                  svgIcon={
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/>
                      <path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/>
                    </svg>
                  }
                />
                <div className="ref-divider" />
                <ReferralStat
                  label="Filleuls indirects"
                  value={dashboard.referralStats?.indirect || 0}
                  svgIcon={
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <circle cx="12" cy="5" r="2"/><circle cx="5" cy="19" r="2"/><circle cx="19" cy="19" r="2"/>
                      <line x1="12" y1="7" x2="5" y2="17"/><line x1="12" y1="7" x2="19" y2="17"/>
                    </svg>
                  }
                />
                <div className="ref-divider" />
                <ReferralStat
                  label="Points via réseau"
                  value={(dashboard.points?.direct || 0) + (dashboard.points?.indirect || 0)}
                  svgIcon={
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
                    </svg>
                  }
                />
              </div>
            </div>
          </GlowCard>

          {/* Bottom */}
          <div className="bottom-grid">
            <AffiliationLinks profile={auth.profile} />
            <WeeklyVideoPreview video={dashboard.weeklyVideo} />
          </div>

          <RecentActivity watches={dashboard.recentWatches} history={dashboard.pointsHistory} />
        </main>
      </div>
    </>
  )
}

// ─── CSS ──────────────────────────────────────────────────────────────────────
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=Bricolage+Grotesque:opsz,wght@12..96,300;400;500;600;700;800&display=swap');

  /* @property pour --angle : chaque card a sa propre instance via le pseudo-element */
  @property --gc-angle { syntax: '<angle>'; initial-value: 0deg; inherits: false; }

  @keyframes gc-spin    { to { --gc-angle: 360deg; } }
  @keyframes fade-up    { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
  @keyframes pulse-dot  { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:.3;transform:scale(.55)} }

  *, *::before, *::after { box-sizing:border-box; margin:0; padding:0; }

  .d-root {
    font-family: 'Bricolage Grotesque', sans-serif;
    min-height: 100vh;
    background: #080610; color: #fff;
    background-image:
      linear-gradient(rgba(108,63,200,0.022) 1px, transparent 1px),
      linear-gradient(90deg, rgba(108,63,200,0.022) 1px, transparent 1px);
    background-size: 40px 40px;
    overflow-x: hidden;
  }

  /* ══ GLOW CARD BASE ══════════════════════════════════════════════════════
     L'animation tourne sur ::after (pseudo-élément)
     → l'élément parent reste libre pour fade-up, transition, etc.
  ════════════════════════════════════════════════════════════════════════ */
  .gc-base {
    position: relative;
    border-radius: 14px;
    cursor: pointer;
  }

  /* REPOS — fine bordure grise, pas d'animation */
  .gc-rest {
    border: 1px solid rgba(255,255,255,0.08);
    transition: border-color 0.2s;
  }

  /* HOVER — padding 1px compense la disparition du border,
     la bordure colorée est dessinée par ::after qui tourne seul */
  .gc-hover {
    padding: 1px;
    border: none;
  }

  /* Anneau tournant sur ::after — isolé de l'élément */
  .gc-hover::after {
    content: '';
    position: absolute; inset: 0;
    border-radius: inherit;
    background: conic-gradient(
      from var(--gc-angle),
      /* on reconstruit la palette depuis --palette (var string ne marche pas dans conic, on fallback) */
      #6C3FC8 0%,
      #2B6FE8 28%,
      #6C3FC8 55%,
      transparent 68%
    );
    /* Override par color selon la carte — appliqué via classes filles */
    animation: gc-spin 3s linear infinite;
    z-index: 0;
    border-radius: inherit;
  }

  /* Variantes de couleur — on surcharge ::after selon la palette */
  .gc-hover.gc-violet::after { background: conic-gradient(from var(--gc-angle), #6C3FC8 0%, #2B6FE8 28%, #6C3FC8 55%, transparent 68%); }
  .gc-hover.gc-blue::after   { background: conic-gradient(from var(--gc-angle), #2B6FE8 0%, #00D4FF 28%, #2B6FE8 55%, transparent 68%); }
  .gc-hover.gc-orange::after { background: conic-gradient(from var(--gc-angle), #F97316 0%, #FBBF24 28%, #F97316 55%, transparent 68%); }
  .gc-hover.gc-white::after  { background: conic-gradient(from var(--gc-angle), rgba(255,255,255,.65) 0%, rgba(255,255,255,.2) 28%, rgba(255,255,255,.65) 55%, transparent 68%); }
  .gc-hover.gc-subtle::after { background: conic-gradient(from var(--gc-angle), rgba(108,63,200,.5) 0%, rgba(43,111,232,.28) 35%, rgba(108,63,200,.5) 55%, transparent 70%); }

  /* Halo blur derrière */
  .gc-hover::before {
    content: '';
    position: absolute; inset: -1px;
    border-radius: inherit;
    filter: blur(10px); opacity: 0.09; z-index: -1;
  }
  .gc-hover.gc-violet::before { background: conic-gradient(from var(--gc-angle), #6C3FC8, #2B6FE8, transparent); animation: gc-spin 3s linear infinite; }
  .gc-hover.gc-blue::before   { background: conic-gradient(from var(--gc-angle), #2B6FE8, #00D4FF, transparent); animation: gc-spin 3s linear infinite; }
  .gc-hover.gc-orange::before { background: conic-gradient(from var(--gc-angle), #F97316, #FBBF24, transparent); animation: gc-spin 3s linear infinite; }
  .gc-hover.gc-white::before  { background: conic-gradient(from var(--gc-angle), rgba(255,255,255,.5), transparent); animation: gc-spin 3s linear infinite; }
  .gc-hover.gc-subtle::before { background: conic-gradient(from var(--gc-angle), rgba(108,63,200,.4), rgba(43,111,232,.2), transparent); animation: gc-spin 3s linear infinite; }

  /* Contenu au-dessus de l'anneau */
  .gc-hover > * { position: relative; z-index: 1; }

  /* ── Main ────────────────────────────────────────────────── */
  .d-main { max-width:1280px; margin:0 auto; padding:34px 28px; min-width: 0; }

  .p-top { display:flex; align-items:flex-start; justify-content:space-between; margin-bottom:28px; }
  .p-greeting { font-size:11.5px; color:rgba(255,255,255,0.26); margin-bottom:5px; display:flex; align-items:center; gap:7px; letter-spacing:0.02em; }
  .p-greeting strong { color:rgba(255,255,255,0.52); font-weight:500; }
  .p-live { display:inline-block; width:6px; height:6px; background:#22C55E; border-radius:50%; box-shadow:0 0 6px rgba(34,197,94,0.8); animation:pulse-dot 2s ease infinite; }
  .p-title { font-size:25px; font-weight:800; color:#fff; letter-spacing:-0.035em; line-height:1; }
  .p-meta { text-align:right; }
  .p-date { display:block; font-size:10.5px; color:rgba(255,255,255,0.15); font-family:'Space Mono',monospace; letter-spacing:0.04em; text-transform:uppercase; margin-bottom:3px; }
  .p-year { display:block; font-size:10px; color:rgba(255,255,255,0.08); font-family:'Space Mono',monospace; }

  /* ── Stats ────────────────────────────────────────────────── */
  .stats-grid { display:grid; grid-template-columns:repeat(4,1fr); gap:10px; margin-bottom:12px; }
  .stat-entry { animation: fade-up 0.4s ease both; } /* fade-up libre car pas d'animation sur l'élément */

  .stat-inner {
    background: #0C0918;
    border-radius: 13px; /* = 14 - 1px padding hover */
    padding: 20px 18px;
    height: 100%; position: relative; overflow: hidden;
  }

  /* Glow corner très subtil, couleur de la carte */
  .stat-inner::before {
    content: ''; position: absolute; top: 0; right: 0;
    width: 60px; height: 60px;
    background: radial-gradient(circle at top right, var(--accent), transparent 70%);
    opacity: 0.06; pointer-events: none;
  }

  .stat-top { display:flex; align-items:center; justify-content:space-between; margin-bottom:14px; }

  /* Icône SVG — grise, pas colorée */
  .stat-icon {
    width: 30px; height: 30px;
    background: rgba(255,255,255,0.04);
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 7px;
    display: flex; align-items: center; justify-content: center;
    color: rgba(255,255,255,0.32);
  }

  .stat-delta { font-family:'Space Mono',monospace; font-size:9.5px; font-weight:700; border-radius:4px; padding:3px 7px; letter-spacing:0.03em; }
  .stat-delta.pos { color:#4ADE80; background:rgba(74,222,128,0.07); border:1px solid rgba(74,222,128,0.12); }
  .stat-delta.neg { color:#F87171; background:rgba(248,113,113,0.07); border:1px solid rgba(248,113,113,0.12); }

  .stat-value { font-size:34px; font-weight:800; color:#fff; letter-spacing:-0.04em; line-height:1; margin-bottom:7px; }
  .stat-unit { font-size:10px; font-weight:400; color:var(--accent); font-family:'Space Mono',monospace; margin-left:3px; vertical-align:super; letter-spacing:0.05em; }
  .stat-label { font-size:10.5px; color:rgba(255,255,255,0.22); font-weight:500; letter-spacing:0.07em; text-transform:uppercase; margin-bottom:14px; }

  /* Barre — fine grise, remplie grise aussi (pas colorée) */
  .stat-bar { height:1px; background:rgba(255,255,255,0.12); border-radius:2px; }

  /* ── Referral ────────────────────────────────────────────── */
  .ref-panel-wrap { margin-bottom:12px; }
  .ref-panel { background:#0C0918; border-radius:13px; padding:20px 22px; }
  .ref-panel-head { display:flex; align-items:center; justify-content:space-between; margin-bottom:18px; padding-bottom:14px; border-bottom:1px solid rgba(255,255,255,0.04); }
  .panel-title-row { display:flex; align-items:baseline; gap:12px; }
  .panel-title { font-size:13.5px; font-weight:700; color:#fff; letter-spacing:-0.01em; }
  .panel-sub { font-size:10.5px; color:rgba(255,255,255,0.16); font-family:'Space Mono',monospace; letter-spacing:0.03em; }
  .panel-tag { font-size:9.5px; font-weight:600; color:#4ADE80; background:rgba(74,222,128,0.06); border:1px solid rgba(74,222,128,0.12); border-radius:4px; padding:3px 9px; font-family:'Space Mono',monospace; letter-spacing:0.07em; }

  .ref-row { display:flex; align-items:center; }
  .ref-divider { width:1px; height:42px; background:rgba(255,255,255,0.06); flex-shrink:0; }
  .ref-stat { flex:1; min-width:0; padding:2px 22px; display:flex; align-items:center; gap:12px; }
  .ref-icon { color:rgba(255,255,255,0.28); flex-shrink:0; display:flex; }
  .ref-value { font-size:26px; font-weight:800; color:#fff; letter-spacing:-0.04em; line-height:1; }
  .ref-label { font-size:10px; color:rgba(255,255,255,0.2); text-transform:uppercase; letter-spacing:0.07em; margin-top:2px; }

  /* ── Grids ───────────────────────────────────────────────── */
  .bottom-grid { display:grid; grid-template-columns:1fr 1fr; gap:12px; margin-bottom:12px; }
  .sk-panel { background:#0C0918; border-radius:13px; padding:20px 22px; }

  @media (max-width:1024px) {
    .stats-grid { grid-template-columns:repeat(2,1fr); }
    .bottom-grid { grid-template-columns:1fr; }
  }
  @media (max-width:640px) {
  .stats-grid { grid-template-columns:1fr; }
  .d-main { padding:18px 14px; }

  .ref-row {
    flex-direction: column !important;
    align-items: stretch !important;   /* ← la correction */
  }

  .ref-divider { width:100%; height:1px; }
  .ref-stat { padding:12px 0; }
  .stat-value { font-size:26px; }
  .ref-value  { font-size:20px; }
}
`