import { useState, useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { useMoney } from '../../../shared/hooks/useMoney'

const PRESETS = [25, 50, 75, 100]

/* ── Icons ─────────────────────────────────────────────────── */
const svgProps = {
  fill: 'none', stroke: 'currentColor', strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
}
const IconBack = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" strokeWidth="2" {...svgProps}>
    <line x1="19" y1="12" x2="5" y2="12" />
    <polyline points="12 19 5 12 12 5" />
  </svg>
)
const IconAlert = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" strokeWidth="2" {...svgProps}>
    <circle cx="12" cy="12" r="10" />
    <line x1="12" y1="8" x2="12" y2="12" />
    <line x1="12" y1="16" x2="12.01" y2="16" />
  </svg>
)
const IconCheck = ({ size = 11 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" strokeWidth="2.5" {...svgProps}>
    <path d="M5 13l4 4L19 7" />
  </svg>
)
const IconLock = ({ size = 11 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" strokeWidth="2" {...svgProps}>
    <rect x="3" y="11" width="18" height="11" rx="2" />
    <path d="M7 11V7a5 5 0 0110 0v4" />
  </svg>
)

/* ── Skeleton shimmer ──────────────────────────────────────── */
const Sk = ({ w = 80, h = 14, r = 6 }) => (
  <span className="wp-sk" style={{ width: w, height: h, borderRadius: r }} aria-hidden="true" />
)

/* ── Animated number ───────────────────────────────────────── */
function useTween(target, duration = 380) {
  const [value, setValue] = useState(target)
  const current = useRef(target)

  useEffect(() => {
    const reduce = typeof window !== 'undefined'
      && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (reduce || current.current === target) {
      current.current = target
      setValue(target)
      return undefined
    }
    const from = current.current
    const start = performance.now()
    let raf
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration)
      const eased = 1 - Math.pow(1 - t, 3)
      current.current = from + (target - from) * eased
      setValue(current.current)
      if (t < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [target, duration])

  return Math.round(value * 100) / 100
}

/* ── Page ──────────────────────────────────────────────────── */
export default function WithdrawPage({
  soldeCommissions, soldePoints, pointsDebloque,
  minUsd, activeFiatCurrency,
  onConfirm, onClose, loading, error,
}) {
  const { formatAs } = useMoney()
  const [source, setSource] = useState('commission')
  const [amount, setAmount] = useState('')

  const fmtFiat = (v) => formatAs(v, 'usd', activeFiatCurrency).formatted
  const fmtAgc  = (v) => formatAs(v, 'usd', 'AGC').formatted
  const fmtSource = (v) => (source === 'commission' ? fmtFiat(v) : fmtAgc(v))

  const rawSolde = source === 'commission' ? soldeCommissions : soldePoints
  const balanceLoading = rawSolde === undefined || rawSolde === null
  const solde = Number(rawSolde) || 0
  const parsed = parseFloat(amount) || 0
  const insufficient = parsed > solde
  const belowMin = parsed > 0 && parsed < minUsd
  const pointsBlocked = source === 'points' && !pointsDebloque
  const tooLow = !balanceLoading && solde < minUsd
  const inputDisabled = loading || balanceLoading || pointsBlocked || tooLow
  const canSubmit = parsed > 0 && parsed >= minUsd && !insufficient && !loading && !balanceLoading && !pointsBlocked

  const errMsg = pointsBlocked ? 'Les points AGC sont verrouillés'
    : insufficient ? 'Solde insuffisant'
      : belowMin ? `Minimum ${fmtFiat(minUsd)}`
        : error
  const hasError = Boolean(errMsg)

  const animated = useTween(parsed)
  const remaining = insufficient ? null : solde - parsed

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape' && !loading) onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [loading, onClose])

  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = prev }
  }, [])

  const onInput = (e) => {
    const next = e.target.value.replace(/\s/g, '').replace(',', '.')
    if (/^\d{0,9}(\.\d{0,2})?$/.test(next)) setAmount(next.replace(/^0+(?=\d)/, ''))
  }
  const handleSubmit = (e) => { e.preventDefault(); if (canSubmit) onConfirm(parsed, source) }

  const sources = [
    { key: 'commission', label: 'Commissions', raw: soldeCommissions, fmt: fmtFiat, locked: false },
    { key: 'points',     label: 'Points AGC',  raw: soldePoints,      fmt: fmtAgc,  locked: !pointsDebloque },
  ]

  return createPortal(
    <div className="wp-root" role="dialog" aria-modal="true" aria-labelledby="wp-title">
      <style>{CSS}</style>

      <header className="wp-header">
        <button type="button" className="wp-back" onClick={onClose} disabled={loading} aria-label="Retour">
          <IconBack />
          <span>Retour</span>
        </button>
      </header>

      <main className="wp-main">
        <div className="wp-container">

          <div className="wp-heading">
            <h1 id="wp-title" className="wp-title">Demander un retrait</h1>
            <p className="wp-sub">Minimum {fmtFiat(minUsd)} · Traitement sous 24 à 48 heures ouvrées.</p>
          </div>

          <div className="wp-layout">
            <form id="wp-form" className="wp-form" onSubmit={handleSubmit} noValidate>
              <div className="wp-label-row">
                <span className="wp-label">Source de financement</span>
              </div>
              <div className="wp-sources" role="radiogroup" aria-label="Source de financement">
                {sources.map(opt => {
                  const isActive = source === opt.key && !opt.locked
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      role="radio"
                      aria-checked={isActive}
                      className={`wp-source${isActive ? ' is-active' : ''}`}
                      onClick={() => { setSource(opt.key); setAmount('') }}
                      disabled={opt.locked || loading}
                    >
                      <span className="wp-source-top">
                        <span className="wp-source-label">{opt.label}</span>
                        {opt.locked ? <IconLock /> : isActive ? <IconCheck /> : null}
                      </span>
                      <span className="wp-source-value">
                        {opt.raw === undefined || opt.raw === null ? <Sk w={96} h={18} /> : opt.fmt(opt.raw)}
                      </span>
                      {opt.locked && <span className="wp-source-meta">Verrouillé</span>}
                    </button>
                  )
                })}
              </div>

              <div className="wp-label-row wp-label-row--spaced">
                <label className="wp-label" htmlFor="wp-input">Montant à retirer</label>
                <span className="wp-balance">
                  {balanceLoading ? <Sk w={88} h={13} /> : `Solde : ${fmtSource(solde)}`}
                </span>
              </div>

              <div className={`wp-field${hasError ? ' is-error' : ''}${inputDisabled ? ' is-disabled' : ''}`}>
                <input
                  id="wp-input"
                  type="text"
                  className="wp-input"
                  placeholder="0"
                  value={amount}
                  onChange={onInput}
                  autoFocus
                  autoComplete="off"
                  disabled={inputDisabled}
                  inputMode="decimal"
                  enterKeyHint="done"
                  aria-invalid={insufficient || belowMin}
                  aria-describedby="wp-helper"
                />
                <span className="wp-unit">{activeFiatCurrency}</span>
              </div>

              <div className="wp-presets" role="group" aria-label="Montants rapides">
                {PRESETS.map(p => {
                  if (balanceLoading) {
                    return <span key={p} className="wp-chip wp-chip--sk" aria-hidden="true"><Sk w="100%" h={44} r={10} /></span>
                  }
                  const value = Math.floor(solde * p + 1e-7) / 100
                  return (
                    <button
                      key={p}
                      type="button"
                      className={`wp-chip${value > 0 && parsed === value ? ' is-active' : ''}`}
                      onClick={() => setAmount(String(value))}
                      disabled={inputDisabled || value < minUsd}
                    >
                      {p === 100 ? 'Tout' : `${p} %`}
                    </button>
                  )
                })}
              </div>

              <p id="wp-helper" className="wp-helper">
                {balanceLoading
                  ? 'Chargement de votre solde…'
                  : tooLow
                    ? `Il vous faut au moins ${fmtFiat(minUsd)} pour demander un retrait.`
                    : `Minimum ${fmtFiat(minUsd)} · Maximum ${fmtSource(solde)}`}
              </p>

              {hasError && (
                <div className="wp-error" role="alert">
                  <IconAlert />
                  <span>{errMsg}</span>
                </div>
              )}
            </form>

            <aside className="wp-summary" aria-label="Récapitulatif" aria-live="polite" aria-busy={loading || balanceLoading}>
              <div className="wp-card">
                <div className="wp-receive">
                  <p className="wp-receive-label">Vous retirez</p>
                  <p className="wp-receive-amount">
                    {loading ? <Sk w={170} h={34} r={8} /> : fmtFiat(animated)}
                  </p>
                </div>

                <dl className="wp-rows">
                  <div className="wp-row">
                    <dt>Source</dt>
                    <dd>{source === 'commission' ? 'Commissions' : 'Points AGC'}</dd>
                  </div>
                  <div className="wp-row">
                    <dt>Solde actuel</dt>
                    <dd>{balanceLoading ? <Sk w={72} /> : fmtSource(solde)}</dd>
                  </div>
                  <div className="wp-row">
                    <dt>Solde après retrait</dt>
                    <dd className={remaining === null ? 'is-muted' : ''}>
                      {balanceLoading || loading
                        ? <Sk w={72} />
                        : remaining === null ? '—' : fmtSource(remaining)}
                    </dd>
                  </div>
                  <div className="wp-row">
                    <dt>Traitement</dt>
                    <dd>24–48 h ouvrées</dd>
                  </div>
                </dl>
              </div>
            </aside>
          </div>

        </div>
      </main>

      <footer className="wp-footer">
        <div className="wp-footer-inner">
          <button type="submit" form="wp-form" className="wp-submit" disabled={!canSubmit} aria-busy={loading}>
            {loading
              ? <><span className="wp-spinner" aria-hidden="true" /> Traitement en cours…</>
              : canSubmit ? `Retirer ${fmtFiat(parsed)}` : 'Retirer'}
          </button>
        </div>
      </footer>
    </div>,
    document.body
  )
}

