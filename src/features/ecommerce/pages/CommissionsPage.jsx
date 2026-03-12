import Skeleton, { SkeletonTheme } from 'react-loading-skeleton'
import 'react-loading-skeleton/dist/skeleton.css'
import { useProducts } from '../hooks/useProducts'
import CommissionsSummary from '../components/CommissionsSummary'

// ─── SKELETON THEME ───────────────────────────────────────────────────────────
const SK = ({ children }) => (
  <SkeletonTheme baseColor="#100D20" highlightColor="#1C1735" borderRadius={6} duration={1.5}>
    {children}
  </SkeletonTheme>
)

// ─── SVG ICONS ────────────────────────────────────────────────────────────────
const IconRefresh = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
    <path d="M23 4v6h-6M1 20v-6h6"/>
    <path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15"/>
  </svg>
)
const IconError = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2">
    <circle cx="12" cy="12" r="10"/>
    <line x1="12" y1="8" x2="12" y2="12"/>
    <line x1="12" y1="16" x2="12.01" y2="16"/>
  </svg>
)
const IconRetry = () => (
  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polyline points="1 4 1 10 7 10"/>
    <path d="M3.51 15a9 9 0 102.13-9.36L1 10"/>
  </svg>
)

// ─── SKELETON ─────────────────────────────────────────────────────────────────
function CommissionsSkeleton() {
  return (
    <SK>
      <style>{CSS}</style>
      <div className="cp-root">
        <main className="cp-main">

          {/* Top */}
          <div className="cp-top">
            <div>
              <Skeleton width={80} height={9} style={{ marginBottom: 7 }} />
              <Skeleton width={160} height={22} />
            </div>
            <div style={{ paddingTop: 18 }}>
              <Skeleton width={30} height={30} borderRadius={7} />
            </div>
          </div>

          {/* Stat cards */}
          <div className="cp-stats-grid">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="cp-sk-card">
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:14 }}>
                  <Skeleton width={100} height={9} />
                  <Skeleton width={32} height={17} borderRadius={4} />
                </div>
                <Skeleton width="62%" height={30} style={{ marginBottom: 14 }} />
                <Skeleton height={1} borderRadius={2} />
              </div>
            ))}
          </div>

          {/* Table */}
          <div className="cp-sk-table">
            <div className="cp-sk-table-head">
              <Skeleton width={140} height={11} />
              <Skeleton width={40} height={18} borderRadius={4} />
            </div>
            <div className="cp-sk-table-body">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="cp-sk-row">
                  <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                    <Skeleton width={52} height={20} borderRadius={4} />
                    <div>
                      <Skeleton width={160} height={10} style={{ marginBottom: 5 }} />
                      <Skeleton width={72}  height={8} />
                    </div>
                  </div>
                  <Skeleton width={80} height={12} />
                </div>
              ))}
            </div>
          </div>

        </main>
      </div>
    </SK>
  )
}

// ─── COMMISSIONS PAGE ─────────────────────────────────────────────────────────
export default function CommissionsPage() {
  const { commissions, loading, error, loadUserCommissions } = useProducts()

  if (loading) return <CommissionsSkeleton />

  return (
    <>
      <style>{CSS}</style>
      <div className="cp-root">
        <main className="cp-main">

          {/* ── Top ── */}
          <div className="cp-top">
            <div>
              <p className="cp-eyebrow">
                <span className="cp-dot" />
                Revenus
              </p>
              <h1 className="cp-title">Commissions</h1>
            </div>

            <div className="cp-actions">
              <button
                className="cp-refresh"
                onClick={loadUserCommissions}
                title="Rafraîchir"
              >
                <IconRefresh />
              </button>
            </div>
          </div>

          {/* ── Sep ── */}
          <div className="cp-sep" />

          {/* ── Error ── */}
          {error && (
            <div className="cp-error">
              <span className="cp-error-icon"><IconError /></span>
              <p className="cp-error-code">ERR · {error}</p>
              <p className="cp-error-label">Une erreur est survenue lors du chargement des commissions.</p>
              <div className="cp-error-actions">
                <button className="cp-retry" onClick={loadUserCommissions}>
                  <IconRetry />
                  Réessayer
                </button>
              </div>
            </div>
          )}

          {/* ── Content ── */}
          {!error && (
            <div className="cp-content">
              <CommissionsSummary commissions={commissions} />
            </div>
          )}

        </main>
      </div>
    </>
  )
}

