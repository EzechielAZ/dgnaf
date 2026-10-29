// ─────────────────────────────────────────────────────────────
// CommissionsAccessDenied.jsx
// Carte "non éligible aux commissions" — drop-in pour WalletSummary
//
// Le critère par défaut est calculé dynamiquement via useMoney(),
// donc il s'adapte automatiquement au mode d'affichage actif :
//   - mode AGC  → "Effectuer un dépôt d'au moins 85 AGC"
//   - mode XOF  → "Effectuer un dépôt d'au moins 50 000 FCFA"
//   - mode USD  → "Effectuer un dépôt d'au moins 85.00 USD"
//
// Le parent peut passer un `criteriaText` explicite pour override.
// ─────────────────────────────────────────────────────────────
import { Link } from "react-router-dom"
import { useMoney } from "../../../shared/hooks/useMoney"

const SVG_URL =
    'https://pub-1bd4de15235a4c759dc8eef71fecea0b.r2.dev/commissions_wallet_access_denied.svg'

const DEFAULT_DEPOSIT_XOF = 50000
const UNLOCK_PRODUCT_URL = '/produit/243bb70a-16a0-46dd-a173-26c5b0e3cc5b'

const IconLockBtn = () => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="11" width="18" height="11" rx="2" />
        <path d="M7 11V7a5 5 0 0110 0v4" />
    </svg>
)

const IconInfo = () => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <line x1="12" y1="8" x2="12" y2="8.01" />
        <line x1="12" y1="12" x2="12" y2="16" />
    </svg>
)

export default function CommissionsAccessDenied({
    criteriaLabel = 'Critère principal :',
    criteriaText,
    unlockLabel = "Débloquer l'accès",
    description = "Pour le moment, vous ne remplissez pas les conditions requises pour gagner des commissions sur vos filleuls.",
    unlockTo = UNLOCK_PRODUCT_URL,
}) {
    const { formatAs } = useMoney()

    // Si le parent fournit un texte, on respecte. Sinon on génère dynamiquement
    // depuis le montant XOF de référence → l'affichage suit le mode actif.
    const displayCriteria = criteriaText
        ?? `Effectuer un dépôt d'au moins ${formatAs(DEFAULT_DEPOSIT_XOF, 'xof').formatted}`

    return (
        <>
            <style>{CSS}</style>
            <div className="cad-card">

                {/* ── Top block : illus + texte ── */}
                <div className="cad-top">
                    <img
                        src={SVG_URL}
                        alt="Accès refusé aux commissions"
                        className="cad-illus"
                        draggable={false}
                    />
                    <div className="cad-text">
                        <h3 className="cad-title">
                            Vous n'êtes pas éligible aux&nbsp;commissions
                        </h3>
                        <p className="cad-desc">{description}</p>
                    </div>
                </div>

                {/* ── Criteria box ── */}
                <div className="cad-criteria">
                    <span className="cad-criteria-label">{criteriaLabel}</span>
                    <div className="cad-criteria-row">
                        <span className="cad-criteria-text">{displayCriteria}</span>
                        <span className="cad-criteria-info">
                            <IconInfo />
                        </span>
                    </div>
                </div>

                {/* ── CTA ── */}
                <Link to={unlockTo}>
                    <button className="cad-unlock-btn">
                        <IconLockBtn />
                        {unlockLabel}
                    </button>
                </Link>

            </div>
        </>
    )
}

// ─── Styles ───────────────────────────────────────────────────
// Hérite volontairement des polices de WalletSummary
// (Space Mono + Bricolage Grotesque déjà chargées par le parent)
const CSS = `
  @keyframes cad-in { from { opacity:0; transform:translateY(8px); } to { opacity:1; transform:translateY(0); } }

  .cad-card {
    background: #0A0714;
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 16px;
    overflow: hidden;
    padding: 20px 20px 20px;
    margin-bottom: 30px !important;
    display: flex;
    flex-direction: column;
    gap: 16px;
    animation: cad-in 0.3s ease both;
    font-family: 'Bricolage Grotesque', sans-serif;
  }

  /* ── Top ── */
  .cad-top {
    display: flex;
    align-items: flex-start;
    gap: 16px;
  }

  .cad-illus {
    width: 110px;
    height: 110px;
    min-width: 110px;
    object-fit: contain;
    user-select: none;
    pointer-events: none;
  }

  .cad-text {
    flex: 1;
    min-width: 0;
    padding-top: 4px;
  }

  .cad-title {
    font-size: 17px;
    font-weight: 800;
    color: #F2EEF8;
    letter-spacing: -0.025em;
    line-height: 1.25;
    margin: 0 0 8px;
  }

  .cad-desc {
    font-size: 13px;
    font-weight: 400;
    color: rgba(242,238,248,0.42);
    line-height: 1.55;
    margin: 0;
  }

  /* ── Criteria box ── */
  .cad-criteria {
    background: rgba(255,255,255,0.025);
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 10px;
    padding: 12px 14px;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .cad-criteria-label {
    font-size: 10px;
    font-weight: 700;
    font-family: 'Space Mono', monospace;
    letter-spacing: 0.06em;
    color: rgba(167,139,250,0.7);
    text-transform: uppercase;
  }

  .cad-criteria-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }

  .cad-criteria-text {
    font-size: 14px;
    font-weight: 600;
    color: rgba(242,238,248,0.82);
    line-height: 1.35;
    flex: 1;
  }

  .cad-criteria-info {
    color: rgba(255,255,255,0.2);
    display: flex;
    align-items: center;
    flex-shrink: 0;
    cursor: default;
  }

  /* ── Unlock button ── */
  .cad-unlock-btn {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 9px;
    padding: 10px 20px !important;
    background: linear-gradient(130deg, #5B2FB5 0%, #6C3FC8 60%, #7C55E0 100%);
    border: none;
    border-radius: 12px;
    font-family: 'Bricolage Grotesque', sans-serif;
    font-size: 15px;
    font-weight: 700;
    color: #fff;
    cursor: pointer;
    letter-spacing: -0.01em;
    transition: transform 0.16s ease, box-shadow 0.2s ease, opacity 0.16s;
    box-shadow: 0 4px 20px rgba(108,63,200,0.28);
  }

  .cad-unlock-btn:hover {
    transform: translateY(-1px);
    box-shadow: 0 8px 28px rgba(108,63,200,0.45);
  }

  .cad-unlock-btn:active {
    transform: scale(0.98);
    box-shadow: 0 2px 10px rgba(108,63,200,0.2);
  }

  /* ── Mobile ── */
  @media (max-width: 420px) {
    .cad-illus { width: 80px; height: 80px; min-width: 80px; }
    .cad-title { font-size: 15px; }
    .cad-unlock-btn { font-size: 14px; padding: 13px 16px; }
  }
`