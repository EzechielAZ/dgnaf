import React from 'react'
import { useReferral } from '../hooks/useReferral'
import ReferralTree from '../components/ReferralTree'
import SponsorInfo from '../components/SponsorInfo'
import Skeleton, { SkeletonTheme } from 'react-loading-skeleton'
import 'react-loading-skeleton/dist/skeleton.css'

// ─── Skeleton wrapper ─────────────────────────────────────────────────────────
const SK = ({ children }) => (
  <SkeletonTheme baseColor="#E8E5F0" highlightColor="#F5F3FA" borderRadius={6} duration={1.5}>
    {children}
  </SkeletonTheme>
)

// ─── Icons ────────────────────────────────────────────────────────────────────
const svgProps = {
  fill: 'none',
  stroke: 'currentColor',
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
}

const IconRefresh = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" strokeWidth="2" {...svgProps}>
    <path d="M23 4v6h-6M1 20v-6h6" />
    <path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15" />
  </svg>
)

const IconUsers = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" strokeWidth="2" {...svgProps}>
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </svg>
)

const IconTree = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" strokeWidth="2" {...svgProps}>
    <path d="M12 22V12M12 12C12 7 7 4 3 6M12 12C12 7 17 4 21 6" />
    <path d="M12 17C12 13 8 11 5 12M12 17C12 13 16 11 19 12" />
  </svg>
)

const IconNetwork = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" strokeWidth="2" {...svgProps}>
    <circle cx="12" cy="5" r="3" /><circle cx="5" cy="19" r="3" /><circle cx="19" cy="19" r="3" />
    <path d="M12 8v3M8.5 17.5L12 11M15.5 17.5L12 11" />
  </svg>
)

const IconAlertCircle = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" strokeWidth="2" {...svgProps}>
    <circle cx="12" cy="12" r="10" />
    <line x1="12" y1="8" x2="12" y2="12" />
    <line x1="12" y1="16" x2="12.01" y2="16" />
  </svg>
)

