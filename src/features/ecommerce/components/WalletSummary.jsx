import { useState, useEffect } from 'react'
import { useMoney } from '../../../shared/hooks/useMoney'
import CommissionsAccessDenied from './CommissionsAccessDenied'

// ─── Helpers ──────────────────────────────────────────────────────────────────
const fmtPts = (v) => (Number(v) || 0).toLocaleString('fr-FR')
const fmtDate = (d) => d
  ? new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })
  : '—'

// ─── Status badge ─────────────────────────────────────────────────────────────
const STATUS_CFG = {
  en_attente: { label: 'En attente', color: '#F59E0B', bg: 'rgba(245,158,11,0.07)', border: 'rgba(245,158,11,0.16)' },
  valide: { label: 'Validé', color: '#34D399', bg: 'rgba(52,211,153,0.07)', border: 'rgba(52,211,153,0.16)' },
  refuse: { label: 'Refusé', color: '#F87171', bg: 'rgba(248,113,113,0.07)', border: 'rgba(248,113,113,0.16)' },
  annule: { label: 'Annulé', color: '#6B7280', bg: 'rgba(107,114,128,0.07)', border: 'rgba(107,114,128,0.16)' },
}

const StatusBadge = ({ statut }) => {
  const c = STATUS_CFG[statut] || STATUS_CFG.en_attente
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center',
      padding: '2px 7px', borderRadius: 3,
      fontSize: 8.5, fontWeight: 700,
      fontFamily: 'Space Mono, monospace',
      letterSpacing: '0.08em', textTransform: 'uppercase',
      color: c.color, background: c.bg, border: `1px solid ${c.border}`,
    }}>
      {c.label}
    </span>
  )
}

