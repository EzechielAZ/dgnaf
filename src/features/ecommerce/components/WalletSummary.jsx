import { useState } from 'react'

// ─── Helpers ──────────────────────────────────────────────────────────────────
const fmtUsd = (v) => `$${(Number(v) || 0).toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
const fmtPts = (v) => (Number(v) || 0).toLocaleString()
const fmtDate = (d) => d ? new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) : '—'

// ─── Status badge ─────────────────────────────────────────────────────────────
const STATUS_CFG = {
  en_attente: { label: 'En attente', color: '#F97316', bg: 'rgba(249,115,22,0.08)', border: 'rgba(249,115,22,0.18)' },
  valide:     { label: 'Validé',     color: '#4ADE80', bg: 'rgba(74,222,128,0.08)',  border: 'rgba(74,222,128,0.18)' },
  refuse:     { label: 'Refusé',     color: '#EF4444', bg: 'rgba(239,68,68,0.08)',   border: 'rgba(239,68,68,0.18)' },
  annule:     { label: 'Annulé',     color: '#6B7280', bg: 'rgba(107,114,128,0.08)', border: 'rgba(107,114,128,0.18)' },
}

const StatusBadge = ({ statut }) => {
  const cfg = STATUS_CFG[statut] || STATUS_CFG.en_attente
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center',
      padding: '2px 8px', borderRadius: 4,
      fontSize: 9, fontWeight: 700,
      fontFamily: 'Space Mono, monospace',
      letterSpacing: '0.06em', textTransform: 'uppercase',
      color: cfg.color, background: cfg.bg,
      border: `1px solid ${cfg.border}`,
    }}>
      {cfg.label}
    </span>
  )
}

// ─── Transaction row ──────────────────────────────────────────────────────────
const TxRow = ({ tx, type }) => {
  const isConversion = type === 'conversion'
  const date = fmtDate(tx.created_at)

  return (
    <div className="ws-tx-row">
      <div className="ws-tx-left">
        <div className="ws-tx-icon" style={{
          background: isConversion ? 'rgba(108,63,200,0.08)' : 'rgba(43,111,232,0.08)',
          border: `1px solid ${isConversion ? 'rgba(108,63,200,0.16)' : 'rgba(43,111,232,0.16)'}`,
          color: isConversion ? '#A78BFA' : '#60A5FA',
        }}>
          {isConversion ? (
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 014-4h14"/>
              <polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 01-4 4H3"/>
            </svg>
          ) : (
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 2v20M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/>
            </svg>
          )}
        </div>
        <div>
          <p className="ws-tx-label">
            {isConversion
              ? `${fmtPts(tx.points_utilises)} pts → ${fmtUsd(tx.montant_usd)}`
              : `Retrait ${fmtUsd(tx.montant_usd)}`
            }
          </p>
          <p className="ws-tx-date">{date}</p>
        </div>
      </div>
      <StatusBadge statut={tx.statut} />
    </div>
  )
}

// ─── Stat card ────────────────────────────────────────────────────────────────
const WalletStat = ({ label, value, accent, index }) => (
  <div className="ws-stat" style={{ '--accent': accent, animationDelay: `${index * 60}ms` }}>
    <div className="ws-stat-inner">
      <div className="ws-stat-glow" />
      <p className="ws-stat-label">{label}</p>
      <p className="ws-stat-value">{value}</p>
    </div>
  </div>
)

// ─── Convert Modal ────────────────────────────────────────────────────────────
function ConvertModal({ rate, userPoints, onConfirm, onClose, loading, error }) {
  const [points, setPoints] = useState('')
  const parsed = parseInt(points) || 0
  const usd = parsed > 0 ? (parsed / rate).toFixed(2) : '0.00'
  const insufficient = parsed > userPoints

  return (
    <div className="ws-overlay" onClick={() => !loading && onClose()}>
      <div className="ws-modal" onClick={e => e.stopPropagation()}>
        <div className="ws-modal-head">
          <div className="ws-modal-icon" style={{ background: 'rgba(108,63,200,0.1)', border: '1px solid rgba(108,63,200,0.22)', color: '#A78BFA' }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 014-4h14"/>
              <polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 01-4 4H3"/>
            </svg>
          </div>
          <div>
            <h3 className="ws-modal-title">Convertir des points</h3>
            <p className="ws-modal-sub">Taux : {rate} pts = 1 USD</p>
          </div>
        </div>

        <div className="ws-modal-body">
          <div className="ws-modal-row">
            <span className="ws-modal-label">Solde disponible</span>
            <span className="ws-modal-value" style={{ color: '#A78BFA' }}>{fmtPts(userPoints)} pts</span>
          </div>
          <div className="ws-modal-sep" />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <label className="ws-modal-label">Points à convertir</label>
            <input
              type="number"
              className="ws-modal-input"
              placeholder={`Min. ${rate} pts`}
              value={points}
              min={rate}
              max={userPoints}
              onChange={e => setPoints(e.target.value)}
            />
          </div>
          <div className="ws-modal-sep" />
          <div className="ws-modal-row">
            <span className="ws-modal-label">Vous recevrez</span>
            <span className="ws-modal-value" style={{ color: '#4ADE80' }}>${usd}</span>
          </div>
        </div>

        {(error || insufficient) && (
          <div className="ws-modal-error">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
            {insufficient ? 'Solde de points insuffisant' : error}
          </div>
        )}

        <div className="ws-modal-actions">
          <button className="ws-modal-cancel" onClick={onClose} disabled={loading}>Annuler</button>
          <button
            className="ws-modal-confirm"
            style={{ background: 'linear-gradient(130deg, #6C3FC8, #2B6FE8)' }}
            onClick={() => onConfirm(parsed)}
            disabled={loading || parsed < rate || insufficient}
          >
            {loading ? <><div className="ws-loader" /> Conversion…</> : <>Convertir — {fmtPts(parsed)} pts</>}
          </button>
        </div>
      </div>
    </div>
  )
}

// ─── Withdraw Modal ───────────────────────────────────────────────────────────
function WithdrawModal({ solde, minUsd, onConfirm, onClose, loading, error }) {
  const [amount, setAmount] = useState('')
  const parsed = parseFloat(amount) || 0
  const insufficient = parsed > solde
  const belowMin = parsed < minUsd

  return (
    <div className="ws-overlay" onClick={() => !loading && onClose()}>
      <div className="ws-modal" onClick={e => e.stopPropagation()}>
        <div className="ws-modal-head">
          <div className="ws-modal-icon" style={{ background: 'rgba(74,222,128,0.1)', border: '1px solid rgba(74,222,128,0.22)', color: '#4ADE80' }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 2v20M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/>
            </svg>
          </div>
          <div>
            <h3 className="ws-modal-title">Demander un retrait</h3>
            <p className="ws-modal-sub">Minimum : ${minUsd} USD</p>
          </div>
        </div>

        <div className="ws-modal-body">
          <div className="ws-modal-row">
            <span className="ws-modal-label">Solde disponible</span>
            <span className="ws-modal-value" style={{ color: '#4ADE80' }}>{fmtUsd(solde)}</span>
          </div>
          <div className="ws-modal-sep" />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <label className="ws-modal-label">Montant à retirer (USD)</label>
            <input
              type="number"
              className="ws-modal-input"
              placeholder={`Min. $${minUsd}`}
              value={amount}
              min={minUsd}
              max={solde}
              step="0.01"
              onChange={e => setAmount(e.target.value)}
            />
          </div>
          <div className="ws-modal-sep" />
          <div className="ws-modal-row">
            <span className="ws-modal-label">Solde après</span>
            <span className="ws-modal-value">{fmtUsd(solde - parsed)}</span>
          </div>
        </div>

        {(error || insufficient || belowMin) && (
          <div className="ws-modal-error">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
            {insufficient ? 'Solde insuffisant' : belowMin ? `Minimum : $${minUsd}` : error}
          </div>
        )}

        <div className="ws-modal-actions">
          <button className="ws-modal-cancel" onClick={onClose} disabled={loading}>Annuler</button>
          <button
            className="ws-modal-confirm"
            style={{ background: 'linear-gradient(130deg, #4ADE80, #2B6FE8)' }}
            onClick={() => onConfirm(parsed)}
            disabled={loading || insufficient || belowMin || parsed <= 0}
          >
            {loading ? <><div className="ws-loader" /> Traitement…</> : <>Retirer {fmtUsd(parsed)}</>}
          </button>
        </div>
      </div>
    </div>
  )
}

// ─── WalletSummary ────────────────────────────────────────────────────────────
export default function WalletSummary({ wallet, stats, conversions, retraits, rate, minUsd, userPoints, converting, withdrawing, convertError, withdrawError, onConvert, onWithdraw }) {

  const [showConvert, setShowConvert]   = useState(false)
  const [showWithdraw, setShowWithdraw] = useState(false)

  const handleConvert = async (pts) => {
    const result = await onConvert(pts)
    if (result.success) setShowConvert(false)
  }

  const handleWithdraw = async (amt) => {
    const result = await onWithdraw(amt)
    if (result.success) setShowWithdraw(false)
  }

  const allTx = [
    ...conversions.map(t => ({ ...t, _type: 'conversion' })),
    ...retraits.map(t => ({ ...t, _type: 'retrait' })),
  ].sort((a, b) => new Date(b.created_at) - new Date(a.created_at))

  return (
    <>
      <style>{CSS}</style>
      <div className="ws-root">

        {/* Stats */}
        <div className="ws-stats">
          <WalletStat index={0} label="Solde disponible"  value={fmtUsd(stats.solde_disponible)}  accent="#4ADE80" />
          <WalletStat index={1} label="Total converti"    value={fmtUsd(stats.total_converti)}    accent="#A78BFA" />
          <WalletStat index={2} label="Total retiré"      value={fmtUsd(stats.total_retire)}      accent="#2B6FE8" />
        </div>

        {/* Retrait débloqué ou non */}
        <div className={`ws-unlock ${stats.retrait_debloque ? 'ws-unlock--ok' : 'ws-unlock--pending'}`}>
          {stats.retrait_debloque ? (
            <>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M5 13l4 4L19 7"/>
              </svg>
              Retrait débloqué
            </>
          ) : (
            <>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="11" width="18" height="11" rx="2"/>
                <path d="M7 11V7a5 5 0 0110 0v4"/>
              </svg>
              Retrait disponible le {fmtDate(stats.date_deblocage)}
            </>
          )}
        </div>

        {/* Actions */}
        <div className="ws-actions">
          <button className="ws-btn ws-btn--convert" onClick={() => setShowConvert(true)}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 014-4h14"/>
              <polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 01-4 4H3"/>
            </svg>
            Convertir des points
          </button>
          <button
            className="ws-btn ws-btn--withdraw"
            onClick={() => setShowWithdraw(true)}
            disabled={!stats.retrait_debloque}
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 2v20M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/>
            </svg>
            Demander un retrait
          </button>
        </div>

        {/* Historique */}
        {allTx.length > 0 && (
          <div className="ws-history">
            <div className="ws-history-head">
              <span className="ws-history-title">Historique</span>
              <span className="ws-history-count">{allTx.length}</span>
            </div>
            <div className="ws-history-list">
              {allTx.slice(0, 10).map(tx => (
                <TxRow key={tx.id} tx={tx} type={tx._type} />
              ))}
            </div>
          </div>
        )}

        {/* Modals */}
        {showConvert && (
          <ConvertModal
            rate={rate}
            userPoints={userPoints}
            onConfirm={handleConvert}
            onClose={() => setShowConvert(false)}
            loading={converting}
            error={convertError}
          />
        )}

        {showWithdraw && (
          <WithdrawModal
            solde={stats.solde_disponible}
            minUsd={minUsd}
            onConfirm={handleWithdraw}
            onClose={() => setShowWithdraw(false)}
            loading={withdrawing}
            error={withdrawError}
          />
        )}
      </div>
    </>
  )
}

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=Bricolage+Grotesque:opsz,wght@12..96,400;600;700;800&display=swap');

  @keyframes ws-fade { from{opacity:0;transform:translateY(7px)} to{opacity:1;transform:translateY(0)} }
  @keyframes ws-in   { from{opacity:0;transform:translateY(-6px)} to{opacity:1;transform:translateY(0)} }

  .ws-root { display: flex; flex-direction: column; gap: 14px; font-family: 'Bricolage Grotesque', sans-serif; }

  /* ── Stats ── */
  .ws-stats {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 10px;
  }

  .ws-stat {
    animation: ws-fade 0.35s ease both;
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 14px;
    transition: border-color 0.2s;
  }
  .ws-stat:hover { border-color: rgba(255,255,255,0.12); }

  .ws-stat-inner {
    background: #0C0918;
    border-radius: 13px;
    padding: 20px 18px;
    position: relative; overflow: hidden;
  }

  .ws-stat-glow {
    position: absolute; top: 0; right: 0;
    width: 70px; height: 70px;
    background: radial-gradient(circle at top right, var(--accent), transparent 70%);
    opacity: 0.07; pointer-events: none;
  }

  .ws-stat-label {
    font-size: 10px; font-weight: 700;
    font-family: 'Space Mono', monospace;
    letter-spacing: 0.07em; text-transform: uppercase;
    color: rgba(255,255,255,0.24);
    margin-bottom: 10px;
  }

  .ws-stat-value {
    font-size: 26px; font-weight: 800;
    color: #fff; letter-spacing: -0.04em; line-height: 1;
    color: var(--accent);
  }

  /* ── Unlock status ── */
  .ws-unlock {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 10px 16px;
    border-radius: 10px;
    font-size: 12px;
    font-weight: 600;
    font-family: 'Space Mono', monospace;
    letter-spacing: 0.04em;
  }

  .ws-unlock--ok {
    background: rgba(74,222,128,0.06);
    border: 1px solid rgba(74,222,128,0.16);
    color: #4ADE80;
  }

  .ws-unlock--pending {
    background: rgba(249,115,22,0.06);
    border: 1px solid rgba(249,115,22,0.16);
    color: #F97316;
  }

  /* ── Actions ── */
  .ws-actions {
    display: flex;
    gap: 10px;
    flex-wrap: wrap;
  }

  .ws-btn {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 10px 18px;
    border-radius: 9px;
    font-family: 'Bricolage Grotesque', sans-serif;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    border: none;
    transition: transform 0.18s, box-shadow 0.22s, opacity 0.18s;
  }

  .ws-btn:hover:not(:disabled) { transform: translateY(-1px); }
  .ws-btn:disabled { opacity: 0.4; cursor: not-allowed; transform: none; }

  .ws-btn--convert {
    background: linear-gradient(130deg, #6C3FC8, #2B6FE8);
    color: #fff;
  }
  .ws-btn--convert:hover:not(:disabled) {
    box-shadow: 0 8px 24px rgba(108,63,200,0.35);
  }

  .ws-btn--withdraw {
    background: rgba(74,222,128,0.08);
    border: 1px solid rgba(74,222,128,0.2);
    color: #4ADE80;
  }
  .ws-btn--withdraw:hover:not(:disabled) {
    background: rgba(74,222,128,0.14);
    border-color: rgba(74,222,128,0.35);
  }

  /* ── History ── */
  .ws-history {
    background: #0C0918;
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 14px;
    overflow: hidden;
  }

  .ws-history-head {
    display: flex; align-items: center; justify-content: space-between;
    padding: 16px 20px;
    border-bottom: 1px solid rgba(255,255,255,0.04);
  }

  .ws-history-title {
    font-size: 13px; font-weight: 700;
    color: #fff; letter-spacing: -0.01em;
  }

  .ws-history-count {
    font-size: 9.5px; font-weight: 600;
    font-family: 'Space Mono', monospace;
    color: rgba(255,255,255,0.2);
    background: rgba(255,255,255,0.04);
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 4px; padding: 2px 8px;
  }

  .ws-history-list { padding: 6px 0; }

  /* ── Tx row ── */
  .ws-tx-row {
    display: flex; align-items: center;
    justify-content: space-between;
    padding: 10px 20px; gap: 12px;
    transition: background 0.15s;
  }
  .ws-tx-row:hover { background: rgba(255,255,255,0.02); }

  .ws-tx-left {
    display: flex; align-items: center;
    gap: 12px; min-width: 0;
  }

  .ws-tx-icon {
    width: 32px; height: 32px;
    border-radius: 8px;
    display: flex; align-items: center; justify-content: center;
    flex-shrink: 0;
  }

  .ws-tx-label {
    font-size: 12px; font-weight: 600;
    color: rgba(255,255,255,0.75);
    white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    max-width: 260px;
  }

  .ws-tx-date {
    font-size: 10px;
    font-family: 'Space Mono', monospace;
    color: rgba(255,255,255,0.18);
    letter-spacing: 0.03em; margin-top: 2px;
  }

  /* ── Modal ── */
  .ws-overlay {
    position: fixed; inset: 0;
    background: rgba(4,3,10,0.85);
    backdrop-filter: blur(6px);
    z-index: 200;
    display: flex; align-items: center; justify-content: center;
    animation: ws-in 0.2s ease;
  }

  .ws-modal {
    background: #0F0C20;
    border: 1px solid rgba(108,63,200,0.2);
    border-radius: 16px;
    padding: 28px;
    width: 100%; max-width: 380px;
    box-shadow: 0 24px 80px rgba(0,0,0,0.6);
    animation: ws-in 0.25s ease;
  }

  .ws-modal-head {
    display: flex; align-items: center;
    gap: 14px; margin-bottom: 24px;
  }

  .ws-modal-icon {
    width: 40px; height: 40px;
    border-radius: 10px;
    display: grid; place-items: center;
    flex-shrink: 0;
  }

  .ws-modal-title {
    font-family: 'Bricolage Grotesque', sans-serif;
    font-size: 18px; font-weight: 800;
    color: #F0EDF8; letter-spacing: -0.02em;
    margin-bottom: 3px;
  }

  .ws-modal-sub {
    font-size: 11px; font-weight: 400;
    font-family: 'Space Mono', monospace;
    color: rgba(240,237,248,0.3);
    letter-spacing: 0.03em;
  }

  .ws-modal-body {
    background: rgba(255,255,255,0.02);
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 10px;
    padding: 16px; margin-bottom: 16px;
    display: flex; flex-direction: column; gap: 12px;
  }

  .ws-modal-row {
    display: flex; align-items: center;
    justify-content: space-between;
  }

  .ws-modal-label {
    font-size: 11px; font-weight: 600;
    font-family: 'Space Mono', monospace;
    letter-spacing: 0.06em; text-transform: uppercase;
    color: rgba(240,237,248,0.25);
  }

  .ws-modal-value {
    font-family: 'Space Mono', monospace;
    font-size: 13px; font-weight: 700;
    color: #F0EDF8;
  }

  .ws-modal-sep {
    height: 1px;
    background: rgba(255,255,255,0.06);
  }

  .ws-modal-input {
    width: 100%;
    background: rgba(255,255,255,0.04);
    border: 1px solid rgba(255,255,255,0.1);
    border-radius: 8px;
    padding: 10px 14px;
    font-family: 'Space Mono', monospace;
    font-size: 14px; font-weight: 700;
    color: #F0EDF8;
    outline: none;
    transition: border-color 0.2s, background 0.2s;
  }
  .ws-modal-input:focus {
    border-color: rgba(108,63,200,0.5);
    background: rgba(108,63,200,0.06);
  }
  .ws-modal-input::placeholder { color: rgba(240,237,248,0.2); font-weight: 400; }

  .ws-modal-error {
    display: flex; align-items: center; gap: 8px;
    padding: 10px 12px;
    background: rgba(239,68,68,0.06);
    border: 1px solid rgba(239,68,68,0.18);
    border-radius: 8px;
    font-size: 12px; color: rgba(239,68,68,0.85);
    margin-bottom: 16px;
  }

  .ws-modal-actions {
    display: flex; gap: 10px;
    justify-content: flex-end;
  }

  .ws-modal-cancel {
    padding: 9px 16px;
    background: rgba(255,255,255,0.04);
    border: 1px solid rgba(255,255,255,0.08);
    border-radius: 8px;
    font-family: 'Bricolage Grotesque', sans-serif;
    font-size: 12.5px; font-weight: 600;
    color: rgba(240,237,248,0.4);
    cursor: pointer;
    transition: background 0.15s, color 0.15s;
  }
  .ws-modal-cancel:hover:not(:disabled) {
    background: rgba(255,255,255,0.07);
    color: #F0EDF8;
  }
  .ws-modal-cancel:disabled { opacity: 0.4; cursor: not-allowed; }

  .ws-modal-confirm {
    display: inline-flex; align-items: center; gap: 7px;
    padding: 9px 18px;
    border: none; border-radius: 8px;
    font-family: 'Bricolage Grotesque', sans-serif;
    font-size: 12.5px; font-weight: 700;
    color: #fff; cursor: pointer;
    transition: transform 0.18s, box-shadow 0.22s, opacity 0.18s;
  }
  .ws-modal-confirm:hover:not(:disabled) {
    transform: translateY(-1px);
    box-shadow: 0 8px 24px rgba(108,63,200,0.3);
  }
  .ws-modal-confirm:disabled { opacity: 0.4; cursor: not-allowed; transform: none; }

  .ws-loader {
    width: 13px; height: 13px;
    border: 1.5px solid rgba(255,255,255,0.25);
    border-top-color: #fff;
    border-radius: 50%;
    animation: spin 0.75s linear infinite;
  }
  @keyframes spin { to { transform: rotate(360deg); } }

  @media (max-width: 768px) {
    .ws-stats { grid-template-columns: 1fr; }
    .ws-actions { flex-direction: column; }
    .ws-btn { width: 100%; justify-content: center; }
  }
`