const IconHeart = ({ size = 17 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" strokeWidth="2" {...svgProps}>
    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
  </svg>
)

const IconActivity = ({ size = 17 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" strokeWidth="2" {...svgProps}>
    <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
  </svg>
)

const IconBranch = ({ size = 17 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" strokeWidth="2" {...svgProps}>
    <line x1="6" y1="3" x2="6" y2="15" /><circle cx="18" cy="6" r="3" />
    <circle cx="6" cy="18" r="3" /><path d="M18 9a9 9 0 01-9 9" />
  </svg>
)

const IconCheck = ({ size = 12 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" strokeWidth="2.5" {...svgProps}>
    <path d="M5 13l4 4L19 7" />
  </svg>
)

// ─── Stat strip ───────────────────────────────────────────────────────────────
const StatStrip = ({ items }) => (
  <div className="rr-strip">
    {items.map((item) => (
      <div key={item.label} className="rr-strip-item">
        <span className="rr-strip-icon">{item.icon}</span>
        <span className="rr-strip-value">{item.value}</span>
        <span className="rr-strip-label">{item.label}</span>
      </div>
    ))}
  </div>
)

// ─── Card ─────────────────────────────────────────────────────────────────────
const Card = ({ icon, title, badge, children, bodyClass = 'rr-card-body' }) => (
  <section className="rr-card" aria-label={title}>
    <header className="rr-card-header">
      <div className="rr-card-header-left">
        <span className="rr-card-icon">{icon}</span>
        <h2 className="rr-card-title">{title}</h2>
      </div>
      {badge}
    </header>
    <div className={bodyClass}>{children}</div>
  </section>
)

// ─── Skeleton ─────────────────────────────────────────────────────────────────
function ReferralPageSkeleton() {
  return (
    <SK>
      <style>{CSS}</style>
      <div className="rr-root" role="status" aria-live="polite">
        <span className="rr-sr">Chargement du réseau…</span>

        <header className="rr-container rr-header">
          <Skeleton width={260} height={26} />
          <Skeleton width={40} height={40} borderRadius={12} />
        </header>

        <main className="rr-container rr-main">
          <div className="rr-content">
            {/* Parrain */}
            <div className="rr-card">
              <div className="rr-card-header">
                <Skeleton width={130} height={16} />
              </div>
              <div className="rr-card-body rr-sk-sponsor">
                <Skeleton width={48} height={48} borderRadius={12} />
                <div style={{ flex: 1 }}>
                  <Skeleton width={150} height={15} style={{ marginBottom: 7 }} />
                  <Skeleton width={200} height={11} />
                </div>
              </div>
            </div>

            {/* Stats */}
            <div className="rr-card">
              <div className="rr-card-header">
                <Skeleton width={110} height={16} />
              </div>
              <div className="rr-strip">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="rr-strip-item">
                    <Skeleton width={30} height={30} borderRadius={9} style={{ marginBottom: 14 }} />
                    <Skeleton width={48} height={28} style={{ marginBottom: 8 }} />
                    <Skeleton width={96} height={11} />
                  </div>
                ))}
              </div>
            </div>

            {/* Arbre */}
            <div className="rr-card">
              <div className="rr-card-header">
                <Skeleton width={160} height={16} />
              </div>
              <div className="rr-tree-body">
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className="rr-sk-node" style={{ marginLeft: i * 18 }}>
                    <Skeleton width={32} height={32} borderRadius={9} />
                    <div style={{ flex: 1 }}>
                      <Skeleton width="38%" height={12} style={{ marginBottom: 5 }} />
                      <Skeleton width="55%" height={10} />
                    </div>
                  </div>
                ))}
              </div>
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

  /* N'affiche la carte parrain que s'il y a réellement un parrain lié.
     Un membre déjà inscrit n'a pas à voir « aucun parrain, utilisez un lien ». */
  const hasSponsor = !!(sponsor?.id || sponsor?.nom)

  return (
    <>
      <style>{CSS}</style>
      <div className="rr-root">

        {/* ── Header ── */}
        <header className="rr-container rr-header">
          <h1 className="rr-title">Mon réseau de partenaires</h1>
          <button
            type="button"
            className="rr-refresh"
            onClick={loadReferralData}
            title="Actualiser"
            aria-label="Actualiser le réseau"
          >
            <IconRefresh />
          </button>
        </header>

        <main className="rr-container rr-main">
          {error ? (
            /* ── Erreur ── */
            <div className="rr-state" role="alert">
              <span className="rr-state-icon"><IconAlertCircle /></span>
              <h2 className="rr-state-title">Impossible de charger votre réseau</h2>
              <p className="rr-state-text">{typeof error === 'string' ? error : 'Vérifiez votre connexion, puis réessayez.'}</p>
              <button type="button" className="rr-btn rr-btn--primary" onClick={loadReferralData}>
                Réessayer
              </button>
            </div>
          ) : (
            <div className="rr-content">

              {/* ── Parrain (masqué s'il n'y en a pas) ── */}
              {hasSponsor && (
                <Card
                  icon={<IconHeart />}
                  title="Mon parrain"
                  badge={<span className="rr-badge rr-badge--ok"><IconCheck />Lien actif</span>}
                >
                  <SponsorInfo sponsor={sponsor} />
                </Card>
              )}

              {/* ── Statistiques ── */}
              <Card
                icon={<IconActivity />}
                title="Statistiques"
                badge={<span className="rr-badge rr-badge--ok"><IconCheck />Temps réel</span>}
                bodyClass="rr-card-flush"
              >
                <StatStrip items={[
                  { label: 'Filleuls directs',   value: stats?.counts?.level1 ?? 0, icon: <IconUsers /> },
                  { label: 'Filleuls indirects', value: stats?.counts?.level2 ?? 0, icon: <IconTree /> },
                  { label: 'Total réseau',       value: stats?.counts?.total  ?? 0, icon: <IconNetwork /> },
                ]} />
              </Card>

              {/* ── Arbre ── */}
              <Card
                icon={<IconBranch />}
                title="Arbre relationnel"
                badge={<span className="rr-badge">Niveaux 1–2</span>}
                bodyClass="rr-tree-body"
              >
                <ReferralTree tree={tree} />
              </Card>

            </div>
          )}
        </main>
      </div>
    </>
  )
}