/* Mobile-first : les styles de base sont ceux du mobile, les media queries ajoutent le desktop. */
const CSS = `
  @keyframes wp-spin { to { transform: rotate(360deg); } }
  @keyframes wp-shimmer {
    0%   { background-position: 200% 0; }
    100% { background-position: -200% 0; }
  }

  .wp-root {
    --ink:    #0A2540;
    --ink-2:  #425466;
    --ink-3:  #8792A2;
    --line:   #E3E8EE;
    --line-2: #CBD5E1;
    --fill:   #F6F9FC;
    --card:   #FFFFFF;
    --acc:    #5B47F5;
    --acc-2:  #4B38E0;
    --acc-soft: rgba(91, 71, 245, 0.12);
    --danger: #B42318;
    --gutter: 16px;
    color-scheme: light;

    position: fixed;
    inset: 0;
    height: 100vh;
    height: 100dvh;
    z-index: 300;
    display: flex;
    flex-direction: column;
    background: var(--fill);
    color: var(--ink);
    font-family: var(--font-sans, 'Bricolage Grotesque'), sans-serif;
    -webkit-font-smoothing: antialiased;
    -webkit-text-size-adjust: 100%;
  }
  .wp-root, .wp-root *, .wp-root *::before, .wp-root *::after { box-sizing: border-box; }

  /* Header */
  .wp-header {
    flex-shrink: 0;
    padding: calc(8px + env(safe-area-inset-top, 0px)) var(--gutter) 4px;
  }
  .wp-back {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: 44px;
    margin-left: -8px;
    padding: 0 12px 0 8px;
    background: transparent;
    border: 0;
    border-radius: 10px;
    color: var(--ink-2);
    font-family: inherit;
    font-size: 15px;
    font-weight: 550;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
    transition: background 150ms, color 150ms;
  }
  .wp-back:hover:not(:disabled) { background: rgba(10, 37, 64, 0.05); color: var(--ink); }
  .wp-back:disabled { opacity: 0.4; cursor: not-allowed; }
  .wp-back:focus-visible { outline: 2px solid var(--acc); outline-offset: 2px; }

  /* Scroll area */
  .wp-main {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    overscroll-behavior: contain;
    -webkit-overflow-scrolling: touch;
    padding: 0 var(--gutter) 24px;
  }
  .wp-container { width: 100%; max-width: 520px; margin: 0 auto; }

  .wp-heading { padding: 8px 0 24px; }
  .wp-title {
    margin: 0 0 8px;
    font-size: 26px;
    font-weight: 700;
    letter-spacing: -0.03em;
    line-height: 1.15;
    color: var(--ink);
  }
  .wp-sub { margin: 0; font-size: 15px; line-height: 1.5; color: var(--ink-2); }

  .wp-layout { display: grid; grid-template-columns: minmax(0, 1fr); gap: 24px; }

  /* Form */
  .wp-form { display: flex; flex-direction: column; min-width: 0; }

  .wp-label-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    min-height: 20px;
    margin-bottom: 10px;
  }
  .wp-label-row--spaced { margin-top: 24px; }
  .wp-label { font-size: 14px; font-weight: 600; color: var(--ink); }
  .wp-balance { font-size: 13px; color: var(--ink-3); font-variant-numeric: tabular-nums; }

  /* Sources */
  .wp-sources { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
  .wp-source {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    min-width: 0;
    padding: 14px;
    background: var(--card);
    border: 1px solid var(--line);
    border-radius: 12px;
    box-shadow: 0 1px 2px rgba(10, 37, 64, 0.04);
    font-family: inherit;
    text-align: left;
    color: var(--ink);
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
    transition: border-color 150ms, box-shadow 150ms, background 150ms;
  }
  .wp-source.is-active { border-color: var(--acc); box-shadow: 0 0 0 1px var(--acc); background: #F8F7FF; }
  .wp-source:disabled { opacity: 0.45; cursor: not-allowed; }
  .wp-source:focus-visible { outline: 2px solid var(--acc); outline-offset: 2px; }
  .wp-source-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    width: 100%;
    margin-bottom: 6px;
    color: var(--acc-2);
  }
  .wp-source-label { font-size: 13px; font-weight: 500; color: var(--ink-2); }
  .wp-source-value {
    max-width: 100%;
    font-size: 18px;
    font-weight: 700;
    letter-spacing: -0.02em;
    font-variant-numeric: tabular-nums;
    word-break: break-word;
  }
  .wp-source-meta { margin-top: 4px; font-size: 12px; color: var(--ink-3); }

  /* Amount */
  .wp-field {
    display: flex;
    align-items: center;
    height: 64px;
    padding: 0 16px;
    background: var(--card);
    border: 1px solid var(--line);
    border-radius: 12px;
    box-shadow: 0 1px 2px rgba(10, 37, 64, 0.04);
    transition: border-color 150ms, box-shadow 150ms, background 150ms;
  }
  .wp-field:focus-within { border-color: var(--acc); box-shadow: 0 0 0 4px var(--acc-soft); }
  .wp-field.is-error { border-color: #F1A7A0; }
  .wp-field.is-error:focus-within { border-color: var(--danger); box-shadow: 0 0 0 4px rgba(180, 35, 24, 0.12); }
  .wp-field.is-disabled { background: var(--fill); }

  .wp-input {
    flex: 1;
    min-width: 0;
    height: 100%;
    padding: 0;
    background: transparent;
    border: 0;
    outline: none;
    border-radius: 0;
    font-family: inherit;
    font-size: 30px; /* ≥16px : pas de zoom auto sur iOS */
    font-weight: 650;
    letter-spacing: -0.03em;
    font-variant-numeric: tabular-nums;
    color: var(--ink);
    caret-color: var(--acc);
    -webkit-appearance: none;
    appearance: none;
  }
  .wp-input::placeholder { color: #C3CCD8; font-weight: 500; }
  .wp-input:disabled { cursor: not-allowed; }
  .wp-unit { margin-left: 10px; font-size: 15px; font-weight: 600; color: var(--ink-3); }

  /* Presets */
  .wp-presets { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin-top: 12px; }
  .wp-chip {
    height: 44px;
    padding: 0;
    background: var(--card);
    border: 1px solid var(--line);
    border-radius: 10px;
    font-family: inherit;
    font-size: 14px;
    font-weight: 600;
    color: var(--ink-2);
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
    transition: border-color 150ms, color 150ms, background 150ms;
  }
  .wp-chip:active:not(:disabled) { background: var(--fill); }
  .wp-chip.is-active { background: var(--acc-soft); border-color: rgba(91, 71, 245, 0.5); color: var(--acc-2); }
  .wp-chip:disabled { opacity: 0.45; cursor: not-allowed; }
  .wp-chip:focus-visible { outline: 2px solid var(--acc); outline-offset: 2px; }
  .wp-chip--sk { display: block; border: 0; background: none; }

  .wp-helper { margin: 12px 0 0; font-size: 13px; line-height: 1.45; color: var(--ink-3); }

  .wp-error {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    margin-top: 12px;
    padding: 12px 14px;
    background: #FEF3F2;
    border: 1px solid #FAD1CC;
    border-radius: 10px;
    font-size: 14px;
    font-weight: 500;
    line-height: 1.4;
    color: var(--danger);
  }
  .wp-error svg { flex-shrink: 0; margin-top: 1px; }

  /* Summary */
  .wp-card {
    background: var(--card);
    border: 1px solid var(--line);
    border-radius: 14px;
    box-shadow: 0 1px 2px rgba(10, 37, 64, 0.04);
  }
  .wp-receive { padding: 18px 16px 16px; border-bottom: 1px solid var(--line); }
  .wp-receive-label { margin: 0 0 6px; font-size: 13px; font-weight: 500; color: var(--ink-2); }
  .wp-receive-amount {
    min-height: 36px;
    margin: 0;
    display: flex;
    align-items: center;
    font-size: 30px;
    font-weight: 700;
    letter-spacing: -0.035em;
    line-height: 1.15;
    font-variant-numeric: tabular-nums;
    color: var(--ink);
    word-break: break-word;
  }

  .wp-rows { margin: 0; padding: 4px 16px; }
  .wp-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    min-height: 48px;
    border-bottom: 1px solid var(--line);
  }
  .wp-row:last-child { border-bottom: 0; }
  .wp-row dt { font-size: 14px; color: var(--ink-2); }
  .wp-row dd {
    margin: 0;
    font-size: 14px;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    text-align: right;
    color: var(--ink);
  }
  .wp-row dd.is-muted { color: var(--ink-3); font-weight: 500; }

  /* Skeleton shimmer */
  .wp-sk {
    display: inline-block;
    max-width: 100%;
    vertical-align: middle;
    background: linear-gradient(90deg, #EBF0F5 0%, #F7F9FC 40%, #EBF0F5 80%);
    background-size: 200% 100%;
    animation: wp-shimmer 1.25s ease-in-out infinite;
  }

  /* Sticky action bar */
  .wp-footer {
    flex-shrink: 0;
    padding: 12px var(--gutter) calc(12px + env(safe-area-inset-bottom, 0px));
    background: rgba(255, 255, 255, 0.92);
    border-top: 1px solid var(--line);
    -webkit-backdrop-filter: saturate(1.4) blur(10px);
            backdrop-filter: saturate(1.4) blur(10px);
  }
  .wp-footer-inner { width: 100%; max-width: 520px; margin: 0 auto; }

  .wp-submit {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    width: 100%;
    height: 52px;
    padding: 0 20px;
    background: var(--acc);
    border: 0;
    border-radius: 12px;
    font-family: inherit;
    font-size: 16px;
    font-weight: 600;
    color: #fff;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.18), 0 1px 2px rgba(50, 40, 160, 0.3);
    transition: background 150ms, box-shadow 150ms, transform 100ms;
  }
  .wp-submit:hover:not(:disabled) { background: var(--acc-2); }
  .wp-submit:active:not(:disabled) { transform: scale(0.985); }
  .wp-submit:disabled { background: #E6EBF1; color: #98A4B3; box-shadow: none; cursor: not-allowed; }
  .wp-submit[aria-busy="true"]:disabled { background: var(--acc); color: #fff; opacity: 0.85; cursor: progress; }
  .wp-submit:focus-visible { outline: 2px solid var(--acc); outline-offset: 3px; }

  .wp-spinner {
    display: inline-block;
    width: 16px; height: 16px;
    border: 2px solid rgba(255, 255, 255, 0.35);
    border-top-color: #fff;
    border-radius: 50%;
    animation: wp-spin 0.65s linear infinite;
  }

  /* Petits écrans / paysage bas */
  @media (max-width: 360px) {
    .wp-title { font-size: 23px; }
    .wp-input { font-size: 26px; }
    .wp-receive-amount { font-size: 26px; }
    .wp-sources { grid-template-columns: 1fr; }
  }
  @media (max-height: 520px) {
    .wp-heading { padding-bottom: 16px; }
  }

  /* Tablette */
  @media (min-width: 600px) {
    .wp-root { --gutter: 32px; }
    .wp-title { font-size: 30px; }
  }

  /* Desktop : deux colonnes, bouton aligné sur la colonne du formulaire */
  @media (min-width: 900px) {
    .wp-root { --gutter: 40px; }
    .wp-container, .wp-footer-inner { max-width: 1000px; }
    .wp-heading { padding: 24px 0 32px; }
    .wp-title { font-size: 36px; letter-spacing: -0.035em; }
    .wp-sub { font-size: 16px; }

    .wp-layout { grid-template-columns: minmax(0, 1fr) 340px; gap: 56px; align-items: start; }
    .wp-summary { position: sticky; top: 8px; }
    .wp-field { height: 72px; padding: 0 20px; }
    .wp-input { font-size: 34px; }
    .wp-chip { height: 40px; }

    .wp-footer-inner { display: grid; grid-template-columns: minmax(0, 1fr) 340px; gap: 56px; }
    .wp-submit { grid-column: 1; }
  }

  @media (prefers-reduced-motion: reduce) {
    .wp-sk { animation: none; }
    .wp-spinner { animation-duration: 2s; }
    .wp-field, .wp-submit, .wp-back, .wp-chip, .wp-source { transition: none; }
  }
`