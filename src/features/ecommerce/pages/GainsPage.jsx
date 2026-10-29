import Skeleton, { SkeletonTheme } from 'react-loading-skeleton'
import 'react-loading-skeleton/dist/skeleton.css'
import { useProducts } from '../hooks/useProducts'
import { useWallet } from '../hooks/useWallet'
import { useDashboard } from '../../dashboard/hooks/useDashboard'
import { useMoney, formatAmount } from '../../../shared/hooks/useMoney'
import CommissionsSummary from '../components/CommissionsSummary'
import WalletSummary from '../components/WalletSummary'

const SK = ({ children }) => (
  <SkeletonTheme baseColor="#100D20" highlightColor="#1C1735" borderRadius={6} duration={1.5}>
    {children}
  </SkeletonTheme>
)

const IconRefresh = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
    <path d="M23 4v6h-6M1 20v-6h6" />
    <path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15" />
  </svg>
)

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

// ── 1. PointRow : toujours en "pts" (indépendant du mode global) ──
const PointRow = ({ label, value, accent }) => {
  const { rates } = useMoney()
  const display = formatAmount({ amount: value, kind: 'points', mode: 'pts', rates })
  return (
    <div className="gp-pt-row">
      <span className="gp-pt-label">{label}</span>
      <span className="gp-pt-value" style={{ color: accent }}>
        {display.formatted}
      </span>
    </div>
  )
}

const PointsSummary = ({ points }) => (
  <div className="gp-points">
    <PointRow label="Points personnels" value={points?.personnel} accent="#A78BFA" />
    <div className="gp-pt-sep" />
    <PointRow label="Parrainage direct" value={points?.direct} accent="#60A5FA" />
    <div className="gp-pt-sep" />
    <PointRow label="Réseau élargi" value={points?.indirect} accent="#F97316" />
    <div className="gp-pt-sep" />
    <PointRow label="Total" value={points?.total} accent="#4ADE80" />
  </div>
)

// ─── SKELETON ─────────────────────────────────────────────────
function GainsSkeleton() {
  return (
    <SK>
      <style>{CSS}</style>
      <div className="gp-root">
        <main className="gp-main">
          <div className="gp-top">
            <div>
              <Skeleton width={80} height={9} style={{ marginBottom: 7 }} />
              <Skeleton width={160} height={22} />
            </div>
            <div style={{ paddingTop: 18 }}>
              <Skeleton width={30} height={30} borderRadius={8} />
            </div>
          </div>

          <div className="gp-sep" />

          {/* Section Points skeleton */}
          <div className="gp-section">
            <div className="gp-section-head">
              <Skeleton width={20} height={9} />
              <Skeleton width={100} height={18} />
            </div>
            <div className="gp-sep" />
            <div className="gp-sk-points">
              {[0, 1, 2, 3].map(i => (
                <div key={i} className="gp-sk-pt-row">
                  <Skeleton width={140} height={13} />
                  <Skeleton width={80} height={13} />
                </div>
              ))}
            </div>
          </div>

          {/* Section Wallets skeleton */}
          <div className="gp-section">
            <div className="gp-section-head">
              <Skeleton width={20} height={9} />
              <Skeleton width={80} height={18} />
            </div>
            <div className="gp-sep" />
            <div className="gp-sk-wallet">
              <Skeleton height={36} borderRadius={8} style={{ marginBottom: 14 }} />
              <Skeleton height={140} borderRadius={16} style={{ marginBottom: 10 }} />
              <Skeleton height={140} borderRadius={16} />
            </div>
          </div>
        </main>
      </div>
    </SK>
  )
}

