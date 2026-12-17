import { useState, useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { useMoney } from '../../../shared/hooks/useMoney'

const fmtPts = (v) => (Number(v) || 0).toLocaleString('fr-FR')
const MIN_POINTS = 10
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

/* ── Skeleton shimmer ──────────────────────────────────────── */
const Sk = ({ w = 80, h = 14, r = 6 }) => (
  <span className="cp-sk" style={{ width: w, height: h, borderRadius: r }} aria-hidden="true" />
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

  return Math.round(value)
}

/* ── Page ──────────────────────────────────────────────────── */
export default function ConvertPage({ userPoints, onConfirm, onClose, loading, error }) {
  const { formatAs } = useMoney()
  const [points, setPoints] = useState('')

  const balanceLoading = userPoints === undefined || userPoints === null
  const balance = Number(userPoints) || 0
  const parsed = parseInt(points, 10) || 0
  const insufficient = parsed > balance
  const belowMin = parsed > 0 && parsed < MIN_POINTS
  const tooFewPoints = !balanceLoading && balance < MIN_POINTS
  const canSubmit = parsed >= MIN_POINTS && !insufficient && !loading && !balanceLoading

  const errMsg = insufficient ? 'Solde de points insuffisant'
    : belowMin ? `Minimum ${MIN_POINTS} points`
      : error
  const hasError = Boolean(errMsg)

  const animated = useTween(parsed)
  const received = formatAs(animated, 'points', 'AGC')
  const remaining = insufficient ? null : balance - parsed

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
    const digits = e.target.value.replace(/\D/g, '').slice(0, 9).replace(/^0+(?=\d)/, '')
    setPoints(digits)
  }
  const handleSubmit = (e) => { e.preventDefault(); if (canSubmit) onConfirm(parsed) }

  return createPortal(
    <div className="cp-root" role="dialog" aria-modal="true" aria-labelledby="cp-title">
      <style>{CSS}</style>

      <header className="cp-header">
        <button
          type="button"
          className="cp-back"
          onClick={onClose}
          disabled={loading}
          aria-label="Retour"
        >
          <IconBack />
          <span>Retour</span>
        </button>
      </header>

      <main className="cp-main">
        <div className="cp-container">

          <div className="cp-heading">
            <h1 id="cp-title" className="cp-title">Convertir des points en AGC</h1>
            <p className="cp-sub">1 point = 1 AGC, crédité sur votre Wallet AGC dès la validation.</p>
          </div>

          <div className="cp-layout">
            <form id="cp-form" className="cp-form" onSubmit={handleSubmit} noValidate>
              <div className="cp-label-row">
                <label className="cp-label" htmlFor="cp-input">Montant à convertir</label>
                <span className="cp-balance">
                  {balanceLoading ? <Sk w={88} h={13} /> : `Solde : ${fmtPts(balance)} pts`}
                </span>
              </div>

              <div className={`cp-field${hasError ? ' is-error' : ''}${loading || balanceLoading ? ' is-disabled' : ''}`}>
                <input
                  id="cp-input"
                  type="text"
                  className="cp-input"
                  placeholder="0"
                  value={points}
                  onChange={onInput}
                  autoFocus
                  autoComplete="off"
                  disabled={loading || balanceLoading || tooFewPoints}
                  inputMode="numeric"
                  pattern="[0-9]*"
                  enterKeyHint="done"
                  aria-invalid={insufficient || belowMin}
                  aria-describedby="cp-helper"
                />
                <span className="cp-unit" aria-hidden="true">pts</span>
              </div>

              <div className="cp-presets" role="group" aria-label="Montants rapides">
                {PRESETS.map(p => {
                  const value = Math.floor(balance * p / 100)
                  const off = loading || balanceLoading || value < MIN_POINTS
                  return balanceLoading ? (
                    <span key={p} className="cp-chip cp-chip--sk" aria-hidden="true"><Sk w="100%" h={44} r={10} /></span>
                  ) : (
                    <button
                      key={p}
                      type="button"
                      className={`cp-chip${parsed === value && value > 0 ? ' is-active' : ''}`}
                      onClick={() => setPoints(value > 0 ? String(value) : '')}
                      disabled={off}
                    >
                      {p === 100 ? 'Tout' : `${p} %`}
                    </button>
                  )
                })}
              </div>

              <p id="cp-helper" className="cp-helper">
                {tooFewPoints
                  ? `Il vous faut au moins ${MIN_POINTS} points pour lancer une conversion.`
                  : balanceLoading
                    ? 'Chargement de votre solde…'
                    : `Minimum ${MIN_POINTS} pts · Maximum ${fmtPts(balance)} pts`}
              </p>

              {hasError && (
                <div className="cp-error" role="alert">
                  <IconAlert />
                  <span>{errMsg}</span>
                </div>
              )}
            </form>

            <aside className="cp-summary" aria-label="Récapitulatif" aria-live="polite" aria-busy={loading || balanceLoading}>
              <div className="cp-card">
                <div className="cp-receive">
                  <p className="cp-receive-label">Vous recevrez</p>
                  <p className="cp-receive-amount">
                    {loading ? <Sk w={170} h={34} r={8} /> : received.formatted}
                  </p>
                </div>

                <dl className="cp-rows">
                  <div className="cp-row">
                    <dt>Solde actuel</dt>
                    <dd>{balanceLoading ? <Sk w={72} /> : `${fmtPts(balance)} pts`}</dd>
                  </div>
                  <div className="cp-row">
                    <dt>Solde après conversion</dt>
                    <dd className={remaining === null ? 'is-muted' : ''}>
                      {balanceLoading || loading
                        ? <Sk w={72} />
                        : remaining === null ? '—' : `${fmtPts(remaining)} pts`}
                    </dd>
                  </div>
                  <div className="cp-row">
                    <dt>Taux</dt>
                    <dd>1 pt = 1 AGC</dd>
                  </div>
                  <div className="cp-row">
                    <dt>Crédit</dt>
                    <dd>Instantané</dd>
                  </div>
                </dl>
              </div>
            </aside>
          </div>

        </div>
      </main>

      <footer className="cp-footer">
        <div className="cp-footer-inner">
          <button
            type="submit"
            form="cp-form"
            className="cp-submit"
            disabled={!canSubmit}
            aria-busy={loading}
          >
            {loading
              ? <><span className="cp-spinner" aria-hidden="true" /> Conversion en cours…</>
              : parsed >= MIN_POINTS && !insufficient
                ? `Convertir ${fmtPts(parsed)} pts`
                : 'Convertir'}
          </button>
        </div>
      </footer>
    </div>,
    document.body
  )
}