// ─── CSS ──────────────────────────────────────────────────────────────────────
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=Bricolage+Grotesque:opsz,wght@12..96,300;400;500;600;700;800&display=swap');

  @keyframes cp-pulse  { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:.3;transform:scale(.55)} }
  @keyframes fade-up   { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  /* ── Root ─────────────────────────────────────────────────── */
  .cp-root {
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

  .cp-main {
    max-width: 1280px;
    margin: 0 auto;
    padding: 34px 28px 64px;
  }

  /* ── Top ──────────────────────────────────────────────────── */
  .cp-top {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    margin-bottom: 16px;
    animation: fade-up 0.35s ease both;
  }

  .cp-eyebrow {
    font-size: 11.5px;
    color: rgba(255,255,255,0.26);
    margin-bottom: 5px;
    display: flex; align-items: center; gap: 7px;
    font-family: 'Space Mono', monospace;
    letter-spacing: 0.02em;
  }

  .cp-dot {
    display: inline-block;
    width: 6px; height: 6px;
    background: #4ADE80; border-radius: 50%;
    box-shadow: 0 0 6px rgba(74,222,128,0.8);
    animation: cp-pulse 2.5s ease infinite;
  }

  .cp-title {
    font-size: 25px; font-weight: 800;
    color: #fff; letter-spacing: -0.035em; line-height: 1;
  }

  /* ── Actions ──────────────────────────────────────────────── */
  .cp-actions {
    display: flex; align-items: center;
    gap: 8px; padding-top: 18px;
  }

  .cp-refresh {
    width: 32px; height: 32px;
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 8px;
    display: flex; align-items: center; justify-content: center;
    cursor: pointer;
    color: rgba(255,255,255,0.28);
    transition: background 0.15s, color 0.15s, border-color 0.15s;
  }
  .cp-refresh:hover {
    background: rgba(255,255,255,0.07);
    color: #fff;
    border-color: rgba(255,255,255,0.12);
  }
  .cp-refresh:active {
    transform: rotate(180deg);
    transition: transform 0.4s ease, background 0.15s, color 0.15s;
  }

  /* ── Separator ─────────────────────────────────────────────── */
  .cp-sep {
    height: 1px;
    background: rgba(255,255,255,0.04);
    margin-bottom: 20px;
    animation: fade-up 0.4s ease both;
    animation-delay: 40ms;
  }

  /* ── Skeleton cards ───────────────────────────────────────── */
  .cp-stats-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 10px;
    margin-bottom: 12px;
  }
  .cp-sk-card {
    background: #0C0918;
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 14px;
    padding: 20px 18px;
  }

  /* ── Skeleton table ───────────────────────────────────────── */
  .cp-sk-table {
    background: #0C0918;
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 14px;
    overflow: hidden;
  }
  .cp-sk-table-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 16px 20px;
    border-bottom: 1px solid rgba(255,255,255,0.04);
  }
  .cp-sk-table-body { padding: 4px 0; }
  .cp-sk-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 11px 20px;
    gap: 12px;
  }

  /* ── Error ────────────────────────────────────────────────── */
  .cp-error {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    min-height: 280px;
    gap: 10px;
    text-align: center;
    border: 1px solid rgba(239,68,68,0.08);
    border-radius: 14px;
    background: rgba(239,68,68,0.02);
    padding: 48px 24px;
    animation: fade-up 0.4s ease both;
  }

  .cp-error-icon {
    color: rgba(239,68,68,0.22);
    display: flex; margin-bottom: 4px;
  }

  .cp-error-code {
    font-size: 10px;
    font-family: 'Space Mono', monospace;
    color: rgba(239,68,68,0.38);
    letter-spacing: 0.08em; text-transform: uppercase;
  }

  .cp-error-label {
    font-size: 12.5px;
    color: rgba(255,255,255,0.16);
    max-width: 260px;
    line-height: 1.6;
  }

  .cp-error-actions { margin-top: 6px; }

  .cp-retry {
    display: inline-flex; align-items: center; gap: 6px;
    padding: 7px 16px;
    background: rgba(108,63,200,0.08);
    border: 1px solid rgba(108,63,200,0.18);
    border-radius: 7px;
    color: #A78BFA;
    font-size: 10.5px; font-weight: 600;
    font-family: 'Space Mono', monospace;
    letter-spacing: 0.04em;
    cursor: pointer;
    transition: background 0.15s, border-color 0.15s, color 0.15s;
  }
  .cp-retry:hover {
    background: rgba(108,63,200,0.14);
    border-color: rgba(108,63,200,0.32);
    color: #C4B5FD;
  }

  /* ── Content ──────────────────────────────────────────────── */
  .cp-content {
    animation: fade-up 0.4s ease both;
    animation-delay: 80ms;
  }

  /* ── Responsive ───────────────────────────────────────────── */
  @media (max-width: 768px) {
    .cp-stats-grid { grid-template-columns: repeat(2, 1fr); }
  }
  @media (max-width: 640px) {
    .cp-main        { padding: 18px 14px 48px; }
    .cp-title       { font-size: 20px; }
    .cp-stats-grid  { grid-template-columns: 1fr; }
  }
`