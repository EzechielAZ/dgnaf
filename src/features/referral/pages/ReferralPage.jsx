import React, { useState } from 'react'
import { useReferral } from '../hooks/useReferral'
import ReferralTree from '../components/ReferralTree'
import ReferralStats from '../components/ReferralStats'
import SponsorInfo from '../components/SponsorInfo'
import Skeleton, { SkeletonTheme } from 'react-loading-skeleton'
import 'react-loading-skeleton/dist/skeleton.css'

const SK = ({ children }) => (
  <SkeletonTheme baseColor="#100D20" highlightColor="#1C1735" borderRadius={6} duration={1.5}>
    {children}
  </SkeletonTheme>
)

// ─── GLOW CARD (réutilisé du dashboard) ─────────────────────────────────────
const GlowCard = ({ color = 'violet', children, className = '', style = {} }) => {
  const [hov, setHov] = useState(false)

  return (
    <div
      className={`gc-base gc-${color} ${hov ? 'gc-hover' : 'gc-rest'} ${className}`}
      style={style}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
    >
      {children}
    </div>
  )
}

// ─── SKELETON ───────────────────────────────────────────────────────────────
function ReferralPageSkeleton() {
  return (
    <SK>
      <div className="rr-root">
        <header className="rr-header">
          <div>
            <Skeleton width={180} height={22} style={{ marginBottom: 5 }} />
            <Skeleton width={240} height={11} />
          </div>
          <Skeleton width={36} height={36} borderRadius={8} />
        </header>

        <main className="rr-main">
          {/* Sponsor skeleton */}
          <div className="gc-rest" style={{ padding: 24, borderRadius: 14 }}>
            <div style={{ display: 'flex', gap: 20, alignItems: 'center' }}>
              <Skeleton width={56} height={56} borderRadius={14} />
              <div style={{ flex: 1 }}>
                <Skeleton width={160} height={16} style={{ marginBottom: 8 }} />
                <Skeleton width={200} height={12} />
              </div>
            </div>
          </div>

          {/* Stats skeleton */}
          <div className="stats-grid" style={{ marginTop: 12 }}>
            {[...Array(3)].map((_, i) => (
              <div key={i} className="gc-rest">
                <div style={{ padding: 20 }}>
                  <Skeleton width={26} height={26} borderRadius={6} style={{ marginBottom: 14 }} />
                  <Skeleton width={48} height={28} style={{ marginBottom: 6 }} />
                  <Skeleton width={100} height={9} />
                </div>
              </div>
            ))}
          </div>

          {/* Tree skeleton */}
          <div className="gc-rest" style={{ padding: 24, borderRadius: 14 }}>
            <Skeleton width={150} height={14} style={{ marginBottom: 24 }} />
            {[...Array(4)].map((_, i) => (
              <div key={i} style={{ display: 'flex', gap: 16, marginBottom: 16, marginLeft: i * 20 }}>
                <Skeleton width={32} height={32} borderRadius={8} />
                <div style={{ flex: 1 }}>
                  <Skeleton width="40%" height={12} style={{ marginBottom: 6 }} />
                  <Skeleton width="60%" height={10} />
                </div>
              </div>
            ))}
          </div>
        </main>
      </div>
    </SK>
  )
}

export default function ReferralPage() {
  const { tree, stats, sponsor, loading, error, loadReferralData } = useReferral()

  if (loading) return <ReferralPageSkeleton />

  return (
    <>
      <style>{REFERRAL_CSS}</style>
      <div className="rr-root">
        <header className="rr-header">
          <div>
            <p className="rr-header-breadcrumb">
              <span className="rr-live" />
              Réseau · Parrainage
            </p>
            <h1 className="rr-header-title">Mon réseau de parrainage</h1>
          </div>
          <button
            onClick={loadReferralData}
            className="rr-refresh"
            title="Rafraîchir"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M23 4v6h-6M1 20v-6h6" />
              <path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15" />
            </svg>
          </button>
        </header>

        <main className="rr-main">
          {error ? (
            <div className="rr-error">
              <p className="rr-error-message">{error}</p>
              <button onClick={loadReferralData} className="rr-error-retry">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M23 4v6h-6M1 20v-6h6" />
                  <path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15" />
                </svg>
                Réessayer
              </button>
            </div>
          ) : (
            <div className="rr-content">
              {/* Info parrain */}
              <GlowCard color="subtle">
                <SponsorInfo sponsor={sponsor} />
              </GlowCard>

              {/* Statistiques */}
              <div className="stats-grid">
                <GlowCard color="violet">
                  <div className="rr-stat">
                    <span className="rr-stat-icon">👥</span>
                    <div className="rr-stat-value">{stats?.counts?.level1 || 0}</div>
                    <div className="rr-stat-label">Filleuls directs</div>
                  </div>
                </GlowCard>
                <GlowCard color="blue">
                  <div className="rr-stat">
                    <span className="rr-stat-icon">🌳</span>
                    <div className="rr-stat-value">{stats?.counts?.level2 || 0}</div>
                    <div className="rr-stat-label">Filleuls indirects</div>
                  </div>
                </GlowCard>
                <GlowCard color="orange">
                  <div className="rr-stat">
                    <span className="rr-stat-icon">📊</span>
                    <div className="rr-stat-value">{stats?.counts?.total || 0}</div>
                    <div className="rr-stat-label">Total réseau</div>
                  </div>
                </GlowCard>
              </div>

              {/* Arbre de parrainage */}
              <GlowCard color="subtle" className="rr-tree-card">
                <div className="rr-tree-header">
                  <h2 className="rr-tree-title">Arbre de parrainage</h2>
                  <span className="rr-tree-badge">Niveaux 1–3</span>
                </div>
                <div className="rr-tree-container">
                  <ReferralTree tree={tree} />
                </div>
              </GlowCard>
            </div>
          )}
        </main>
      </div>
    </>
  )
}

