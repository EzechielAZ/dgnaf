import { useState, useEffect } from 'react'
import Skeleton, { SkeletonTheme } from 'react-loading-skeleton'
import 'react-loading-skeleton/dist/skeleton.css'
import { useProducts } from '../hooks/useProducts'
import { useWallet } from '../hooks/useWallet'
import { useDashboard } from '../../dashboard/hooks/useDashboard'
import { useMoney, formatAmount } from '../../../shared/hooks/useMoney'
import WalletSummary from '../components/WalletSummary'

// ─── Skeleton wrapper (light) ─────────────────────────────────────────────────
const SK = ({ children }) => (
  <SkeletonTheme baseColor="#E8E5F0" highlightColor="#F5F3FA" borderRadius={6} duration={1.5}>
    {children}
  </SkeletonTheme>
)

// ─── Icons ────────────────────────────────────────────────────────────────────
const svgProps = {
  fill: 'none', stroke: 'currentColor', strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
}
const IconInfo = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" strokeWidth="2" {...svgProps}>
    <circle cx="12" cy="12" r="10" />
    <line x1="12" y1="16" x2="12" y2="12" />
    <line x1="12" y1="8" x2="12.01" y2="8" />
  </svg>
)
const IconAlert = ({ size = 13 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" strokeWidth="2" {...svgProps}>
    <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
    <line x1="12" y1="9" x2="12" y2="13" />
    <line x1="12" y1="17" x2="12.01" y2="17" />
  </svg>
)
const IconCheck = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" strokeWidth="2.6" {...svgProps}>
    <polyline points="20 6 9 17 4 12" />
  </svg>
)
const IconClose = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" strokeWidth="2.4" {...svgProps}>
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
)

// ─── Banner ───────────────────────────────────────────────────────────────────
const GainsBanner = () => (
  <div className="gp-banner" role="note" aria-label="À propos de vos gains">
    <div className="gp-banner-icon"><IconInfo size={18} /></div>
    <div className="gp-banner-body">
      <h2 className="gp-banner-title">Tous vos gains, au même endroit</h2>
      <p className="gp-banner-text">
        Retrouvez ici l'ensemble des gains accumulés sur la plateforme depuis la
        création de votre compte. Utilisez-les pour vos publicités, réductions
        et avantages partenaires.
      </p>
      <div className="gp-banner-warn">
        <IconAlert size={13} />
        <span>La conversion AGC → argent réel n'est pas encore disponible</span>
      </div>
    </div>
  </div>
)

// ─── Section ──────────────────────────────────────────────────────────────────
const Section = ({ num, title, children, delay = 0 }) => (
  <div className="gp-section" style={{ animationDelay: `${delay}ms` }}>
    <div className="gp-section-head">
      <span className="gp-section-num">{num}</span>
      <h2 className="gp-section-title">{title}</h2>
    </div>
    <div className="gp-sep" />
    {children}
  </div>
)

// ─── PointRow ─────────────────────────────────────────────────────────────────
const PointRow = ({ label, value }) => {
  const { rates } = useMoney()
  const display = formatAmount({ amount: value, kind: 'points', mode: 'pts', rates })
  return (
    <div className="gp-pt-row">
      <span className="gp-pt-label">{label}</span>
      <span className="gp-pt-value">{display.formatted}</span>
    </div>
  )
}

const PointsSummary = ({ points }) => (
  <div className="gp-points">
    <PointRow label="Points personnels" value={points?.personnel} />
    <div className="gp-pt-sep" />
    <PointRow label="Parrainage direct" value={points?.direct} />
    <div className="gp-pt-sep" />
    <PointRow label="Réseau élargi" value={points?.indirect} />
    <div className="gp-pt-sep" />
    <PointRow label="Total" value={points?.total} />
  </div>
)

// ─── Skeleton ─────────────────────────────────────────────────────────────────
function GainsSkeleton() {
  return (
    <SK>
      <style>{CSS}</style>
      <div className="gp-root" role="status" aria-live="polite">
        <span className="gp-sr">Chargement de vos gains…</span>
        <main className="gp-main">
          <div className="gp-sk-banner">
            <Skeleton width={36} height={36} borderRadius={9} />
            <div style={{ flex: 1 }}>
              <Skeleton width="45%" height={14} style={{ marginBottom: 9 }} />
              <Skeleton width="90%" height={11} style={{ marginBottom: 5 }} />
              <Skeleton width="70%" height={11} />
            </div>
          </div>

          <div className="gp-section">
            <div className="gp-section-head">
              <Skeleton width={20} height={9} />
              <Skeleton width={100} height={18} />
            </div>
            <div className="gp-sep" />
            <div className="gp-sk-points">
              {[0, 1, 2, 3].map(i => (
                <div key={i} className="gp-sk-pt-row">
                  <Skeleton width={160} height={14} />
                  <Skeleton width={90} height={16} />
                </div>
              ))}
            </div>
          </div>

          <div className="gp-section">
            <div className="gp-section-head">
              <Skeleton width={20} height={9} />
              <Skeleton width={80} height={18} />
            </div>
            <div className="gp-sep" />
            <div className="gp-sk-wallet">
              <Skeleton height={36} borderRadius={8} style={{ marginBottom: 14 }} />
              <Skeleton height={160} borderRadius={12} style={{ marginBottom: 12 }} />
              <Skeleton height={160} borderRadius={12} />
            </div>
          </div>
        </main>
      </div>
    </SK>
  )
}

