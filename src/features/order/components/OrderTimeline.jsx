// ─── OrderTimeline ────────────────────────────────────────────
const fmtDate = (d) => d
  ? new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })
  : null

export default function OrderTimeline({ timeline = [], annulee = false }) {
  if (annulee) {
    return (
      <div className="ot-annulee">
        <div className="ot-annulee-icon">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/>
          </svg>
        </div>
        <span className="ot-annulee-label">Commande annulée</span>
        <style>{CSS}</style>
      </div>
    )
  }

  return (
    <>
      <style>{CSS}</style>
      <div className="ot-root">
        {timeline.map((step, i) => {
          const isLast = i === timeline.length - 1
          return (
            <div key={step.statut} className="ot-step">
              {/* ── Ligne verticale ── */}
              {!isLast && (
                <div className={`ot-line ${step.done ? 'ot-line--done' : ''}`} />
              )}

              {/* ── Dot ── */}
              <div className={`ot-dot ${step.done ? 'ot-dot--done' : ''} ${step.active ? 'ot-dot--active' : ''}`}>
                {step.done && !step.active && (
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                    <path d="M5 13l4 4L19 7"/>
                  </svg>
                )}
                {step.active && (
                  <div className="ot-dot-pulse" />
                )}
              </div>

              {/* ── Label ── */}
              <div className="ot-content">
                <span className={`ot-label ${step.done ? 'ot-label--done' : ''} ${step.active ? 'ot-label--active' : ''}`}>
                  {step.label}
                </span>
                {step.date && step.done && (
                  <span className="ot-date">{fmtDate(step.date)}</span>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </>
  )
}

// ─── CSS ──────────────────────────────────────────────────────
const CSS = `
  @keyframes ot-pulse { 0%,100%{transform:scale(1);opacity:1} 50%{transform:scale(1.8);opacity:0} }

  .ot-root {
    display: flex;
    flex-direction: column;
    gap: 0;
    padding: 4px 0;
  }

  .ot-step {
    display: flex;
    align-items: flex-start;
    gap: 14px;
    position: relative;
    padding-bottom: 24px;
  }
  .ot-step:last-child { padding-bottom: 0; }

  /* Ligne verticale */
  .ot-line {
    position: absolute;
    left: 11px;
    top: 22px;
    width: 2px;
    bottom: 0;
    background: rgba(255,255,255,0.07);
    border-radius: 1px;
  }
  .ot-line--done { background: rgba(52,211,153,0.3); }

  /* Dot */
  .ot-dot {
    width: 24px; height: 24px;
    border-radius: 50%;
    flex-shrink: 0;
    background: rgba(255,255,255,0.04);
    border: 1.5px solid rgba(255,255,255,0.1);
    display: flex; align-items: center; justify-content: center;
    position: relative;
    z-index: 1;
  }

  .ot-dot--done {
    background: rgba(52,211,153,0.12);
    border-color: rgba(52,211,153,0.4);
    color: #34D399;
  }

  .ot-dot--active {
    background: rgba(52,211,153,0.15);
    border-color: #34D399;
  }

  .ot-dot-pulse {
    width: 8px; height: 8px;
    border-radius: 50%;
    background: #34D399;
    animation: ot-pulse 2s ease infinite;
  }

  /* Content */
  .ot-content {
    display: flex;
    flex-direction: column;
    gap: 3px;
    padding-top: 2px;
  }

  .ot-label {
    font-size: 13px;
    font-weight: 500;
    color: rgba(255,255,255,0.25);
    line-height: 1.2;
  }
  .ot-label--done  { color: rgba(255,255,255,0.55); }
  .ot-label--active { color: #fff; }

  .ot-date {
    font-family: 'Space Mono', monospace;
    font-size: 10px;
    color: rgba(52,211,153,0.6);
    letter-spacing: 0.02em;
  }

  /* Annulée */
  .ot-annulee {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 12px 16px;
    background: rgba(239,68,68,0.04);
    border: 1px solid rgba(239,68,68,0.12);
    border-radius: 10px;
  }

  .ot-annulee-icon {
    color: rgba(239,68,68,0.6);
    display: flex;
  }

  .ot-annulee-label {
    font-size: 13px;
    font-weight: 500;
    color: rgba(239,68,68,0.7);
  }
`