// ─── CSS ──────────────────────────────────────────────────────────────────────
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wdth,wght@12..96,75..100,400..800&display=swap');

  .rr-root {
    --vx-ink: #140E2B;
    --vx-text-2: #52525B;
    --vx-text-3: #A1A1AA;
    --vx-line: #E4E4E7;
    --vx-line-2: #D4D4D8;
    --vx-fill: #F4F4F5;
    --vx-card: #FFFFFF;
    --vx-ok: #0F7A4D;
    --vx-ok-soft: #E7F6EE;
    --vx-ok-line: #C7E8D4;

    --vx-night: #0F0826;
    --vx-night-2: #1d1140;
    --vx-night-3: #2A1A5E;

    --rr-pad: clamp(16px, 4vw, 40px);
    min-height: 100%;
    background: #F3F0FA;
    font-family: 'Bricolage Grotesque', system-ui, -apple-system, sans-serif;
    color: var(--vx-ink);
    overflow-x: hidden;
    -webkit-font-smoothing: antialiased;
  }

  .rr-container {
    max-width: 1280px;
    margin: 0 auto;
    padding-inline: var(--rr-pad);
  }
  .rr-sr {
    position: absolute;
    width: 1px; height: 1px;
    margin: -1px; padding: 0;
    overflow: hidden;
    clip: rect(0 0 0 0);
    white-space: nowrap;
    border: 0;
  }

  @keyframes rr-fade { from { opacity: 0; } to { opacity: 1; } }
  @keyframes rr-spin { to { transform: rotate(360deg); } }

  /* ── En-tête ── */
  .rr-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding-top: 28px;
  }
  .rr-title {
    margin: 0;
    font-family: 'Bricolage Grotesque', system-ui, -apple-system, sans-serif;
    font-size: 24px;
    font-weight: 800;
    font-stretch: 85%;
    letter-spacing: -0.02em;
    line-height: 1.15;
    color: var(--vx-ink);
  }
  .rr-refresh {
    width: 40px;
    height: 40px;
    flex-shrink: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: var(--vx-card);
    border: 1px solid var(--vx-line);
    border-radius: 12px;
    color: var(--vx-text-2);
    cursor: pointer;
    transition: background 150ms, border-color 150ms, color 150ms, transform 120ms;
  }
  .rr-refresh:hover { background: var(--vx-fill); border-color: var(--vx-line-2); color: var(--vx-ink); }
  .rr-refresh:active { transform: scale(0.96); }
  .rr-refresh:active svg { animation: rr-spin 0.6s linear; }
  .rr-refresh:focus-visible { outline: 2px solid var(--vx-ink); outline-offset: 2px; }

  /* ── Contenu ── */
  .rr-main { padding-top: 24px; padding-bottom: 96px; }
  .rr-content {
    display: flex;
    flex-direction: column;
    gap: 14px;
    animation: rr-fade 200ms ease-out both;
  }

  /* ── Cartes ── */
  .rr-card {
    background: var(--vx-card);
    border: 1px solid var(--vx-line);
    border-radius: 16px;
    overflow: hidden;
    box-shadow: 0 1px 2px rgba(15, 8, 38, 0.04);
  }
  .rr-card-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 10px;
    padding: 14px 18px;
    border-bottom: 1px solid var(--vx-line);
  }
  .rr-card-header-left { display: flex; align-items: center; gap: 12px; min-width: 0; }
  .rr-card-icon {
    flex-shrink: 0;
    width: 34px;
    height: 34px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: var(--vx-ink);
    border: 1px solid rgba(255, 255, 255, 0.12);
    border-radius: 10px;
    color: #FFFFFF;
  }
  .rr-card-title {
    margin: 0;
    font-size: 15px;
    font-weight: 700;
    letter-spacing: -0.012em;
    line-height: 1.2;
  }
  .rr-card-body { padding: 18px 20px; }
  .rr-card-flush { padding: 0; }
  .rr-tree-body { padding: 8px 20px 24px; }

  /* ── Pastilles d'état ── */
  .rr-badge {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    height: 28px;
    padding: 0 11px;
    flex-shrink: 0;
    background: var(--vx-fill);
    border: 1px solid var(--vx-line);
    border-radius: 8px;
    font-size: 12.5px;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    color: var(--vx-text-2);
    white-space: nowrap;
  }
  .rr-badge--ok {
    background: var(--vx-ok-soft);
    border-color: var(--vx-ok-line);
    color: var(--vx-ok);
  }

  /* ── Statistiques ── */
  .rr-strip { display: grid; grid-template-columns: repeat(3, 1fr); }
  .rr-strip-item {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    padding: 20px 18px;
  }
  .rr-strip-item:not(:last-child) { border-right: 1px solid var(--vx-line); }
  .rr-strip-icon {
    width: 30px;
    height: 30px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 14px;
    background: var(--vx-fill);
    border: 1px solid var(--vx-line);
    border-radius: 9px;
    color: var(--vx-ink);
  }
  .rr-strip-value {
    font-size: clamp(26px, 3.5vw, 34px);
    font-weight: 700;
    font-stretch: 75%;
    font-variant-numeric: tabular-nums;
    letter-spacing: -0.035em;
    line-height: 1;
    color: var(--vx-ink);
  }
  .rr-strip-label {
    margin-top: 8px;
    font-size: 12.5px;
    font-weight: 500;
    color: var(--vx-text-2);
  }

  /* ── Squelettes ── */
  .rr-sk-sponsor { display: flex; align-items: center; gap: 16px; }
  .rr-sk-node { display: flex; align-items: center; gap: 14px; padding-top: 12px; }

  /* ── État d'erreur ── */
  .rr-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 72px 24px;
    background: var(--vx-card);
    border: 1px dashed var(--vx-line-2);
    border-radius: 16px;
    text-align: center;
  }
  .rr-state-icon {
    width: 44px;
    height: 44px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 18px;
    background: var(--vx-ink);
    border: 1px solid rgba(255, 255, 255, 0.12);
    border-radius: 12px;
    color: #FFFFFF;
  }
  .rr-state-title { margin: 0; font-size: 16px; font-weight: 700; letter-spacing: -0.014em; }
  .rr-state-text {
    margin: 6px 0 0;
    max-width: 44ch;
    font-size: 14px;
    line-height: 1.55;
    color: var(--vx-text-2);
  }
  .rr-btn {
    height: 38px;
    margin-top: 22px;
    padding: 0 16px;
    border: 1px solid transparent;
    border-radius: 10px;
    font-family: inherit;
    font-size: 13.5px;
    font-weight: 600;
    letter-spacing: -0.005em;
    cursor: pointer;
    transition: background 150ms, transform 120ms;
  }
  .rr-btn:active { transform: scale(0.97); }
  .rr-btn:focus-visible { outline: 2px solid var(--vx-ink); outline-offset: 2px; }
  .rr-btn--primary { background: var(--vx-ink); color: #FFFFFF; }
  .rr-btn--primary:hover { background: #2c2350; }

  /* ── Responsive ── */
  @media (max-width: 768px) {
    .rr-header { padding-top: 20px; }
    .rr-main { padding-top: 18px; padding-bottom: 72px; }
    .rr-title { font-size: 21px; }
    .rr-strip { grid-template-columns: 1fr; }
    .rr-strip-item:not(:last-child) { border-right: 0; border-bottom: 1px solid var(--vx-line); }
  }
  @media (max-width: 480px) {
    .rr-card-header { padding: 12px 14px; }
    .rr-card-body { padding: 14px; }
    .rr-strip-item { padding: 16px 14px; }
    .rr-tree-body { padding: 8px 14px 20px; }
  }

  @media (prefers-reduced-motion: reduce) {
    .rr-content { animation: none; }
    .rr-refresh,
    .rr-btn { transition: none; }
    .rr-refresh:active svg { animation-duration: 2s; }
  }
`