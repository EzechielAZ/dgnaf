import React, { useState } from 'react'
import { useReferral } from '../hooks/useReferral'
import ReferralTree from '../components/ReferralTree'
import SponsorInfo from '../components/SponsorInfo'
import Skeleton, { SkeletonTheme } from 'react-loading-skeleton'
import 'react-loading-skeleton/dist/skeleton.css'

// ─── Skeleton wrapper ─────────────────────────────────────────────────────────
const SK = ({ children }) => (
  <SkeletonTheme baseColor="#100D20" highlightColor="#1C1735" borderRadius={6} duration={1.5}>
    {children}
  </SkeletonTheme>
)

// ─── Icons ────────────────────────────────────────────────────────────────────
const IconRefresh = ({ size = 15 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
    <path d="M23 4v6h-6M1 20v-6h6"/>
    <path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15"/>
  </svg>
)

const IconUsers = ({ size = 12 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
    <circle cx="9" cy="7" r="4"/>
    <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
    <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
  </svg>
)

const IconTree = ({ size = 12 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M12 22V12M12 12C12 7 7 4 3 6M12 12C12 7 17 4 21 6"/>
    <path d="M12 17C12 13 8 11 5 12M12 17C12 13 16 11 19 12"/>
  </svg>
)

const IconNetwork = ({ size = 12 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="5" r="3"/><circle cx="5" cy="19" r="3"/><circle cx="19" cy="19" r="3"/>
    <path d="M12 8v3M8.5 17.5L12 11M15.5 17.5L12 11"/>
  </svg>
)

const IconAlertCircle = ({ size = 13 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="10"/>
    <line x1="12" y1="8" x2="12" y2="12"/>
    <line x1="12" y1="16" x2="12.01" y2="16"/>
  </svg>
)

// ─── Stat strip ───────────────────────────────────────────────────────────────
const StatStrip = ({ items }) => (
  <div className="rr-strip">
    {items.map((item, i) => (
      <div key={i} className="rr-strip-item" style={{ '--a': item.accent }}>
        <div className="rr-strip-icon-wrap" style={{ '--ib': item.iconBg, '--ic': item.accent }}>
          {item.icon}
        </div>
        <span className="rr-strip-value">{item.value}</span>
        <span className="rr-strip-label">{item.label}</span>
      </div>
    ))}
  </div>
)

// ─── Skeleton ─────────────────────────────────────────────────────────────────
function ReferralPageSkeleton() {
  return (
    <SK>
      <div className="rr-root">
        <header className="rr-header">
          <div>
            <Skeleton width={160} height={11} style={{ marginBottom: 6 }} />
            <Skeleton width={260} height={22} />
          </div>
          <Skeleton width={40} height={40} borderRadius={10} />
        </header>

        <main className="rr-main">
          {/* Sponsor card */}
          <div style={{ borderRadius: 16, overflow: 'hidden', border: '1px solid rgba(255,255,255,0.07)' }}>
            <div style={{ padding: '14px 18px 12px', background: 'rgba(12,9,24,0.9)' }}>
              <Skeleton width={100} height={10} />
            </div>
            <div style={{ padding: '18px 20px', background: '#0A0714', display: 'flex', gap: 16, alignItems: 'center' }}>
              <Skeleton width={48} height={48} borderRadius={12} />
              <div style={{ flex: 1 }}>
                <Skeleton width={150} height={15} style={{ marginBottom: 7 }} />
                <Skeleton width={200} height={10} />
              </div>
            </div>
          </div>

          {/* Stats strip */}
          <div style={{ borderRadius: 16, overflow: 'hidden', border: '1px solid rgba(255,255,255,0.07)', marginTop: 12 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', background: '#0A0714' }}>
              {[...Array(3)].map((_, i) => (
                <div key={i} style={{ padding: '18px 20px', borderRight: i < 2 ? '1px solid rgba(255,255,255,0.04)' : 'none' }}>
                  <Skeleton width={28} height={28} borderRadius={7} style={{ marginBottom: 12 }} />
                  <Skeleton width={44} height={24} style={{ marginBottom: 6 }} />
                  <Skeleton width={90} height={9} />
                </div>
              ))}
            </div>
          </div>

          {/* Tree card */}
          <div style={{ borderRadius: 16, overflow: 'hidden', border: '1px solid rgba(255,255,255,0.07)', marginTop: 12 }}>
            <div style={{ padding: '14px 18px 12px', background: 'rgba(12,9,24,0.9)' }}>
              <Skeleton width={160} height={13} />
            </div>
            <div style={{ padding: '8px 20px 20px', background: '#0A0714' }}>
              {[...Array(4)].map((_, i) => (
                <div key={i} style={{ display: 'flex', gap: 14, marginBottom: 14, marginLeft: i * 18, paddingTop: 10 }}>
                  <Skeleton width={32} height={32} borderRadius={8} />
                  <div style={{ flex: 1 }}>
                    <Skeleton width="38%" height={12} style={{ marginBottom: 5 }} />
                    <Skeleton width="55%" height={9} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </main>
      </div>
    </SK>
  )
}

// ─── ReferralPage ─────────────────────────────────────────────────────────────
export default function ReferralPage() {
  const { tree, stats, sponsor, loading, error, loadReferralData } = useReferral()

  if (loading) return <ReferralPageSkeleton />

  return (
    <>
      <style>{CSS}</style>
      <div className="rr-root">

        {/* ── Header ── */}
        <header className="rr-header">
          <div>
            <p className="rr-breadcrumb">
              <span className="rr-live" />
              Réseau · Parrainage
            </p>
            <h1 className="rr-title">Mon réseau de parrainage</h1>
          </div>
          <button className="rr-refresh" onClick={loadReferralData} title="Rafraîchir">
            <IconRefresh />
          </button>
        </header>

        <main className="rr-main">
          {error ? (
            /* ── Error state ── */
            <div className="rr-error-card">
              <div className="rr-error-icon"><IconAlertCircle size={18} /></div>
              <p className="rr-error-msg">{error}</p>
              <button className="rr-error-retry" onClick={loadReferralData}>
                <IconRefresh size={12} /> Réessayer
              </button>
            </div>
          ) : (
            <div className="rr-content">

              {/* ── Sponsor ── */}
              <div className="rr-card rr-card--sponsor">
                <div className="rr-card-header">
                  <div className="rr-card-header-left">
                    <div className="rr-card-tag" style={{ '--ct': '#A78BFA', '--cb': 'rgba(167,139,250,0.1)' }}>
                      <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
                      </svg>
                      Parrain
                    </div>
                    <h2 className="rr-card-title">Mon parrain</h2>
                  </div>
                  <div className="rr-lock-badge rr-lock-badge--ok">
                    <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <path d="M5 13l4 4L19 7"/>
                    </svg>
                    Lien actif
                  </div>
                </div>
                <div className="rr-card-body">
                  <SponsorInfo sponsor={sponsor} />
                </div>
              </div>

              {/* ── Stats ── */}
              <div className="rr-card rr-card--stats">
                <div className="rr-card-header">
                  <div className="rr-card-header-left">
                    <div className="rr-card-tag" style={{ '--ct': '#34D399', '--cb': 'rgba(52,211,153,0.1)' }}>
                      <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
                      </svg>
                      Réseau
                    </div>
                    <h2 className="rr-card-title">Statistiques</h2>
                  </div>
                  <div className="rr-lock-badge rr-lock-badge--ok">
                    <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <path d="M5 13l4 4L19 7"/>
                    </svg>
                    Temps réel
                  </div>
                </div>
                <StatStrip items={[
                  {
                    label:   'Filleuls directs',
                    value:   stats?.counts?.level1 ?? 0,
                    accent:  '#A78BFA',
                    iconBg:  'rgba(167,139,250,0.08)',
                    icon:    <IconUsers size={13} />,
                  },
                  {
                    label:   'Filleuls indirects',
                    value:   stats?.counts?.level2 ?? 0,
                    accent:  '#2B6FE8',
                    iconBg:  'rgba(43,111,232,0.08)',
                    icon:    <IconTree size={13} />,
                  },
                  {
                    label:   'Total réseau',
                    value:   stats?.counts?.total ?? 0,
                    accent:  '#34D399',
                    iconBg:  'rgba(52,211,153,0.08)',
                    icon:    <IconNetwork size={13} />,
                  },
                ]} />
              </div>

              {/* ── Arbre ── */}
              <div className="rr-card rr-card--tree">
                <div className="rr-card-header">
                  <div className="rr-card-header-left">
                    <div className="rr-card-tag" style={{ '--ct': '#60A5FA', '--cb': 'rgba(96,165,250,0.1)' }}>
                      <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <line x1="6" y1="3" x2="6" y2="15"/><circle cx="18" cy="6" r="3"/>
                        <circle cx="6"  cy="18" r="3"/><path d="M18 9a9 9 0 01-9 9"/>
                      </svg>
                      Arbre
                    </div>
                    <h2 className="rr-card-title">Arbre de parrainage</h2>
                  </div>
                  <span className="rr-level-badge">Niveaux 1–2</span>
                </div>
                <div className="rr-tree-body">
                  <ReferralTree tree={tree} />
                </div>
              </div>

            </div>
          )}
        </main>
      </div>
    </>
  )
}

// ─── CSS ──────────────────────────────────────────────────────────────────────
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=Bricolage+Grotesque:opsz,wght@12..96,400;500;600;700;800&display=swap');

  @keyframes rr-up   { from{opacity:0;transform:translateY(6px)} to{opacity:1;transform:translateY(0)} }
  @keyframes rr-spin { to{transform:rotate(360deg)} }
  @keyframes rr-pulse { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:.3;transform:scale(.55)} }

  /* ── Root ── */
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

  /* ── Header ── */
  .rr-header {
    max-width: 1280px;
    margin: 0 auto;
    padding: 34px 28px 0;
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    animation: rr-up 0.35s ease both;
  }

  .rr-breadcrumb {
    font-size: 11px;
    font-family: 'Space Mono', monospace;
    color: rgba(255,255,255,0.22);
    letter-spacing: 0.05em;
    margin-bottom: 6px;
    display: flex;
    align-items: center;
    gap: 7px;
    text-transform: uppercase;
  }

  .rr-live {
    display: inline-block;
    width: 6px; height: 6px;
    background: #6C3FC8;
    border-radius: 50%;
    box-shadow: 0 0 6px rgba(108,63,200,0.8);
    animation: rr-pulse 2s ease infinite;
  }

  .rr-title {
    font-size: 26px;
    font-weight: 800;
    color: #fff;
    letter-spacing: -0.035em;
    line-height: 1;
  }

  .rr-refresh {
    width: 40px; height: 40px;
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 10px;
    color: rgba(255,255,255,0.35);
    cursor: pointer;
    display: flex; align-items: center; justify-content: center;
    transition: all 0.2s;
    flex-shrink: 0;
  }
  .rr-refresh:hover {
    background: rgba(255,255,255,0.07);
    color: #fff;
    border-color: rgba(255,255,255,0.12);
  }
  .rr-refresh:active svg {
    animation: rr-spin 0.6s linear;
  }

  /* ── Main ── */
  .rr-main {
    max-width: 1280px;
    margin: 0 auto;
    padding: 18px 28px 40px;
  }

  .rr-content {
    display: flex;
    flex-direction: column;
    gap: 12px;
    animation: rr-up 0.35s ease both;
  }

  /* ── Cards (même traitement que ws-card) ── */
  .rr-card {
    border-radius: 16px;
    overflow: hidden;
    border: 1px solid rgba(255,255,255,0.07);
    transition: border-color 0.25s;
  }

  .rr-card--sponsor { border-color: rgba(167,139,250,0.15); }
  .rr-card--stats   { border-color: rgba(52,211,153,0.13);  }
  .rr-card--tree    { border-color: rgba(96,165,250,0.13);  }

  .rr-card:hover { border-color: rgba(255,255,255,0.12); }

  .rr-card-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 14px 18px 12px;
    background: rgba(12,9,24,0.9);
    border-bottom: 1px solid rgba(255,255,255,0.04);
    gap: 10px;
    flex-wrap: wrap;
  }

  .rr-card-header-left {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .rr-card-tag {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-size: 9px;
    font-weight: 700;
    font-family: 'Space Mono', monospace;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--ct);
    background: var(--cb);
    border: 1px solid color-mix(in srgb, var(--ct) 25%, transparent);
    border-radius: 4px;
    padding: 3px 7px;
    flex-shrink: 0;
  }

  .rr-card-title {
    font-size: 14px;
    font-weight: 800;
    color: #fff;
    letter-spacing: -0.025em;
    line-height: 1;
  }

  .rr-card-body {
    background: #0A0714;
    padding: 18px 20px;
  }

  /* ── Lock / status badges ── */
  .rr-lock-badge {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    font-size: 10px;
    font-weight: 600;
    font-family: 'Space Mono', monospace;
    letter-spacing: 0.04em;
    padding: 4px 10px;
    border-radius: 100px;
    white-space: nowrap;
    flex-shrink: 0;
  }

  .rr-lock-badge--ok {
    color: #34D399;
    background: rgba(52,211,153,0.07);
    border: 1px solid rgba(52,211,153,0.15);
  }

  .rr-level-badge {
    font-size: 9.5px;
    font-weight: 700;
    font-family: 'Space Mono', monospace;
    letter-spacing: 0.06em;
    color: rgba(255,255,255,0.25);
    background: rgba(255,255,255,0.04);
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 4px;
    padding: 3px 8px;
    flex-shrink: 0;
  }

  /* ── Stat strip (variante verticale) ── */
  .rr-strip {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    background: #0A0714;
  }

  .rr-strip-item {
    padding: 20px 18px;
    position: relative;
    overflow: hidden;
  }

  .rr-strip-item:not(:last-child) {
    border-right: 1px solid rgba(255,255,255,0.04);
  }

  .rr-strip-item::after {
    content: '';
    position: absolute;
    top: 0; left: 0;
    width: 100%; height: 2px;
    background: var(--a);
    opacity: 0.22;
  }

  .rr-strip-icon-wrap {
    width: 30px; height: 30px;
    border-radius: 7px;
    background: var(--ib);
    border: 1px solid color-mix(in srgb, var(--ic) 18%, transparent);
    color: var(--ic);
    display: flex; align-items: center; justify-content: center;
    margin-bottom: 14px;
  }

  .rr-strip-value {
    display: block;
    font-size: clamp(26px, 3.5vw, 36px);
    font-weight: 800;
    color: var(--a);
    letter-spacing: -0.045em;
    line-height: 1;
    margin-bottom: 7px;
  }

  .rr-strip-label {
    display: block;
    font-size: 9.5px;
    font-weight: 600;
    font-family: 'Space Mono', monospace;
    letter-spacing: 0.07em;
    text-transform: uppercase;
    color: rgba(255,255,255,0.22);
  }

  /* ── Tree body ── */
  .rr-tree-body {
    background: #0A0714;
    padding: 8px 20px 24px;
  }

  /* ── Error card ── */
  .rr-error-card {
    background: #0C0918;
    border: 1px solid rgba(248,113,113,0.15);
    border-radius: 16px;
    padding: 48px 32px;
    text-align: center;
    animation: rr-up 0.35s ease;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 14px;
  }

  .rr-error-icon {
    width: 40px; height: 40px;
    background: rgba(248,113,113,0.07);
    border: 1px solid rgba(248,113,113,0.15);
    border-radius: 10px;
    color: rgba(248,113,113,0.7);
    display: flex; align-items: center; justify-content: center;
  }

  .rr-error-msg {
    font-size: 12px;
    font-family: 'Space Mono', monospace;
    color: rgba(248,113,113,0.55);
    max-width: 320px;
    line-height: 1.6;
  }

  .rr-error-retry {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    padding: 9px 18px;
    background: rgba(108,63,200,0.07);
    border: 1px solid rgba(108,63,200,0.2);
    border-radius: 8px;
    font-family: 'Space Mono', monospace;
    font-size: 11px;
    font-weight: 700;
    color: #A78BFA;
    cursor: pointer;
    transition: all 0.18s;
    letter-spacing: 0.04em;
  }
  .rr-error-retry:hover {
    background: rgba(108,63,200,0.14);
    border-color: rgba(108,63,200,0.35);
    color: #fff;
  }

  /* ── Responsive ── */
  @media (max-width: 768px) {
    .rr-header { padding: 24px 16px 0; }
    .rr-main   { padding: 16px 16px 32px; }
    .rr-strip  { grid-template-columns: 1fr; }
    .rr-strip-item:not(:last-child) {
      border-right: none;
      border-bottom: 1px solid rgba(255,255,255,0.04);
    }
    .rr-strip-item::after { width: 2px; height: 100%; top: 0; left: 0; }
    .rr-title { font-size: 21px; }
  }

  @media (max-width: 480px) {
    .rr-card-header { padding: 12px 14px 10px; }
    .rr-card-body   { padding: 14px; }
    .rr-strip-item  { padding: 16px 14px; }
    .rr-tree-body   { padding: 8px 14px 20px; }
  }
`