// ─── Icons ────────────────────────────────────────────────────────────────────
const IconConvert = ({ size = 12 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polyline points="17 1 21 5 17 9" /><path d="M3 11V9a4 4 0 014-4h14" />
    <polyline points="7 23 3 19 7 15" /><path d="M21 13v2a4 4 0 01-4 4H3" />
  </svg>
)
const IconCommission = ({ size = 12 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <line x1="12" y1="1" x2="12" y2="23" />
    <path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6" />
  </svg>
)
const IconWithdraw = ({ size = 12 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
    <polyline points="7 10 12 15 17 10" />
    <line x1="12" y1="15" x2="12" y2="3" />
  </svg>
)
const IconLock = ({ size = 11 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="3" y="11" width="18" height="11" rx="2" />
    <path d="M7 11V7a5 5 0 0110 0v4" />
  </svg>
)
const IconCheck = ({ size = 11 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
    <path d="M5 13l4 4L19 7" />
  </svg>
)

// ─── Transaction row ──────────────────────────────────────────────────────────
const TX_ICON_CFG = {
  conversion: { bg: 'rgba(167,139,250,0.08)', border: 'rgba(167,139,250,0.15)', color: '#A78BFA' },
  commission: { bg: 'rgba(52,211,153,0.08)', border: 'rgba(52,211,153,0.15)', color: '#34D399' },
  retrait: { bg: 'rgba(43,111,232,0.08)', border: 'rgba(43,111,232,0.15)', color: '#60A5FA' },
  bonus: { bg: 'rgba(245,158,11,0.08)', border: 'rgba(245,158,11,0.15)', color: '#F59E0B' },
}

// fmtAgc  : montant USD → string AGC (pour les conversions)
// fmtFiat : montant USD → string XOF/USD selon toggle (pour le reste)
const TxRow = ({ tx, type, fmtAgc, fmtFiat }) => {
  const cfg = TX_ICON_CFG[type] || TX_ICON_CFG.retrait

  const label = (() => {
    switch (type) {
      case 'conversion':
        return `${fmtPts(tx.points_utilises)} pts → ${fmtAgc(tx.montant_usd)}`
      case 'commission':
        return `Commission Niv.${tx.commission?.niveau ?? '?'} · ${fmtFiat(tx.montant_usd)}`
      case 'retrait':
        return `Retrait ${fmtFiat(tx.montant_usd)}`
      case 'bonus':
        return `Bonus ${fmtFiat(tx.montant_usd)}`
      default:
        return fmtFiat(tx.montant_usd)
    }
  })()

  return (
    <div className="ws-tx-row">
      <div className="ws-tx-left">
        <div className="ws-tx-icon" style={{ background: cfg.bg, border: `1px solid ${cfg.border}`, color: cfg.color }}>
          {type === 'conversion' && <IconConvert />}
          {type === 'commission' && <IconCommission />}
          {(type === 'retrait' || type === 'bonus') && <IconWithdraw />}
        </div>
        <div className="ws-tx-info">
          <p className="ws-tx-label">{label}</p>
          <p className="ws-tx-date">{fmtDate(tx.created_at)}</p>
        </div>
      </div>
      <StatusBadge statut={tx.statut} />
    </div>
  )
}

// ─── Wallet stat strip ────────────────────────────────────────────────────────
const StatStrip = ({ items }) => (
  <div className="ws-strip">
    {items.map((item, i) => (
      <div key={i} className="ws-strip-item" style={{ '--a': item.accent }}>
        <span className="ws-strip-label">{item.label}</span>
        <span className="ws-strip-value">{item.value}</span>
      </div>
    ))}
  </div>
)

// ─── Convert Modal (AGC exclusif) ─────────────────────────────────────────────
function ConvertModal({ userPoints, onConfirm, onClose, loading, error }) {
  const { formatAs } = useMoney()
  const [points, setPoints] = useState('')
  const parsed = parseInt(points) || 0
  const insufficient = parsed > userPoints
  const belowMin = parsed > 0 && parsed < 10

  // 1 pt = 1 AGC → on affiche en AGC
  const received = formatAs(parsed, 'points', 'AGC')

  return (
    <div className="ws-overlay" onClick={() => !loading && onClose()}>
      <div className="ws-modal" onClick={e => e.stopPropagation()}>

        <div className="ws-modal-head">
          <div className="ws-modal-icon" style={{ '--mc': '#A78BFA', '--mb': 'rgba(167,139,250,0.12)' }}>
            <IconConvert size={17} />
          </div>
          <div>
            <h3 className="ws-modal-title">Convertir des points en AGC</h3>
            <p className="ws-modal-sub">
              1 pt = 1 AGC · Solde : {fmtPts(userPoints)} pts
            </p>
          </div>
        </div>

        <div className="ws-modal-body">
          <div className="ws-modal-field">
            <label className="ws-modal-field-label">Points à convertir</label>
            <input
              type="number"
              className="ws-modal-input"
              placeholder="Minimum 10 pts"
              value={points}
              min={10}
              max={userPoints}
              onChange={e => setPoints(e.target.value)}
              autoFocus
            />
          </div>
          <div className="ws-modal-preview">
            <span className="ws-modal-preview-label">Vous recevrez</span>
            <span className="ws-modal-preview-value" style={{ color: '#34D399' }}>
              {received.formatted}
            </span>
          </div>
        </div>

        {(error || insufficient || belowMin) && (
          <div className="ws-modal-error">
            {insufficient ? 'Solde de points insuffisant'
              : belowMin ? 'Minimum 10 points'
                : error}
          </div>
        )}

        <div className="ws-modal-actions">
          <button className="ws-btn-ghost" onClick={onClose} disabled={loading}>Annuler</button>
          <button
            className="ws-btn-primary"
            style={{ '--pb': 'linear-gradient(130deg,#6C3FC8,#2B6FE8)', '--ps': 'rgba(108,63,200,0.35)' }}
            onClick={() => onConfirm(parsed)}
            disabled={loading || parsed < 10 || insufficient}
          >
            {loading
              ? <><div className="ws-loader" /> Conversion…</>
              : <>Convertir {parsed > 0 ? `· ${fmtPts(parsed)} pts` : ''}</>
            }
          </button>
        </div>
      </div>
    </div>
  )
}

// ─── Withdraw Modal (FIAT : XOF ou USD) ───────────────────────────────────────
function WithdrawModal({
  soldeCommissions, soldePoints, pointsDebloque,
  minUsd, activeFiatCurrency,
  onConfirm, onClose, loading, error,
}) {
  const { formatAs } = useMoney()
  const [source, setSource] = useState('commission')
  const [amount, setAmount] = useState('')

  // Fiat pour les commissions (XOF/USD)
  const fmtFiat = (v) => formatAs(v, 'usd', activeFiatCurrency).formatted
  // AGC pour les points (wallet AGC)
  const fmtAgc  = (v) => formatAs(v, 'usd', 'AGC').formatted

  const solde = source === 'commission' ? soldeCommissions : soldePoints
  const parsed = parseFloat(amount) || 0
  const insufficient = parsed > solde
  const belowMin = parsed > 0 && parsed < minUsd
  const pointsBlocked = source === 'points' && !pointsDebloque

  const srcCfg = {
    commission: { color: '#34D399', accent: 'rgba(52,211,153,0.12)' },
    points: { color: '#A78BFA', accent: 'rgba(167,139,250,0.12)' },
  }
  const sc = srcCfg[source]

  return (
    <div className="ws-overlay" onClick={() => !loading && onClose()}>
      <div className="ws-modal" onClick={e => e.stopPropagation()}>

        <div className="ws-modal-head">
          <div className="ws-modal-icon" style={{ '--mc': sc.color, '--mb': sc.accent }}>
            <IconWithdraw size={17} />
          </div>
          <div>
            <h3 className="ws-modal-title">Demander un retrait</h3>
            <p className="ws-modal-sub">Minimum {fmtFiat(minUsd)} · Choisissez la source</p>
          </div>
        </div>

        <div className="ws-source-grid">
          {[
            { key: 'commission', label: 'Commissions', solde: soldeCommissions, color: '#34D399', locked: false },
            { key: 'points', label: 'Points AGC', solde: soldePoints, color: '#A78BFA', locked: !pointsDebloque },
          ].map(opt => (
            <button
              key={opt.key}
              className={`ws-source-opt ${source === opt.key ? 'ws-source-opt--active' : ''} ${opt.locked ? 'ws-source-opt--locked' : ''}`}
              style={{ '--sc': opt.color }}
              onClick={() => { if (!opt.locked) { setSource(opt.key); setAmount('') } }}
              disabled={opt.locked}
            >
              <span className="ws-source-opt-label">{opt.label}</span>
              <span className="ws-source-opt-value" style={{ color: opt.locked ? 'rgba(255,255,255,0.2)' : opt.color }}>
                {opt.key === 'commission' ? fmtFiat(opt.solde) : fmtAgc(opt.solde)}
              </span>
              {opt.locked && (
                <span className="ws-source-opt-lock">
                  <IconLock size={9} /> Verrouillé
                </span>
              )}
              {!opt.locked && source === opt.key && (
                <span className="ws-source-opt-check" style={{ color: opt.color }}>
                  <IconCheck size={10} />
                </span>
              )}
            </button>
          ))}
        </div>

        <div className="ws-modal-body">
          <div className="ws-modal-field">
            <label className="ws-modal-field-label">
              Montant à retirer ({activeFiatCurrency})
            </label>
            <input
              type="number"
              className="ws-modal-input"
              placeholder={`Min. ${fmtFiat(minUsd)}`}
              value={amount}
              min={minUsd}
              max={solde}
              step="0.01"
              onChange={e => setAmount(e.target.value)}
              disabled={pointsBlocked}
            />
          </div>
          <div className="ws-modal-preview">
            <span className="ws-modal-preview-label">Solde après retrait</span>
            <span className="ws-modal-preview-value">{fmtFiat(Math.max(0, solde - parsed))}</span>
          </div>
        </div>

        {(error || insufficient || belowMin) && (
          <div className="ws-modal-error">
            {insufficient ? 'Solde insuffisant'
              : belowMin ? `Minimum ${fmtFiat(minUsd)}`
                : error}
          </div>
        )}

        <div className="ws-modal-actions">
          <button className="ws-btn-ghost" onClick={onClose} disabled={loading}>Annuler</button>
          <button
            className="ws-btn-primary"
            style={{
              '--pb': source === 'commission'
                ? 'linear-gradient(130deg,#059669,#2B6FE8)'
                : 'linear-gradient(130deg,#6C3FC8,#2B6FE8)',
              '--ps': source === 'commission' ? 'rgba(5,150,105,0.3)' : 'rgba(108,63,200,0.3)',
            }}
            onClick={() => onConfirm(parsed, source)}
            disabled={loading || insufficient || belowMin || parsed <= 0 || pointsBlocked}
          >
            {loading
              ? <><div className="ws-loader" /> Traitement…</>
              : <>Retirer {parsed > 0 ? fmtFiat(parsed) : ''}</>
            }
          </button>
        </div>
      </div>
    </div>
  )
}

// ─── WalletSummary ────────────────────────────────────────────────────────────
export default function WalletSummary({
  stats, conversions, commissions, retraits, bonus = [],
  minUsd, userPoints,
  converting, withdrawing, convertError, withdrawError,
  onConvert, onWithdraw,
}) {
  const { mode, formatAs } = useMoney()

  // Devise FIAT par défaut : suit le mode global (XOF ou USD), sinon XOF
  const [activeFiatCurrency, setActiveFiatCurrency] = useState(
    mode === 'XOF' || mode === 'USD' ? mode : 'XOF'
  )
  useEffect(() => {
    if (mode === 'XOF' || mode === 'USD') setActiveFiatCurrency(mode)
  }, [mode])

  const [showConvert, setShowConvert] = useState(false)
  const [showWithdraw, setShowWithdraw] = useState(false)
  const [histTab, setHistTab] = useState('all')

  // Wallet AGC : toujours AGC
  const fmtAgc = (v) => formatAs(v, 'usd', 'AGC').formatted
  // Wallet FIAT : XOF ou USD selon toggle
  const fmtFiat = (v) => formatAs(v, 'usd', activeFiatCurrency).formatted

  const handleConvert = async (pts) => { const r = await onConvert(pts); if (r.success) setShowConvert(false) }
  const handleWithdraw = async (amt, src) => { const r = await onWithdraw(amt, src); if (r.success) setShowWithdraw(false) }

  const allTx = [
    ...conversions.map(t => ({ ...t, _type: 'conversion' })),
    ...commissions.map(t => ({ ...t, _type: 'commission' })),
    ...retraits.map(t => ({ ...t, _type: 'retrait' })),
    ...bonus.map(t => ({ ...t, _type: 'bonus' })),
  ].sort((a, b) => new Date(b.created_at) - new Date(a.created_at))

  const filteredTx = histTab === 'all' ? allTx : allTx.filter(t => t._type === histTab)

  const canWithdraw = stats.has_unlock_product && stats.total_retirable_now > 0

  return (
    <>
      <style>{CSS}</style>
      <div className="ws-root">

        {/* ── Wallet AGC (ex-Crypto) — pas de toggle ── */}
        <div className="ws-card ws-card--points">
          <div className="ws-card-header">
            <div className="ws-card-header-left">
              <div className="ws-card-tag" style={{ '--ct': '#A78BFA', '--cb': 'rgba(167,139,250,0.1)' }}>
                <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
                </svg>
                AGC
              </div>
              <h2 className="ws-card-title">Wallet AGC</h2>
            </div>
            <div className={`ws-lock-badge ${stats.points_retrait_debloque ? 'ws-lock-badge--ok' : 'ws-lock-badge--locked'}`}>
              {stats.points_retrait_debloque
                ? <><IconCheck size={10} /> Débloqué</>
                : <><IconLock size={10} /> {fmtDate(stats.date_deblocage_points)}</>
              }
            </div>
          </div>
          <StatStrip items={[
            { label: 'Total converti', value: fmtAgc(stats.total_converti_usd), accent: '#A78BFA' },
            { label: 'Total retiré', value: fmtAgc(stats.total_retire_points), accent: '#F59E0B' },
            { label: 'Solde', value: fmtAgc(stats.solde_points_usd), accent: '#34D399' },
          ]} />
        </div>

        {/* ── Wallet FIAT — toggle XOF/USD dans son header ── */}
        {!stats.has_unlock_product ? (
          <CommissionsAccessDenied
            criteriaLabel="Critère principal :"
            criteriaText="Effectuer un premier achat"
            onUnlock={() => {}}
          />
        ) : (
          <div className="ws-card ws-card--commissions">
            <div className="ws-card-header">
              <div className="ws-card-header-left">
                <div className="ws-card-tag" style={{ '--ct': '#34D399', '--cb': 'rgba(52,211,153,0.1)' }}>
                  <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <line x1="12" y1="1" x2="12" y2="23" />
                    <path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6" />
                  </svg>
                  Commissions
                </div>
                <h2 className="ws-card-title">Wallet FIAT</h2>
              </div>

              <div className="ws-card-header-right">
                <div className="ws-fiat-toggle">
                  {['XOF', 'USD'].map(c => (
                    <button
                      key={c}
                      className={`ws-fiat-btn ${activeFiatCurrency === c ? 'ws-fiat-btn--active' : ''}`}
                      onClick={() => setActiveFiatCurrency(c)}
                    >
                      {c}
                    </button>
                  ))}
                </div>
                <div className="ws-lock-badge ws-lock-badge--ok">
                  <IconCheck size={10} /> Disponible
                </div>
              </div>
            </div>
            <StatStrip items={[
              { label: 'Total gagné', value: fmtFiat(stats.total_commissions_usd), accent: '#2B6FE8' },
              { label: 'Total retiré', value: fmtFiat(stats.commissions_retirees), accent: '#F59E0B' },
              { label: 'Solde', value: fmtFiat(stats.solde_commissions_usd), accent: '#34D399' },
            ]} />
          </div>
        )}

        {/* ── Actions ── */}
        <div className="ws-actions">
          <button className="ws-action-btn ws-action-btn--convert" onClick={() => setShowConvert(true)}>
            <IconConvert size={13} />
            Convertir des points en AGC
          </button>
          <button
            className="ws-action-btn ws-action-btn--withdraw"
            onClick={() => setShowWithdraw(true)}
            disabled={!canWithdraw}
          >
            <IconWithdraw size={13} />
            Retirer · {fmtFiat(stats.total_retirable_now)}
          </button>
        </div>

        {/* ── Historique ── */}
        {allTx.length > 0 && (
          <div className="ws-history">
            <div className="ws-history-head">
              <span className="ws-history-title">Historique</span>
              <div className="ws-hist-tabs">
                {[
                  { key: 'all', label: 'Tout' },
                  { key: 'commission', label: 'Commissions' },
                  { key: 'conversion', label: 'Conversions' },
                  { key: 'retrait', label: 'Retraits' },
                ].map(t => (
                  <button
                    key={t.key}
                    className={`ws-hist-tab ${histTab === t.key ? 'ws-hist-tab--active' : ''}`}
                    onClick={() => setHistTab(t.key)}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {filteredTx.length === 0 ? (
              <div className="ws-history-empty">Aucune transaction dans cette catégorie</div>
            ) : (
              <div className="ws-history-list">
                {filteredTx.slice(0, 12).map(tx => (
                  <TxRow key={tx.id} tx={tx} type={tx._type} fmtAgc={fmtAgc} fmtFiat={fmtFiat} />
                ))}
              </div>
            )}
          </div>
        )}

      </div>

      {/* ── Modals ── */}
      {showConvert && (
        <ConvertModal
          userPoints={userPoints}
          onConfirm={handleConvert}
          onClose={() => setShowConvert(false)}
          loading={converting}
          error={convertError}
        />
      )}

      {showWithdraw && (
        <WithdrawModal
          soldeCommissions={stats.solde_commissions_usd}
          soldePoints={stats.solde_points_usd}
          pointsDebloque={stats.points_retrait_debloque}
          minUsd={minUsd}
          activeFiatCurrency={activeFiatCurrency}
          onConfirm={handleWithdraw}
          onClose={() => setShowWithdraw(false)}
          loading={withdrawing}
          error={withdrawError}
        />
      )}
    </>
  )
}

// ─── CSS ──────────────────────────────────────────────────────────────────────
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=Bricolage+Grotesque:opsz,wght@12..96,400;500;600;700;800&display=swap');

  @keyframes ws-up   { from{opacity:0;transform:translateY(6px)}  to{opacity:1;transform:translateY(0)} }
  @keyframes ws-in   { from{opacity:0;transform:scale(0.97)}       to{opacity:1;transform:scale(1)} }
  @keyframes ws-spin { to{transform:rotate(360deg)} }

  /* ── Root ── */
  .ws-root {
    display: flex;
    flex-direction: column;
    gap: 12px;
    font-family: 'Bricolage Grotesque', sans-serif;
    animation: ws-up 0.35s ease both;
  }

  /* ── Wallet cards ── */
  .ws-card {
    border-radius: 16px;
    overflow: hidden;
    border: 1px solid rgba(255,255,255,0.07);
    transition: border-color 0.25s;
  }

  .ws-card--points      { border-color: rgba(167,139,250,0.15); }
  .ws-card--commissions { border-color: rgba(52,211,153,0.13); }

  .ws-card:hover { border-color: rgba(255,255,255,0.12); }

  .ws-card-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 14px 18px 12px;
    background: rgba(12,9,24,0.9);
    border-bottom: 1px solid rgba(255,255,255,0.04);
    gap: 10px;
    flex-wrap: wrap;
  }

  .ws-card-header-left {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .ws-card-header-right {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-left: auto;
  }

  .ws-card-tag {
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

  .ws-card-title {
    font-size: 14px;
    font-weight: 800;
    color: #fff;
    letter-spacing: -0.025em;
    line-height: 1;
  }

  /* Lock / unlock badge */
  .ws-lock-badge {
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

  .ws-lock-badge--ok {
    color: #34D399;
    background: rgba(52,211,153,0.07);
    border: 1px solid rgba(52,211,153,0.15);
  }

  .ws-lock-badge--locked {
    color: #F59E0B;
    background: rgba(245,158,11,0.07);
    border: 1px solid rgba(245,158,11,0.15);
  }

  /* Toggle XOF/USD du Wallet FIAT */
  .ws-fiat-toggle {
    display: inline-flex;
    gap: 2px;
    padding: 2px;
    background: rgba(255,255,255,0.04);
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 8px;
  }
  .ws-fiat-btn {
    padding: 3px 10px;
    font-size: 9.5px;
    font-weight: 700;
    font-family: 'Space Mono', monospace;
    letter-spacing: 0.08em;
    color: rgba(255,255,255,0.35);
    background: transparent;
    border: none;
    border-radius: 6px;
    cursor: pointer;
    transition: all 0.15s;
  }
  .ws-fiat-btn:hover { color: rgba(255,255,255,0.7); }
  .ws-fiat-btn--active {
    color: #fff;
    background: rgba(52,211,153,0.15);
    box-shadow: 0 1px 3px rgba(0,0,0,0.2);
  }

  /* Stat strip inside card */
  .ws-strip {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    background: #0A0714;
  }

  .ws-strip-item {
    padding: 16px 18px;
    position: relative;
    overflow: hidden;
  }

  .ws-strip-item:not(:last-child) {
    border-right: 1px solid rgba(255,255,255,0.04);
  }

  .ws-strip-item::after {
    content: '';
    position: absolute;
    top: 0; left: 0;
    width: 100%; height: 2px;
    background: var(--a);
    opacity: 0.22;
  }

  .ws-strip-label {
    display: block;
    font-size: 9.5px;
    font-weight: 600;
    font-family: 'Space Mono', monospace;
    letter-spacing: 0.07em;
    text-transform: uppercase;
    color: rgba(255,255,255,0.22);
    margin-bottom: 8px;
  }

  .ws-strip-value {
    display: block;
    font-size: clamp(16px, 2.5vw, 22px);
    font-weight: 800;
    color: var(--a);
    letter-spacing: -0.04em;
    line-height: 1;
  }

  /* ── Actions ── */
  .ws-actions {
    display: flex;
    gap: 9px;
    flex-wrap: wrap;
  }

  .ws-action-btn {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    padding: 10px 16px;
    border-radius: 10px;
    font-family: 'Bricolage Grotesque', sans-serif;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    transition: transform 0.16s, box-shadow 0.2s, opacity 0.16s;
    border: none;
    white-space: nowrap;
  }

  .ws-action-btn:hover:not(:disabled) { transform: translateY(-1px); }
  .ws-action-btn:disabled { opacity: 0.35; cursor: not-allowed; transform: none !important; }

  .ws-action-btn--convert {
    background: linear-gradient(130deg, #5B2FB5, #2457C5);
    color: #fff;
    box-shadow: 0 2px 12px rgba(108,63,200,0.2);
  }
  .ws-action-btn--convert:hover:not(:disabled) {
    box-shadow: 0 6px 22px rgba(108,63,200,0.38);
  }

  .ws-action-btn--withdraw {
    background: rgba(52,211,153,0.07);
    border: 1px solid rgba(52,211,153,0.18);
    color: #34D399;
  }
  .ws-action-btn--withdraw:hover:not(:disabled) {
    background: rgba(52,211,153,0.12);
    border-color: rgba(52,211,153,0.3);
  }

  /* ── History ── */
  .ws-history {
    background: #080613;
    border: 1px solid rgba(255,255,255,0.06);
    border-radius: 14px;
    overflow: hidden;
  }

  .ws-history-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 14px 18px 12px;
    border-bottom: 1px solid rgba(255,255,255,0.04);
    flex-wrap: wrap;
    gap: 10px;
  }

  .ws-history-title {
    font-size: 13px;
    font-weight: 700;
    color: #fff;
    letter-spacing: -0.01em;
  }

  .ws-hist-tabs {
    display: flex;
    gap: 3px;
  }

  .ws-hist-tab {
    padding: 4px 10px;
    border-radius: 5px;
    font-size: 10px;
    font-weight: 600;
    font-family: 'Space Mono', monospace;
    color: rgba(255,255,255,0.25);
    background: transparent;
    border: 1px solid transparent;
    cursor: pointer;
    transition: all 0.15s;
    white-space: nowrap;
  }

  .ws-hist-tab:hover { color: rgba(255,255,255,0.5); }

  .ws-hist-tab--active {
    color: #fff;
    background: rgba(255,255,255,0.06);
    border-color: rgba(255,255,255,0.09);
  }

  .ws-history-list { padding: 4px 0; }

  .ws-history-empty {
    padding: 24px;
    text-align: center;
    font-size: 11.5px;
    font-family: 'Space Mono', monospace;
    color: rgba(255,255,255,0.15);
  }

  /* ── Tx row ── */
  .ws-tx-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 9px 18px;
    gap: 12px;
    transition: background 0.13s;
  }
  .ws-tx-row:hover { background: rgba(255,255,255,0.018); }

  .ws-tx-left {
    display: flex;
    align-items: center;
    gap: 11px;
    min-width: 0;
    flex: 1;
  }

  .ws-tx-icon {
    width: 30px; height: 30px;
    min-width: 30px;
    border-radius: 7px;
    display: flex; align-items: center; justify-content: center;
  }

  .ws-tx-info { min-width: 0; }

  .ws-tx-label {
    font-size: 12px;
    font-weight: 600;
    color: rgba(255,255,255,0.7);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 280px;
    margin-bottom: 2px;
  }

  .ws-tx-date {
    font-size: 9.5px;
    font-family: 'Space Mono', monospace;
    color: rgba(255,255,255,0.16);
    letter-spacing: 0.02em;
  }

  /* ── Modal overlay ── */
  .ws-overlay {
    position: fixed; inset: 0;
    background: rgba(4,2,12,0.88);
    backdrop-filter: blur(8px);
    z-index: 300;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 16px;
    animation: ws-up 0.18s ease;
  }

  .ws-modal {
    background: #0D0A1E;
    border: 1px solid rgba(108,63,200,0.18);
    border-radius: 18px;
    padding: 24px;
    width: 100%;
    max-width: 400px;
    box-shadow: 0 32px 80px rgba(0,0,0,0.65), 0 0 0 1px rgba(255,255,255,0.03);
    animation: ws-in 0.22s ease;
  }

  .ws-modal-head {
    display: flex;
    align-items: flex-start;
    gap: 13px;
    margin-bottom: 20px;
  }

  .ws-modal-icon {
    width: 38px; height: 38px; min-width: 38px;
    background: var(--mb);
    border: 1px solid color-mix(in srgb, var(--mc) 22%, transparent);
    border-radius: 10px;
    display: flex; align-items: center; justify-content: center;
    color: var(--mc);
  }

  .ws-modal-title {
    font-size: 17px;
    font-weight: 800;
    color: #F2EEF8;
    letter-spacing: -0.025em;
    margin-bottom: 3px;
  }

  .ws-modal-sub {
    font-size: 10.5px;
    font-family: 'Space Mono', monospace;
    color: rgba(242,238,248,0.28);
    letter-spacing: 0.02em;
    line-height: 1.4;
  }

  /* Source selector */
  .ws-source-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
    margin-bottom: 14px;
  }

  .ws-source-opt {
    position: relative;
    padding: 11px 13px;
    background: rgba(255,255,255,0.02);
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 10px;
    text-align: left;
    cursor: pointer;
    transition: all 0.18s;
    overflow: hidden;
  }

  .ws-source-opt:not(:disabled):hover {
    background: rgba(255,255,255,0.04);
    border-color: color-mix(in srgb, var(--sc) 30%, transparent);
  }

  .ws-source-opt--active {
    background: color-mix(in srgb, var(--sc) 8%, transparent) !important;
    border-color: color-mix(in srgb, var(--sc) 35%, transparent) !important;
  }

  .ws-source-opt--locked { opacity: 0.4; cursor: not-allowed; }

  .ws-source-opt-label {
    display: block;
    font-size: 10px;
    font-weight: 600;
    font-family: 'Space Mono', monospace;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: rgba(255,255,255,0.3);
    margin-bottom: 5px;
  }

  .ws-source-opt-value {
    display: block;
    font-size: 15px;
    font-weight: 800;
    letter-spacing: -0.03em;
    line-height: 1;
  }

  .ws-source-opt-lock {
    display: flex;
    align-items: center;
    gap: 3px;
    font-size: 9px;
    font-family: 'Space Mono', monospace;
    color: rgba(255,255,255,0.18);
    margin-top: 5px;
  }

  .ws-source-opt-check {
    position: absolute;
    top: 8px; right: 8px;
  }

  /* Modal body */
  .ws-modal-body {
    background: rgba(255,255,255,0.018);
    border: 1px solid rgba(255,255,255,0.06);
    border-radius: 10px;
    padding: 14px;
    margin-bottom: 14px;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .ws-modal-field {
    display: flex;
    flex-direction: column;
    gap: 7px;
  }

  .ws-modal-field-label {
    font-size: 10px;
    font-weight: 600;
    font-family: 'Space Mono', monospace;
    letter-spacing: 0.07em;
    text-transform: uppercase;
    color: rgba(242,238,248,0.22);
  }

  .ws-modal-input {
    width: 100%;
    background: rgba(255,255,255,0.04);
    border: 1px solid rgba(255,255,255,0.09);
    border-radius: 8px;
    padding: 10px 13px;
    font-family: 'Space Mono', monospace;
    font-size: 15px;
    font-weight: 700;
    color: #F2EEF8;
    outline: none;
    transition: border-color 0.18s, background 0.18s;
  }
  .ws-modal-input:focus {
    border-color: rgba(108,63,200,0.45);
    background: rgba(108,63,200,0.05);
  }
  .ws-modal-input::placeholder { color: rgba(242,238,248,0.18); font-weight: 400; }
  .ws-modal-input:disabled { opacity: 0.35; cursor: not-allowed; }

  .ws-modal-preview {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-top: 2px;
  }

  .ws-modal-preview-label {
    font-size: 10px;
    font-weight: 600;
    font-family: 'Space Mono', monospace;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: rgba(242,238,248,0.22);
  }

  .ws-modal-preview-value {
    font-family: 'Space Mono', monospace;
    font-size: 14px;
    font-weight: 700;
    color: rgba(242,238,248,0.55);
  }

  .ws-modal-error {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 9px 12px;
    background: rgba(248,113,113,0.06);
    border: 1px solid rgba(248,113,113,0.15);
    border-radius: 8px;
    font-size: 11.5px;
    color: rgba(248,113,113,0.85);
    font-family: 'Space Mono', monospace;
    margin-bottom: 12px;
  }

  /* Modal actions */
  .ws-modal-actions {
    display: flex;
    gap: 8px;
    justify-content: flex-end;
  }

  .ws-btn-ghost {
    padding: 9px 15px;
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 8px;
    font-family: 'Bricolage Grotesque', sans-serif;
    font-size: 12.5px;
    font-weight: 600;
    color: rgba(242,238,248,0.35);
    cursor: pointer;
    transition: background 0.15s, color 0.15s;
  }
  .ws-btn-ghost:hover:not(:disabled) { background: rgba(255,255,255,0.07); color: #F2EEF8; }
  .ws-btn-ghost:disabled { opacity: 0.35; cursor: not-allowed; }

  .ws-btn-primary {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    padding: 9px 18px;
    background: var(--pb);
    border: none;
    border-radius: 8px;
    font-family: 'Bricolage Grotesque', sans-serif;
    font-size: 12.5px;
    font-weight: 700;
    color: #fff;
    cursor: pointer;
    transition: transform 0.16s, box-shadow 0.2s, opacity 0.16s;
  }
  .ws-btn-primary:hover:not(:disabled) {
    transform: translateY(-1px);
    box-shadow: 0 8px 22px var(--ps);
  }
  .ws-btn-primary:disabled { opacity: 0.4; cursor: not-allowed; transform: none; }

  .ws-loader {
    width: 12px; height: 12px;
    border: 1.5px solid rgba(255,255,255,0.22);
    border-top-color: #fff;
    border-radius: 50%;
    animation: ws-spin 0.7s linear infinite;
  }

  /* ── Responsive ── */
  @media (max-width: 640px) {
    .ws-card-header { padding: 12px 14px 10px; }
    .ws-card-header-right { width: 100%; margin-left: 0; justify-content: space-between; }
    .ws-strip-item  { padding: 13px 14px; }
    .ws-strip-value { font-size: 16px; }
    .ws-history-head { padding: 12px 14px 10px; }
    .ws-tx-row { padding: 9px 14px; }
    .ws-hist-tabs { overflow-x: auto; scrollbar-width: none; }
    .ws-hist-tabs::-webkit-scrollbar { display: none; }
    .ws-actions { flex-direction: column; }
    .ws-action-btn { width: 100%; justify-content: center; }
  }

  @media (max-width: 400px) {
    .ws-strip { grid-template-columns: 1fr; }
    .ws-strip-item:not(:last-child) { border-right: none; border-bottom: 1px solid rgba(255,255,255,0.04); }
    .ws-strip-item::after { width: 2px; height: 100%; top: 0; left: 0; }
    .ws-source-grid { grid-template-columns: 1fr; }
    .ws-modal { padding: 18px 16px; }
  }
`