const REFERRAL_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=Bricolage+Grotesque:opsz,wght@12..96,400;500;600;700;800&display=swap');

  @property --gc-angle { syntax: '<angle>'; initial-value: 0deg; inherits: false; }

  @keyframes gc-spin { to { --gc-angle: 360deg; } }
  @keyframes fade-up { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
  @keyframes pulse-dot { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:.3;transform:scale(.55)} }

  * { box-sizing: border-box; margin: 0; padding: 0; }

  .rr-root {
    font-family: 'Bricolage Grotesque', sans-serif;
    min-height: 100vh;
    background: #080610;
    color: #fff;
    background-image:
      linear-gradient(rgba(108,63,200,0.022) 1px, transparent 1px),
      linear-gradient(90deg, rgba(108,63,200,0.022) 1px, transparent 1px);
    background-size: 40px 40px;
    overflow-x: hidden;
  }

  /* ══ GLOW CARD (copié du dashboard) ════════════════════════════════ */
  .gc-base { position: relative; border-radius: 14px; cursor: pointer; }
  .gc-rest { border: 1px solid rgba(255,255,255,0.08); transition: border-color 0.2s; }
  .gc-hover { padding: 1px; border: none; }
  .gc-hover::after {
    content: ''; position: absolute; inset: 0;
    border-radius: inherit;
    animation: gc-spin 3s linear infinite;
    z-index: 0;
    border-radius: inherit;
  }
  .gc-hover.gc-violet::after { background: conic-gradient(from var(--gc-angle), #6C3FC8 0%, #2B6FE8 28%, #6C3FC8 55%, transparent 68%); }
  .gc-hover.gc-blue::after   { background: conic-gradient(from var(--gc-angle), #2B6FE8 0%, #00D4FF 28%, #2B6FE8 55%, transparent 68%); }
  .gc-hover.gc-orange::after { background: conic-gradient(from var(--gc-angle), #F97316 0%, #FBBF24 28%, #F97316 55%, transparent 68%); }
  .gc-hover.gc-subtle::after { background: conic-gradient(from var(--gc-angle), rgba(108,63,200,.5) 0%, rgba(43,111,232,.28) 35%, rgba(108,63,200,.5) 55%, transparent 70%); }

  .gc-hover::before {
    content: ''; position: absolute; inset: -1px;
    border-radius: inherit;
    filter: blur(10px); opacity: 0.09; z-index: -1;
    animation: gc-spin 3s linear infinite;
  }
  .gc-hover.gc-violet::before { background: conic-gradient(from var(--gc-angle), #6C3FC8, #2B6FE8, transparent); }
  .gc-hover.gc-blue::before   { background: conic-gradient(from var(--gc-angle), #2B6FE8, #00D4FF, transparent); }
  .gc-hover.gc-orange::before { background: conic-gradient(from var(--gc-angle), #F97316, #FBBF24, transparent); }
  .gc-hover.gc-subtle::before { background: conic-gradient(from var(--gc-angle), rgba(108,63,200,.4), rgba(43,111,232,.2), transparent); }

  .gc-hover > * { position: relative; z-index: 1; }

  /* Header */
  .rr-header {
    max-width: 1280px;
    margin: 0 auto;
    padding: 34px 28px 0;
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    animation: fade-up 0.4s ease;
  }

  .rr-header-breadcrumb {
    font-size: 11.5px;
    color: rgba(255,255,255,0.26);
    margin-bottom: 5px;
    display: flex;
    align-items: center;
    gap: 7px;
    letter-spacing: 0.02em;
  }

  .rr-live {
    display: inline-block;
    width: 6px;
    height: 6px;
    background: #6C3FC8;
    border-radius: 50%;
    box-shadow: 0 0 6px rgba(108,63,200,0.8);
    animation: pulse-dot 2s ease infinite;
  }

  .rr-header-title {
    font-size: 25px;
    font-weight: 800;
    color: #fff;
    letter-spacing: -0.035em;
    line-height: 1;
  }

  .rr-refresh {
    width: 40px;
    height: 40px;
    background: rgba(255,255,255,0.04);
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 10px;
    color: rgba(255,255,255,0.45);
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.2s;
  }
  .rr-refresh:hover {
    background: rgba(255,255,255,0.08);
    color: #fff;
    border-color: rgba(255,255,255,0.12);
  }

  /* Main */
  .rr-main {
    max-width: 1280px;
    margin: 0 auto;
    padding: 18px 28px 34px;
  }

  .rr-content { display: flex; flex-direction: column; gap: 12px; }

  /* Stats grid */
  .stats-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 10px;
    margin: 12px 0;
  }

  .rr-stat {
    background: #0C0918;
    border-radius: 13px;
    padding: 20px;
    height: 100%;
    position: relative;
    overflow: hidden;
    animation: fade-up 0.4s ease both;
  }

  .rr-stat::before {
    content: '';
    position: absolute;
    top: 0;
    right: 0;
    width: 60px;
    height: 60px;
    background: radial-gradient(circle at top right, var(--accent), transparent 70%);
    opacity: 0.06;
    pointer-events: none;
  }

  .rr-stat-icon {
    font-size: 24px;
    margin-bottom: 14px;
    display: block;
    opacity: 0.6;
  }

  .rr-stat-value {
    font-size: 34px;
    font-weight: 800;
    color: #fff;
    letter-spacing: -0.04em;
    line-height: 1;
    margin-bottom: 6px;
  }

  .rr-stat-label {
    font-size: 10.5px;
    color: rgba(255,255,255,0.22);
    font-weight: 500;
    letter-spacing: 0.07em;
    text-transform: uppercase;
  }

  /* Tree card */
  .rr-tree-card {
    margin-top: 6px;
  }

  .rr-tree-header {
    background: #0C0918;
    border-radius: 13px;
    padding: 20px 24px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-bottom: 1px solid rgba(255,255,255,0.04);
  }

  .rr-tree-title {
    font-size: 15px;
    font-weight: 700;
    color: #fff;
    letter-spacing: -0.01em;
  }

  .rr-tree-badge {
    font-size: 9.5px;
    font-weight: 700;
    font-family: 'Space Mono', monospace;
    letter-spacing: 0.06em;
    color: rgba(255,255,255,0.25);
    background: rgba(255,255,255,0.04);
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 4px;
    padding: 3px 8px;
  }

  .rr-tree-container {
    background: #0C0918;
    border-radius: 0 0 13px 13px;
    padding: 8px 24px 24px;
  }

  /* Error state */
  .rr-error {
    background: #0C0918;
    border: 1px solid rgba(239,68,68,0.2);
    border-radius: 14px;
    padding: 40px;
    text-align: center;
    animation: fade-up 0.4s ease;
  }

  .rr-error-message {
    font-size: 13px;
    color: rgba(239,68,68,0.6);
    font-family: 'Space Mono', monospace;
    margin-bottom: 20px;
  }

  .rr-error-retry {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 8px 18px;
    background: rgba(108,63,200,0.12);
    border: 1px solid rgba(108,63,200,0.25);
    border-radius: 8px;
    color: #A78BFA;
    font-size: 11px;
    font-family: 'Space Mono', monospace;
    cursor: pointer;
    transition: all 0.2s;
  }
  .rr-error-retry:hover {
    background: rgba(108,63,200,0.2);
    color: #fff;
  }

  /* Responsive */
  @media (max-width: 1024px) {
    .stats-grid { grid-template-columns: repeat(2, 1fr); }
  }
  @media (max-width: 640px) {
    .rr-header { padding: 24px 16px 0; }
    .rr-main { padding: 18px 16px; }
    .stats-grid { grid-template-columns: 1fr; }
    .rr-tree-header { flex-direction: column; align-items: flex-start; gap: 8px; }
  }
`