/* Mobile-first : les styles de base sont ceux du mobile, les media queries ajoutent le desktop. */
const CSS = `
  @keyframes cp-spin { to { transform: rotate(360deg); } }
  @keyframes cp-shimmer {
    0%   { background-position: 200% 0; }
    100% { background-position: -200% 0; }
  }

  .cp-root {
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
  .cp-root, .cp-root *, .cp-root *::before, .cp-root *::after { box-sizing: border-box; }

  /* Header */
  .cp-header {
    flex-shrink: 0;
    padding: calc(8px + env(safe-area-inset-top, 0px)) var(--gutter) 4px;
  }
  .cp-back {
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
  .cp-back:hover:not(:disabled) { background: rgba(10, 37, 64, 0.05); color: var(--ink); }
  .cp-back:disabled { opacity: 0.4; cursor: not-allowed; }
  .cp-back:focus-visible { outline: 2px solid var(--acc); outline-offset: 2px; }

  /* Scroll area */
  .cp-main {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    overscroll-behavior: contain;
    -webkit-overflow-scrolling: touch;
    padding: 0 var(--gutter) 24px;
  }
  .cp-container { width: 100%; max-width: 520px; margin: 0 auto; }

  .cp-heading { padding: 8px 0 24px; }
  .cp-title {
    margin: 0 0 8px;
    font-size: 26px;
    font-weight: 700;
    letter-spacing: -0.03em;
    line-height: 1.15;
    color: var(--ink);
  }
  .cp-sub { margin: 0; font-size: 15px; line-height: 1.5; color: var(--ink-2); }

  .cp-layout { display: grid; grid-template-columns: minmax(0, 1fr); gap: 24px; }

  /* Form */
  .cp-form { display: flex; flex-direction: column; min-width: 0; }

  .cp-label-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    min-height: 20px;
    margin-bottom: 10px;
  }
  .cp-label { font-size: 14px; font-weight: 600; color: var(--ink); }
  .cp-balance { font-size: 13px; color: var(--ink-3); font-variant-numeric: tabular-nums; }

  .cp-field {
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
  .cp-field:focus-within { border-color: var(--acc); box-shadow: 0 0 0 4px var(--acc-soft); }
  .cp-field.is-error { border-color: #F1A7A0; }
  .cp-field.is-error:focus-within { border-color: var(--danger); box-shadow: 0 0 0 4px rgba(180, 35, 24, 0.12); }
  .cp-field.is-disabled { background: var(--fill); }

  .cp-input {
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
  .cp-input::placeholder { color: #C3CCD8; font-weight: 500; }
  .cp-input:disabled { cursor: not-allowed; }
  .cp-unit { margin-left: 10px; font-size: 15px; font-weight: 600; color: var(--ink-3); }

  /* Presets */
  .cp-presets { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin-top: 12px; }
  .cp-chip {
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
  .cp-chip:active:not(:disabled) { background: var(--fill); }
  .cp-chip.is-active { background: var(--acc-soft); border-color: rgba(91, 71, 245, 0.5); color: var(--acc-2); }
  .cp-chip:disabled { opacity: 0.45; cursor: not-allowed; }
  .cp-chip:focus-visible { outline: 2px solid var(--acc); outline-offset: 2px; }
  .cp-chip--sk { display: block; border: 0; background: none; }

  .cp-helper { margin: 12px 0 0; font-size: 13px; line-height: 1.45; color: var(--ink-3); }

  .cp-error {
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
  .cp-error svg { flex-shrink: 0; margin-top: 1px; }

  /* Summary */
  .cp-card {
    background: var(--card);
    border: 1px solid var(--line);
    border-radius: 14px;
    box-shadow: 0 1px 2px rgba(10, 37, 64, 0.04);
  }
  .cp-receive { padding: 18px 16px 16px; border-bottom: 1px solid var(--line); }
  .cp-receive-label { margin: 0 0 6px; font-size: 13px; font-weight: 500; color: var(--ink-2); }
  .cp-receive-amount {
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

  .cp-rows { margin: 0; padding: 4px 16px; }
  .cp-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    min-height: 48px;
    border-bottom: 1px solid var(--line);
  }
  .cp-row:last-child { border-bottom: 0; }
  .cp-row dt { font-size: 14px; color: var(--ink-2); }
  .cp-row dd {
    margin: 0;
    font-size: 14px;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    text-align: right;
    color: var(--ink);
  }
  .cp-row dd.is-muted { color: var(--ink-3); font-weight: 500; }

  /* Skeleton shimmer */
  .cp-sk {
    display: inline-block;
    max-width: 100%;
    vertical-align: middle;
    background: linear-gradient(90deg, #EBF0F5 0%, #F7F9FC 40%, #EBF0F5 80%);
    background-size: 200% 100%;
    animation: cp-shimmer 1.25s ease-in-out infinite;
  }

  /* Sticky action bar */
  .cp-footer {
    flex-shrink: 0;
    padding: 12px var(--gutter) calc(12px + env(safe-area-inset-bottom, 0px));
    background: rgba(255, 255, 255, 0.92);
    border-top: 1px solid var(--line);
    -webkit-backdrop-filter: saturate(1.4) blur(10px);
            backdrop-filter: saturate(1.4) blur(10px);
  }
  .cp-footer-inner { width: 100%; max-width: 520px; margin: 0 auto; }

  .cp-submit {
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
  .cp-submit:hover:not(:disabled) { background: var(--acc-2); }
  .cp-submit:active:not(:disabled) { transform: scale(0.985); }
  .cp-submit:disabled { background: #E6EBF1; color: #98A4B3; box-shadow: none; cursor: not-allowed; }
  .cp-submit[aria-busy="true"]:disabled { background: var(--acc); color: #fff; opacity: 0.85; cursor: progress; }
  .cp-submit:focus-visible { outline: 2px solid var(--acc); outline-offset: 3px; }

  .cp-spinner {
    display: inline-block;
    width: 16px; height: 16px;
    border: 2px solid rgba(255, 255, 255, 0.35);
    border-top-color: #fff;
    border-radius: 50%;
    animation: cp-spin 0.65s linear infinite;
  }

  /* Petits écrans / paysage bas */
  @media (max-width: 360px) {
    .cp-title { font-size: 23px; }
    .cp-input { font-size: 26px; }
    .cp-receive-amount { font-size: 26px; }
  }
  @media (max-height: 520px) {
    .cp-heading { padding-bottom: 16px; }
  }

  /* Tablette */
  @media (min-width: 600px) {
    .cp-root { --gutter: 32px; }
    .cp-title { font-size: 30px; }
  }

  /* Desktop : deux colonnes, bouton aligné sur la colonne du formulaire */
  @media (min-width: 900px) {
    .cp-root { --gutter: 40px; }
    .cp-container, .cp-footer-inner { max-width: 1000px; }
    .cp-heading { padding: 24px 0 32px; }
    .cp-title { font-size: 36px; letter-spacing: -0.035em; }
    .cp-sub { font-size: 16px; }

    .cp-layout { grid-template-columns: minmax(0, 1fr) 340px; gap: 56px; align-items: start; }
    .cp-summary { position: sticky; top: 8px; }
    .cp-field { height: 72px; padding: 0 20px; }
    .cp-input { font-size: 34px; }
    .cp-chip { height: 40px; }

    .cp-footer-inner { display: grid; grid-template-columns: minmax(0, 1fr) 340px; gap: 56px; }
    .cp-submit { grid-column: 1; }
  }

  @media (prefers-reduced-motion: reduce) {
    .cp-sk { animation: none; }
    .cp-spinner { animation-duration: 2s; }
    .cp-field, .cp-submit, .cp-back, .cp-chip { transition: none; }
  }
`