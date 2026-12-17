import { useState, useEffect } from 'react'
import { useMoney } from '../../../shared/hooks/useMoney'
import CommissionsAccessDenied from './CommissionsAccessDenied'
import ConvertPage from './ConvertPage'
import WithdrawPage from './WithdrawPage'

// ─── Helpers ──────────────────────────────────────────────────────────────────
const fmtPts = (v) => (Number(v) || 0).toLocaleString('fr-FR')
const fmtDate = (d) => d
  ? new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })
  : '—'

// ─── Status badge ─────────────────────────────────────────────────────────────
const STATUS_CFG = {
  en_attente: { label: 'En attente', color: '#92400E', bg: '#FFFBEB', border: '#FDE68A' },
  valide:     { label: 'Validé',     color: '#166534', bg: '#F0FDF4', border: '#BBF7D0' },
  refuse:     { label: 'Refusé',     color: '#991B1B', bg: '#FEF2F2', border: '#FECACA' },
  annule:     { label: 'Annulé',     color: '#3F3F46', bg: '#F4F4F5', border: '#E4E4E7' },
}

const StatusBadge = ({ statut }) => {
  const c = STATUS_CFG[statut] || STATUS_CFG.en_attente
  return (
    <span
      className="ws-badge"
      style={{ color: c.color, background: c.bg, borderColor: c.border }}
    >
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
const IconExternal = ({ size = 11 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6" />
    <polyline points="15 3 21 3 21 9" />
    <line x1="10" y1="14" x2="21" y2="3" />
  </svg>
)

// ─── Transaction row ──────────────────────────────────────────────────────────
const TxRow = ({ tx, type, fmtAgc, fmtFiat }) => {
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
        <div className="ws-tx-icon">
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

// ─── Stat strip ───────────────────────────────────────────────────────────────
const StatStrip = ({ items }) => (
  <div className="ws-strip">
    {items.map((item, i) => (
      <div key={i} className="ws-strip-item">
        <span className="ws-strip-label">{item.label}</span>
        <span className="ws-strip-value">{item.value}</span>
      </div>
    ))}
  </div>
)

// ─── WalletSummary ────────────────────────────────────────────────────────────
export default function WalletSummary({
  stats, conversions, commissions, retraits, bonus = [],
  minUsd, userPoints,
  converting, withdrawing, convertError, withdrawError,
  onConvert, onWithdraw,
}) {
  const { mode, formatAs } = useMoney()

  const [activeFiatCurrency, setActiveFiatCurrency] = useState(
    mode === 'XOF' || mode === 'USD' ? mode : 'XOF'
  )
  useEffect(() => {
    if (mode === 'XOF' || mode === 'USD') setActiveFiatCurrency(mode)
  }, [mode])

  const [showConvert, setShowConvert]   = useState(false)
  const [showWithdraw, setShowWithdraw] = useState(false)
  const [histTab, setHistTab]           = useState('all')
  const [filterLoading, setFilterLoading] = useState(false)

  // ── Busy local : garantit un spinner minimum ~800 ms ──
  const [busyConvert, setBusyConvert]   = useState(false)
  const [busyWithdraw, setBusyWithdraw] = useState(false)

  const fmtAgc  = (v) => formatAs(v, 'usd', 'AGC').formatted
  const fmtFiat = (v) => formatAs(v, 'usd', activeFiatCurrency).formatted

  const handleConvert = async (pts) => {
    if (busyConvert) return
    setBusyConvert(true)
    const start = Date.now()
    try {
      const r = await onConvert(pts)
      const elapsed = Date.now() - start
      const remaining = Math.max(0, 800 - elapsed)
      if (remaining > 0) await new Promise(res => setTimeout(res, remaining))
      setBusyConvert(false)
      if (r?.success) setShowConvert(false)
    } catch {
      setBusyConvert(false)
    }
  }

  const handleWithdraw = async (amt, src) => {
    if (busyWithdraw) return
    setBusyWithdraw(true)
    const start = Date.now()
    try {
      const r = await onWithdraw(amt, src)
      const elapsed = Date.now() - start
      const remaining = Math.max(0, 800 - elapsed)
      if (remaining > 0) await new Promise(res => setTimeout(res, remaining))
      setBusyWithdraw(false)
      if (r?.success) setShowWithdraw(false)
    } catch {
      setBusyWithdraw(false)
    }
  }

  const handleTabChange = (key) => {
    if (key === histTab) return
    setFilterLoading(true)
    setHistTab(key)
    setTimeout(() => setFilterLoading(false), 280)
  }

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

        {/* ── Wallet AGC ── */}
        <div className="ws-card">
          <div className="ws-card-header">
            <div className="ws-card-header-left">
              <div className="ws-card-tag">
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
            { label: 'Total converti', value: fmtAgc(stats.total_converti_usd) },
            { label: 'Total retiré',   value: fmtAgc(stats.total_retire_points) },
            { label: 'Solde',          value: fmtAgc(stats.solde_points_usd) },
          ]} />
        </div>

        {/* ── Wallet FIAT ── */}
        {!stats.has_unlock_product ? (
          <CommissionsAccessDenied
            criteriaLabel="Critère principal :"
            criteriaText="Effectuer un premier achat"
            onUnlock={() => {}}
          />
        ) : (
          <div className="ws-card">
            <div className="ws-card-header">
              <div className="ws-card-header-left">
                <div className="ws-card-tag">
                  <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <line x1="12" y1="1" x2="12" y2="23" />
                    <path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6" />
                  </svg>
                  Commissions
                </div>
                <h2 className="ws-card-title">Wallet FIAT</h2>
              </div>

              <div className="ws-card-header-right">
                <div className="ws-fiat-toggle" role="tablist" aria-label="Devise d'affichage">
                  {['XOF', 'USD'].map(c => (
                    <button
                      key={c}
                      role="tab"
                      aria-selected={activeFiatCurrency === c}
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
              { label: 'Total gagné', value: fmtFiat(stats.total_commissions_usd) },
              { label: 'Total retiré', value: fmtFiat(stats.commissions_retirees) },
              { label: 'Solde',        value: fmtFiat(stats.solde_commissions_usd) },
            ]} />
          </div>
        )}

        {/* ── Actions ── */}
        <div className="ws-actions">
          <button
            type="button"
            className="ws-action-btn ws-action-btn--primary"
            onClick={() => setShowConvert(true)}
          >
            <IconConvert size={13} />
            Convertir des points en AGC
          </button>
          <button
            type="button"
            className="ws-action-btn ws-action-btn--ghost"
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
                  { key: 'all',        label: 'Tout' },
                  { key: 'commission', label: 'Commissions' },
                  { key: 'conversion', label: 'Conversions' },
                  { key: 'retrait',    label: 'Retraits' },
                ].map(t => (
                  <button
                    key={t.key}
                    type="button"
                    className={`ws-hist-tab ${histTab === t.key ? 'ws-hist-tab--active' : ''}`}
                    onClick={() => handleTabChange(t.key)}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {filterLoading ? (
              <div className="ws-list-spinner" role="status" aria-live="polite">
                <span className="ws-spinner" aria-hidden="true" />
                <span className="ws-sr">Chargement…</span>
              </div>
            ) : filteredTx.length === 0 ? (
              <div className="ws-history-empty">Aucune transaction dans cette catégorie</div>
            ) : (
              <div className="ws-history-list">
                {filteredTx.slice(0, 12).map(tx => (
                  <TxRow key={tx.id} tx={tx} type={tx._type} fmtAgc={fmtAgc} fmtFiat={fmtFiat} />
                ))}
              </div>
            )}

            <div className="ws-history-foot">
              <a href="/gains/historique" className="ws-history-link">
                Voir toute l'historique
                <IconExternal size={11} />
              </a>
            </div>
          </div>
        )}

      </div>

      {showConvert && (
        <ConvertPage
          userPoints={userPoints}
          onConfirm={handleConvert}
          onClose={() => setShowConvert(false)}
          loading={busyConvert || converting}
          error={convertError}
        />
      )}

      {showWithdraw && (
        <WithdrawPage
          soldeCommissions={stats.solde_commissions_usd}
          soldePoints={stats.solde_points_usd}
          pointsDebloque={stats.points_retrait_debloque}
          minUsd={minUsd}
          activeFiatCurrency={activeFiatCurrency}
          onConfirm={handleWithdraw}
          onClose={() => setShowWithdraw(false)}
          loading={busyWithdraw || withdrawing}
          error={withdrawError}
        />
      )}
    </>
  )
}

// ─── CSS ──────────────────────────────────────────────────────────────────────
const CSS = `
  @keyframes ws-up   { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: translateY(0); } }
  @keyframes ws-spin { to { transform: rotate(360deg); } }

  .ws-root {
    --ink:       #0A0A0A;
    --ink-2:     #52525B;
    --ink-3:     #A1A1AA;
    --line:      #E4E4E7;
    --line-2:    #D4D4D8;
    --fill:      #F4F4F5;
    --fill-2:    #FAFAFA;
    --card:      #FFFFFF;
    --mono:      var(--font-mono, 'Space Mono', ui-monospace, monospace);

    --elev-1: 0 1px 2px rgba(10, 10, 10, 0.04), 0 2px 6px -2px rgba(10, 10, 10, 0.04);
    --elev-2: 0 1px 2px rgba(10, 10, 10, 0.05), 0 6px 16px -4px rgba(10, 10, 10, 0.08);

    --ok-bg:      #14532D;
    --ok-bg-2:    #166534;
    --ok-fg:      #86EFAC;
    --warn-bg:    #78350F;
    --warn-bg-2:  #92400E;
    --warn-fg:    #FDE68A;

    color-scheme: light;
    display: flex;
    flex-direction: column;
    gap: 12px;
    animation: ws-up 0.3s ease backwards;
  }
  .ws-root, .ws-root *, .ws-root *::before, .ws-root *::after { box-sizing: border-box; }

  .ws-sr {
    position: absolute;
    width: 1px; height: 1px;
    margin: -1px; padding: 0;
    overflow: hidden;
    clip: rect(0 0 0 0);
    white-space: nowrap;
    border: 0;
  }

  .ws-card {
    background: var(--card);
    border: 1px solid var(--line);
    border-radius: 12px;
    overflow: hidden;
    box-shadow: var(--elev-1);
    transition: box-shadow 200ms ease, border-color 200ms ease;
  }
  .ws-card:hover {
    box-shadow: var(--elev-2);
    border-color: var(--line-2);
  }

  .ws-card-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 14px 18px;
    border-bottom: 1px solid var(--line);
    gap: 10px;
    flex-wrap: wrap;
  }
  .ws-card-header-left  { display: flex; align-items: center; gap: 10px; min-width: 0; }
  .ws-card-header-right { display: flex; align-items: center; gap: 8px; margin-left: auto; }

  .ws-card-tag {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    font-size: 9.5px;
    font-weight: 600;
    font-family: var(--mono);
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--ink-2);
    background: var(--fill);
    border: 1px solid var(--line);
    border-radius: 5px;
    padding: 3px 7px;
    flex-shrink: 0;
  }
  .ws-card-title {
    margin: 0;
    font-size: 14px;
    font-weight: 650;
    color: var(--ink);
    letter-spacing: -0.015em;
    line-height: 1.1;
  }

  .ws-lock-badge {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    font-size: 10.5px;
    font-weight: 650;
    font-family: var(--mono);
    letter-spacing: 0.03em;
    padding: 4px 10px;
    border-radius: 100px;
    white-space: nowrap;
    flex-shrink: 0;
    border: 1px solid transparent;
    box-shadow:
      inset 0 1px 0 rgba(255, 255, 255, 0.14),
      0 1px 2px rgba(10, 10, 10, 0.10);
  }
  .ws-lock-badge--ok     { color: var(--ok-fg);   background: var(--ok-bg);   border-color: var(--ok-bg-2); }
  .ws-lock-badge--locked { color: var(--warn-fg); background: var(--warn-bg); border-color: var(--warn-bg-2); }

  .ws-fiat-toggle {
    display: inline-flex;
    gap: 2px;
    padding: 2px;
    background: var(--fill);
    border: 1px solid var(--line);
    border-radius: 7px;
    box-shadow: inset 0 1px 2px rgba(10, 10, 10, 0.04);
  }
  .ws-fiat-btn {
    padding: 3px 9px;
    font-size: 9.5px;
    font-weight: 700;
    font-family: var(--mono);
    letter-spacing: 0.06em;
    color: var(--ink-2);
    background: transparent;
    border: none;
    border-radius: 5px;
    cursor: pointer;
    transition: background 150ms, color 150ms, box-shadow 150ms;
  }
  .ws-fiat-btn:hover { color: var(--ink); }
  .ws-fiat-btn--active {
    color: var(--ink);
    background: var(--card);
    box-shadow: 0 1px 2px rgba(10, 10, 10, 0.10), 0 0 0 1px rgba(10, 10, 10, 0.02);
  }
  .ws-fiat-btn:focus-visible { outline: 2px solid var(--ink); outline-offset: 1px; }

  .ws-strip {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    background: var(--fill);
  }
  .ws-strip-item { padding: 16px 18px; }
  .ws-strip-item:not(:last-child) { border-right: 1px solid var(--line); }

  .ws-strip-label {
    display: block;
    font-size: 10px;
    font-weight: 500;
    font-family: var(--mono);
    letter-spacing: 0.05em;
    text-transform: uppercase;
    color: var(--ink-2);
    margin-bottom: 8px;
  }
  .ws-strip-value {
    display: block;
    font-size: clamp(16px, 2.2vw, 20px);
    font-weight: 650;
    font-variant-numeric: tabular-nums;
    color: var(--ink);
    letter-spacing: -0.025em;
    line-height: 1;
  }

  .ws-actions { display: flex; gap: 8px; flex-wrap: wrap; }

  .ws-action-btn {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    padding: 10px 15px;
    border-radius: 9px;
    font-family: inherit;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    white-space: nowrap;
    transition: background 150ms, border-color 150ms, color 150ms, transform 120ms,
                opacity 120ms, box-shadow 200ms;
    border: 1px solid transparent;
  }
  .ws-action-btn:hover:not(:disabled) { transform: translateY(-1px); }
  .ws-action-btn:active:not(:disabled) { transform: scale(0.98); }
  .ws-action-btn:disabled { opacity: 0.4; cursor: not-allowed; }
  .ws-action-btn:focus-visible { outline: 2px solid var(--ink); outline-offset: 2px; }

  .ws-action-btn--primary {
    background: var(--ink);
    color: #FFFFFF;
    border-color: var(--ink);
    box-shadow: 0 1px 2px rgba(10, 10, 10, 0.12);
  }
  .ws-action-btn--primary:hover:not(:disabled) {
    background: #27272A;
    border-color: #27272A;
    box-shadow: 0 4px 12px -2px rgba(10, 10, 10, 0.18);
  }

  .ws-action-btn--ghost {
    background: var(--card);
    color: var(--ink);
    border-color: var(--line);
    box-shadow: var(--elev-1);
  }
  .ws-action-btn--ghost:hover:not(:disabled) {
    background: var(--fill-2);
    border-color: var(--line-2);
    box-shadow: var(--elev-2);
  }

  .ws-history {
    background: var(--card);
    border: 1px solid var(--line);
    border-radius: 12px;
    overflow: hidden;
    box-shadow: var(--elev-1);
  }
  .ws-history-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 14px 18px;
    border-bottom: 1px solid var(--line);
    flex-wrap: wrap;
    gap: 10px;
  }
  .ws-history-title {
    font-size: 13px;
    font-weight: 650;
    color: var(--ink);
    letter-spacing: -0.01em;
  }

  .ws-hist-tabs { display: flex; gap: 2px; }
  .ws-hist-tab {
    padding: 4px 10px;
    border-radius: 6px;
    font-size: 11px;
    font-weight: 600;
    font-family: var(--mono);
    color: var(--ink-2);
    background: transparent;
    border: 1px solid transparent;
    cursor: pointer;
    transition: background 150ms, color 150ms;
    white-space: nowrap;
  }
  .ws-hist-tab:hover { color: var(--ink); background: var(--fill); }
  .ws-hist-tab--active { color: var(--ink); background: var(--fill); }
  .ws-hist-tab:focus-visible { outline: 2px solid var(--ink); outline-offset: 1px; }

  .ws-history-list { padding: 2px 0; }
  .ws-history-empty {
    padding: 28px;
    text-align: center;
    font-size: 12px;
    color: var(--ink-3);
  }

  .ws-list-spinner {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 42px 0;
  }
  .ws-spinner {
    display: inline-block;
    width: 20px; height: 20px;
    border: 2px solid var(--line);
    border-top-color: var(--ink);
    border-radius: 50%;
    animation: ws-spin 0.65s linear infinite;
  }

  .ws-history-foot {
    padding: 14px 18px;
    border-top: 1px solid var(--line);
    text-align: center;
  }
  .ws-history-link {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    font-size: 12.5px;
    font-weight: 600;
    color: var(--ink);
    text-decoration: underline;
    text-decoration-thickness: 1px;
    text-underline-offset: 3px;
    text-decoration-color: var(--ink-3);
    transition: text-decoration-color 150ms, color 150ms;
  }
  .ws-history-link:hover { text-decoration-color: var(--ink); }
  .ws-history-link:focus-visible {
    outline: 2px solid var(--ink);
    outline-offset: 2px;
    border-radius: 3px;
  }
  .ws-history-link svg { color: var(--ink-2); flex-shrink: 0; }

  .ws-tx-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 11px 18px;
    gap: 12px;
    transition: background 130ms;
  }
  .ws-tx-row:hover { background: var(--fill-2); }
  .ws-tx-row:not(:last-child) { border-bottom: 1px solid rgba(228, 228, 231, 0.7); }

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
    flex-shrink: 0;
    background: var(--fill);
    border: 1px solid var(--line);
    color: var(--ink-2);
  }
  .ws-tx-info { min-width: 0; }
  .ws-tx-label {
    margin: 0;
    font-size: 12.5px;
    font-weight: 550;
    color: var(--ink);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 280px;
  }
  .ws-tx-date {
    margin: 2px 0 0;
    font-size: 10.5px;
    color: var(--ink-3);
  }

  .ws-badge {
    display: inline-flex;
    align-items: center;
    padding: 3px 8px;
    border-radius: 5px;
    border: 1px solid;
    font-size: 9.5px;
    font-weight: 700;
    font-family: var(--mono);
    letter-spacing: 0.06em;
    text-transform: uppercase;
    white-space: nowrap;
    flex-shrink: 0;
  }

  @media (max-width: 640px) {
    .ws-card-header { padding: 12px 14px; }
    .ws-card-header-right { width: 100%; margin-left: 0; justify-content: space-between; }
    .ws-strip-item { padding: 14px 14px; }
    .ws-history-head { padding: 12px 14px; }
    .ws-tx-row { padding: 11px 14px; }
    .ws-hist-tabs { overflow-x: auto; scrollbar-width: none; }
    .ws-hist-tabs::-webkit-scrollbar { display: none; }
    .ws-actions { flex-direction: column; }
    .ws-action-btn { width: 100%; justify-content: center; }
    .ws-history-foot { padding: 12px 14px; }
  }
  @media (max-width: 400px) {
    .ws-strip { grid-template-columns: 1fr; }
    .ws-strip-item:not(:last-child) { border-right: none; border-bottom: 1px solid var(--line); }
  }

  @media (prefers-reduced-motion: reduce) {
    .ws-root { animation: none; }
    .ws-card, .ws-action-btn, .ws-tx-row,
    .ws-fiat-btn, .ws-hist-tab, .ws-history-link { transition: none; }
    .ws-spinner { animation-duration: 2s; }
  }
`