// ─── Snackbar ─────────────────────────────────────────────────────────────────
const SNACKBAR_DURATION = 3500

const Snackbar = ({ message, onClose }) => (
  <div className="gp-snackbar" role="status" aria-live="polite">
    <span className="gp-snackbar-icon" aria-hidden="true">
      <IconCheck size={14} />
    </span>
    <span className="gp-snackbar-text">{message}</span>
    <button
      type="button"
      className="gp-snackbar-close"
      onClick={onClose}
      aria-label="Fermer la notification"
    >
      <IconClose size={12} />
    </button>
  </div>
)

// ─── GainsPage ────────────────────────────────────────────────────────────────
export default function GainsPage() {
  const { loading: loadingComm } = useProducts()
  const { points, loading: loadingPoints, refresh: refreshDashboard } = useDashboard()
  const {
    stats, conversions, retraits, rate, minUsd,
    currency, xofToUsd,
    loading: loadingWallet, error: errorWallet,
    converting, withdrawing, convertError, withdrawError,
    loadWallet, convertPoints, requestWithdrawal, commissions,
  } = useWallet()

  const [snackbar, setSnackbar] = useState(null)

  // Auto-dismiss du snackbar
  useEffect(() => {
    if (!snackbar) return
    const t = setTimeout(() => setSnackbar(null), SNACKBAR_DURATION)
    return () => clearTimeout(t)
  }, [snackbar])

  // Wrapper : conversion + rafraîchissement des points (useDashboard) + snackbar
  const handleConvert = async (pointsAmount) => {
    const res = await convertPoints(pointsAmount)
    if (res?.success) {
      setSnackbar({ message: 'Conversion réussie — vos AGC ont été crédités' })
      try {
        await refreshDashboard()
      } catch {
        // Silencieux : la conversion a bien réussi côté serveur
      }
    }
    return res
  }

  const loading = loadingComm || loadingPoints || loadingWallet

  if (loading) return <GainsSkeleton />

  return (
    <div className="gp-root">
      <style>{CSS}</style>
      <main className="gp-main">

        <GainsBanner />

        <Section num="01" title="Points cumulés" delay={60}>
          <p className="gp-section-hint">
            Vos points bruts accumulés. Convertissez-les en AGC pour les créditer
            sur votre Wallet AGC.
          </p>
          <PointsSummary points={points} />
        </Section>

        <Section num="02" title="Wallets" delay={140}>
          {errorWallet ? (
            <div className="gp-error" role="alert">
              <p>
                {typeof errorWallet === 'string'
                  ? errorWallet
                  : 'Vérifiez votre connexion, puis réessayez.'}
              </p>
              <button type="button" className="gp-retry" onClick={loadWallet}>
                Réessayer
              </button>
            </div>
          ) : (
            <WalletSummary
              stats={stats}
              conversions={conversions}
              commissions={commissions}
              retraits={retraits}
              rate={rate}
              minUsd={minUsd}
              userPoints={points?.total || 0}
              currency={currency}
              xofToUsd={xofToUsd}
              converting={converting}
              withdrawing={withdrawing}
              convertError={convertError}
              withdrawError={withdrawError}
              onConvert={handleConvert}
              onWithdraw={requestWithdrawal}
            />
          )}
        </Section>

      </main>

      {snackbar && (
        <Snackbar
          message={snackbar.message}
          onClose={() => setSnackbar(null)}
        />
      )}
    </div>
  )
}

