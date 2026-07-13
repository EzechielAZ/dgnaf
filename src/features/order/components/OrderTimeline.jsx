// ─── OrderTimeline ────────────────────────────────────────────
import { useState } from 'react'

const fmtDate = (d) => d
  ? new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })
  : null

// ── Bouton de téléchargement d'un ebook débloqué ──
const DownloadItem = ({ item, onDownload, onGenerate }) => {
  const [busy, setBusy] = useState(false)
  const token = item.downloadToken

  const isExpired = token?.expires_at && new Date(token.expires_at) < new Date()
  const isExhausted = token && token.download_count >= token.max_downloads
  const isBlocked = token?.blocked

  let label = 'Télécharger'
  let reason = null
  let disabled = false

  if (!token || isExpired) {
    label = token ? 'Régénérer mon lien' : 'Générer mon lien'
  } else if (isBlocked) {
    disabled = true
    reason = 'Téléchargement bloqué'
  } else if (isExhausted) {
    disabled = true
    reason = 'Limite de téléchargements atteinte'
  }

  const handleClick = async () => {
    if (disabled || busy) return
    setBusy(true)
    try {
      if (!token || isExpired) {
        await onGenerate(item)
      } else {
        await onDownload(item)
      }
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="ot-download-item">
      <div className="ot-download-info">
        <span className="ot-download-name">{item.nom_produit || item.product?.nom}</span>
        {reason && <span className="ot-download-reason">{reason}</span>}
        {!reason && token && !isExpired && (
          <span className="ot-download-quota">
            {token.download_count}/{token.max_downloads} téléchargements utilisés
          </span>
        )}
      </div>
      <button
        className="ot-download-btn"
        onClick={handleClick}
        disabled={disabled || busy}
      >
        {busy ? (
          <span className="ot-download-spinner" />
        ) : (
          <>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            {label}
          </>
        )}
      </button>
    </div>
  )
}

export default function OrderTimeline({ timeline = [], annulee = false, downloadableItems = [], onDownload, onGenerate }) {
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

  const isPaid = timeline.some(step => step.statut === 'payee' && step.done)
  const hasDigitalItem = downloadableItems.length > 0

  // Pour une commande contenant un produit digital : pas d'étapes de livraison,
  // et "Paiement confirmé" est l'état final (pas de pulse actif — il n'y a rien
  // d'autre à attendre à part le téléchargement).
  const visibleTimeline = hasDigitalItem
    ? timeline.filter(step => step.statut !== 'expediee' && step.statut !== 'livree')
    : timeline

  return (
    <>
      <style>{CSS}</style>
      <div className="ot-root">
        {visibleTimeline.map((step, i) => {
          const isLast = i === visibleTimeline.length - 1
          const isActive = step.active && !(hasDigitalItem && step.statut === 'payee')

          return (
            <div key={step.statut} className="ot-step">
              {/* ── Ligne verticale ── */}
              {!isLast && (
                <div className={`ot-line ${step.done ? 'ot-line--done' : ''}`} />
              )}

              {/* ── Dot ── */}
              <div className={`ot-dot ${step.done ? 'ot-dot--done' : ''} ${isActive ? 'ot-dot--active' : ''}`}>
                {step.done && !isActive && (
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                    <path d="M5 13l4 4L19 7"/>
                  </svg>
                )}
                {isActive && (
                  <div className="ot-dot-pulse" />
                )}
              </div>

              {/* ── Label ── */}
              <div className="ot-content">
                <span className={`ot-label ${step.done ? 'ot-label--done' : ''} ${isActive ? 'ot-label--active' : ''}`}>
                  {step.label}
                </span>
                {step.date && step.done && (
                  <span className="ot-date">{fmtDate(step.date)}</span>
                )}
              </div>
            </div>
          )
        })}

        {/* ── Contenus numériques débloqués ── */}
        {isPaid && downloadableItems.length > 0 && (
          <div className="ot-downloads">
            {downloadableItems.map(item => (
              <DownloadItem key={item.id} item={item} onDownload={onDownload} onGenerate={onGenerate} />
            ))}
          </div>
        )}
      </div>
    </>
  )
}

// ─── CSS ──────────────────────────────────────────────────────
const CSS = `
  @keyframes ot-pulse { 0%,100%{transform:scale(1);opacity:1} 50%{transform:scale(1.8);opacity:0} }
  @keyframes ot-spin { to { transform: rotate(360deg); } }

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

  /* ── Downloads ── */
  .ot-downloads {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin-top: 20px;
    padding-top: 20px;
    border-top: 1px dashed rgba(255,255,255,0.08);
  }

  .ot-download-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 12px 14px;
    background: rgba(108,63,200,0.06);
    border: 1px solid rgba(108,63,200,0.2);
    border-radius: 12px;
  }

  .ot-download-info {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
  }

  .ot-download-name {
    font-size: 13px;
    font-weight: 600;
    color: #fff;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .ot-download-reason {
    font-size: 11px;
    color: rgba(239,68,68,0.7);
  }

  .ot-download-quota {
    font-size: 11px;
    color: rgba(255,255,255,0.3);
    font-family: 'Space Mono', monospace;
  }

  .ot-download-btn {
    flex-shrink: 0;
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 8px 14px;
    background: linear-gradient(135deg, #6C3FC8 0%, #2B6FE8 100%);
    border: none;
    border-radius: 8px;
    color: #fff;
    font-size: 12px;
    font-weight: 700;
    cursor: pointer;
    transition: opacity 0.15s;
  }
  .ot-download-btn:hover:not(:disabled) { opacity: 0.9; }
  .ot-download-btn:disabled {
    background: rgba(255,255,255,0.06);
    color: rgba(255,255,255,0.25);
    cursor: not-allowed;
  }

  .ot-download-spinner {
    width: 14px; height: 14px;
    border: 2px solid rgba(255,255,255,0.3);
    border-top-color: #fff;
    border-radius: 50%;
    animation: ot-spin 0.6s linear infinite;
  }
`