export default function GainsPage() {
  const { loading: loadingComm, error: errorComm, loadUserCommissions } = useProducts()
  const { points, loading: loadingPoints, refresh: refreshPoints } = useDashboard()
  const {
    stats, conversions, retraits, rate, minUsd,
    currency, xofToUsd,
    loading: loadingWallet, error: errorWallet,
    converting, withdrawing, convertError, withdrawError,
    loadWallet, convertPoints, requestWithdrawal, commissions
  } = useWallet()

  const loading = loadingComm || loadingPoints || loadingWallet

  const handleRefresh = () => {
    loadUserCommissions()
    refreshPoints()
    loadWallet()
  }

  if (loading) return <GainsSkeleton />

  return (
    <div className="gp-root">
      <style>{CSS}</style>
      <main className="gp-main">
        <div className="gp-top">
          <div>
            <p className="gp-eyebrow">
              <span className="gp-dot" />
              Revenus & Récompenses
            </p>
            <h1 className="gp-title">Mes Gains</h1>
          </div>
          <button className="gp-refresh" onClick={handleRefresh} title="Rafraîchir">
            <IconRefresh />
          </button>
        </div>

        <div className="gp-sep" />

        {/* ── 2. Section 01 avec hint explicatif ── */}
        <Section num="01" title="Points cumulés" delay={0}>
          <p className="gp-section-hint">
            Vos points bruts accumulés. Convertissez-les en AGC pour les créditer sur votre Wallet AGC.
          </p>
          <PointsSummary points={points} />
        </Section>

        <Section num="02" title="Wallets" delay={80}>
          {errorWallet ? (
            <div className="gp-error">
              <p>{errorWallet}</p>
              <button className="gp-retry" onClick={loadWallet}>Réessayer</button>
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
              onConvert={convertPoints}
              onWithdraw={requestWithdrawal}
            />
          )}
        </Section>
      </main>
    </div>
  )
}

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=Bricolage+Grotesque:opsz,wght@12..96,300;400;500;600;700;800&display=swap');

  @keyframes gp-pulse { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:.3;transform:scale(.55)} }
  @keyframes fade-up  { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  .gp-root {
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

  .gp-main { max-width: 1280px; margin: 0 auto; padding: 34px 28px 64px; }

  .gp-top {
    display: flex; align-items: flex-start; justify-content: space-between;
    margin-bottom: 16px;
    animation: fade-up 0.35s ease both;
  }

  .gp-eyebrow {
    font-size: 11.5px; color: rgba(255,255,255,0.26); margin-bottom: 5px;
    display: flex; align-items: center; gap: 7px;
    font-family: 'Space Mono', monospace; letter-spacing: 0.02em;
  }

  .gp-dot {
    display: inline-block; width: 6px; height: 6px;
    background: #4ADE80; border-radius: 50%;
    box-shadow: 0 0 6px rgba(74,222,128,0.8);
    animation: gp-pulse 2.5s ease infinite;
  }

  .gp-title { font-size: 25px; font-weight: 800; color: #fff; letter-spacing: -0.035em; line-height: 1; }

  .gp-refresh {
    width: 32px; height: 32px;
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 8px;
    display: flex; align-items: center; justify-content: center;
    cursor: pointer; color: rgba(255,255,255,0.28);
    margin-top: 18px;
    transition: background 0.15s, color 0.15s, border-color 0.15s;
  }
  .gp-refresh:hover { background: rgba(255,255,255,0.07); color: #fff; border-color: rgba(255,255,255,0.12); }
  .gp-refresh:active { transform: rotate(180deg); transition: transform 0.4s ease; }

  .gp-sep { height: 1px; background: rgba(255,255,255,0.04); margin-bottom: 20px; }

  .gp-section { margin-bottom: 40px; animation: fade-up 0.4s ease both; }

  .gp-section-head { display: flex; align-items: baseline; gap: 12px; margin-bottom: 14px; }

  .gp-section-num {
    font-family: 'Space Mono', monospace;
    font-size: 10px; font-weight: 700;
    color: rgba(108,63,200,0.6); letter-spacing: 0.14em;
  }

  .gp-section-title { font-size: 18px; font-weight: 800; color: #fff; letter-spacing: -0.02em; }

  .gp-section-hint {
    margin: -6px 0 14px;
    font-size: 12px;
    color: rgba(255,255,255,0.32);
    line-height: 1.5;
    max-width: 520px;
  }

  .gp-points {
    background: #0C0918;
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 14px;
    padding: 6px 0;
  }

  .gp-pt-row {
    display: flex; align-items: center; justify-content: space-between;
    padding: 14px 20px; transition: background 0.15s;
  }
  .gp-pt-row:hover { background: rgba(255,255,255,0.02); }

  .gp-pt-label { font-size: 13px; font-weight: 500; color: rgba(255,255,255,0.5); }
  .gp-pt-value { font-family: 'Space Mono', monospace; font-size: 14px; font-weight: 700; letter-spacing: -0.01em; }
  .gp-pt-sep { height: 1px; background: rgba(255,255,255,0.04); margin: 0 20px; }

  .gp-error {
    display: flex; flex-direction: column; align-items: center; gap: 12px;
    padding: 40px 24px;
    background: rgba(239,68,68,0.02);
    border: 1px solid rgba(239,68,68,0.08);
    border-radius: 14px;
    text-align: center; font-size: 12.5px; color: rgba(239,68,68,0.7);
  }

  .gp-retry {
    display: inline-flex; align-items: center; gap: 6px;
    padding: 7px 16px;
    background: rgba(108,63,200,0.08);
    border: 1px solid rgba(108,63,200,0.18);
    border-radius: 7px;
    color: #A78BFA;
    font-size: 10.5px; font-weight: 600;
    font-family: 'Space Mono', monospace;
    letter-spacing: 0.04em; cursor: pointer;
    transition: background 0.15s, border-color 0.15s;
  }
  .gp-retry:hover { background: rgba(108,63,200,0.14); border-color: rgba(108,63,200,0.32); }

  /* ── Skeleton blocks ───────────────────────────────────── */
  .gp-sk-points {
    background: #0C0918;
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 14px;
    padding: 6px 0;
  }
  .gp-sk-pt-row {
    display: flex; align-items: center; justify-content: space-between;
    padding: 14px 20px;
    border-bottom: 1px solid rgba(255,255,255,0.04);
  }
  .gp-sk-pt-row:last-child { border-bottom: none; }
  .gp-sk-wallet { padding: 0; }

  @media (max-width: 640px) {
    .gp-main { padding: 18px 14px 48px; }
    .gp-title { font-size: 20px; }
  }
`