// ─── CSS ──────────────────────────────────────────────────────────────────────
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wdth,wght@12..96,75..100,400..800&display=swap');

  @keyframes fade-up { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
  @keyframes gp-snackbar-in {
    from { opacity: 0; transform: translate(-50%, 12px); }
    to   { opacity: 1; transform: translate(-50%, 0); }
  }

  .gp-root {
    --ink:    #140E2B;
    --ink-2:  #52525B;
    --ink-3:  #A1A1AA;
    --line:   #E4E4E7;
    --line-2: #D4D4D8;
    --fill:   #F4F4F5;
    --fill-2: #F8F6FC;
    --card:   #FFFFFF;
    --violet: #6C3FC8;
    --ok:     #0F7A4D;

    /* Palette carte solde (Accueil) */
    --night:   #0F0826;
    --night-2: #1d1140;
    --night-3: #2A1A5E;

    --mono: ui-monospace, 'SF Mono', Menlo, monospace;
    color-scheme: light;

    font-family: 'Bricolage Grotesque', system-ui, -apple-system, sans-serif;
    min-height: 100%;
    background: #F3F0FA;
    color: var(--ink);
    overflow-x: hidden;
    -webkit-font-smoothing: antialiased;
  }
  .gp-root, .gp-root *, .gp-root *::before, .gp-root *::after { box-sizing: border-box; }

  .gp-sr {
    position: absolute;
    width: 1px; height: 1px;
    margin: -1px; padding: 0;
    overflow: hidden;
    clip: rect(0 0 0 0);
    white-space: nowrap;
    border: 0;
  }

  .gp-main {
    max-width: 1280px;
    margin: 0 auto;
    padding: 24px clamp(16px, 4vw, 40px) 32px;
  }

  /* ── Banner (gradient radial nuit — signature carte solde) ── */
  .gp-banner {
    display: flex;
    gap: 14px;
    padding: 18px 20px;
    background: radial-gradient(120% 120% at 0% 0%, var(--night-3) 0%, var(--night-2) 40%, var(--night) 100%);
    color: #FFFFFF;
    border-radius: 12px;
    box-shadow:
      inset 0 0 0 1px rgba(255, 255, 255, 0.08),
      0 1px 2px rgba(15, 8, 38, 0.12),
      0 12px 24px -10px rgba(15, 8, 38, 0.35);
    animation: fade-up 0.35s ease both;
  }
  .gp-banner-icon {
    width: 36px; height: 36px;
    flex-shrink: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: rgba(255, 255, 255, 0.12);
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 9px;
    color: #FFFFFF;
  }
  .gp-banner-body { min-width: 0; flex: 1; }
  .gp-banner-title {
    margin: 0 0 5px;
    font-size: 14.5px;
    font-weight: 700;
    color: #FFFFFF;
    letter-spacing: -0.015em;
    line-height: 1.3;
  }
  .gp-banner-text {
    margin: 0;
    font-size: 12.5px;
    line-height: 1.55;
    color: rgba(237, 237, 243, 0.85);
  }
  .gp-banner-warn {
    display: flex;
    align-items: center;
    gap: 7px;
    margin-top: 12px;
    padding-top: 12px;
    border-top: 1px solid rgba(255, 255, 255, 0.15);
    font-size: 11.5px;
    font-weight: 600;
    color: #FDE68A;
    line-height: 1.4;
  }
  .gp-banner-warn svg { flex-shrink: 0; color: #FBBF24; }

  /* ── Sections ── */
  .gp-section {
    margin-top: 28px;
    animation: fade-up 0.4s ease both;
  }
  .gp-section:first-of-type { margin-top: 24px; }
  .gp-section:last-child { margin-bottom: 0; }

  .gp-section-head {
    display: flex;
    align-items: baseline;
    gap: 12px;
    margin-bottom: 14px;
  }
  .gp-section-num {
    font-family: var(--mono);
    font-size: 10px;
    font-weight: 700;
    color: var(--violet);
    letter-spacing: 0.14em;
  }
  .gp-section-title {
    margin: 0;
    font-size: 18px;
    font-weight: 800;
    font-stretch: 85%;
    color: var(--ink);
    letter-spacing: -0.02em;
  }
  .gp-section-hint {
    margin: -6px 0 14px;
    font-size: 12.5px;
    color: var(--ink-2);
    line-height: 1.55;
    max-width: 520px;
  }
  .gp-sep { height: 1px; background: var(--line); margin-bottom: 20px; }

  /* ── Points list ── */
  .gp-points {
    background: var(--card);
    border: 1px solid var(--line);
    border-radius: 12px;
    padding: 6px 0;
    box-shadow:
      0 1px 2px rgba(15, 8, 38, 0.04),
      0 2px 6px -2px rgba(15, 8, 38, 0.04);
  }
  .gp-pt-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    padding: 18px 20px;
    transition: background 150ms;
  }
  .gp-pt-row:hover { background: var(--fill-2); }

  .gp-pt-label {
    font-size: 14px;
    font-weight: 600;
    color: var(--ink-2);
    letter-spacing: -0.005em;
  }
  .gp-pt-value {
    font-family: 'Bricolage Grotesque', system-ui, sans-serif;
    font-size: 18px;
    font-weight: 800;
    font-stretch: 75%;
    font-variant-numeric: tabular-nums;
    letter-spacing: -0.02em;
    color: var(--ink);
  }
  .gp-pt-sep {
    height: 1px;
    background: var(--line);
    margin: 0 20px;
  }

  /* ── Error ── */
  .gp-error {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
    padding: 40px 24px;
    background: #FEF2F2;
    border: 1px solid #FECACA;
    border-radius: 12px;
    text-align: center;
    font-size: 13px;
    color: #991B1B;
  }
  .gp-error p { margin: 0; max-width: 44ch; line-height: 1.55; }
  .gp-retry {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 8px 16px;
    background: var(--card);
    border: 1px solid var(--line);
    border-radius: 9px;
    color: var(--ink);
    font-family: inherit;
    font-size: 12.5px;
    font-weight: 600;
    cursor: pointer;
    transition: background 150ms, border-color 150ms, transform 120ms, box-shadow 200ms;
    box-shadow: 0 1px 2px rgba(15, 8, 38, 0.04);
  }
  .gp-retry:hover { background: var(--fill); border-color: var(--line-2); }
  .gp-retry:active { transform: scale(0.97); }
  .gp-retry:focus-visible { outline: 2px solid var(--ink); outline-offset: 2px; }

  /* ── Skeleton ── */
  .gp-sk-banner {
    display: flex;
    gap: 14px;
    padding: 18px 20px;
    background: #EDE9F5;
    border-radius: 12px;
    margin-bottom: 24px;
  }
  .gp-sk-points {
    background: var(--card);
    border: 1px solid var(--line);
    border-radius: 12px;
    padding: 6px 0;
  }
  .gp-sk-pt-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 18px 20px;
    border-bottom: 1px solid var(--line);
  }
  .gp-sk-pt-row:last-child { border-bottom: none; }
  .gp-sk-wallet { padding: 0; }

  /* ── Snackbar (succès) ── */
  .gp-snackbar {
    position: fixed;
    left: 50%;
    bottom: max(24px, env(safe-area-inset-bottom, 0px));
    transform: translateX(-50%);
    z-index: 1000;
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 12px 10px 12px 12px;
    max-width: min(420px, calc(100vw - 32px));
    background: linear-gradient(180deg, #148A57 0%, var(--ok) 100%);
    color: #FFFFFF;
    border-radius: 12px;
    box-shadow:
      inset 0 0 0 1px rgba(255, 255, 255, 0.12),
      0 10px 28px -12px rgba(15, 8, 38, 0.45),
      0 2px 6px rgba(15, 8, 38, 0.12);
    font-size: 13.5px;
    font-weight: 600;
    letter-spacing: -0.005em;
    line-height: 1.3;
    animation: gp-snackbar-in 260ms cubic-bezier(0.16, 1, 0.3, 1) both;
  }
  .gp-snackbar-icon {
    flex-shrink: 0;
    width: 24px;
    height: 24px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: rgba(255, 255, 255, 0.2);
    border-radius: 999px;
    color: #FFFFFF;
  }
  .gp-snackbar-text { flex: 1; min-width: 0; }
  .gp-snackbar-close {
    flex-shrink: 0;
    width: 24px;
    height: 24px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: transparent;
    border: 0;
    border-radius: 999px;
    color: rgba(255, 255, 255, 0.85);
    cursor: pointer;
    transition: background 150ms, color 150ms;
  }
  .gp-snackbar-close:hover { background: rgba(255, 255, 255, 0.15); color: #FFFFFF; }
  .gp-snackbar-close:active { transform: scale(0.94); }
  .gp-snackbar-close:focus-visible { outline: 2px solid #FFFFFF; outline-offset: 2px; }

  /* ── Responsive ── */
  @media (max-width: 640px) {
    .gp-main { padding: 20px 16px 28px; }
    .gp-banner { padding: 16px; gap: 12px; }
    .gp-banner-title { font-size: 13.5px; }
    .gp-banner-text { font-size: 12px; }
    .gp-section-title { font-size: 16px; }
    .gp-pt-row { padding: 16px 14px; }
    .gp-pt-sep { margin: 0 14px; }
    .gp-pt-value { font-size: 16px; }
    .gp-pt-label { font-size: 13px; }
    .gp-snackbar { font-size: 13px; padding: 11px 8px 11px 11px; }
  }
  @media (max-width: 400px) {
    .gp-banner { flex-direction: column; align-items: flex-start; }
  }
  @media (prefers-reduced-motion: reduce) {
    .gp-banner, .gp-section, .gp-snackbar { animation: none; }
    .gp-pt-row, .gp-retry, .gp-snackbar-close { transition: none; }
  }
`