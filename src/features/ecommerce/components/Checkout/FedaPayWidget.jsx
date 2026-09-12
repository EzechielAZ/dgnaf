// features/ecommerce/components/Checkout/FedaPayWidget.jsx
import { useState, useEffect, useRef } from 'react'
import { supabase } from '../../../../shared/lib/supabase'

const FEDAPAY_CDN = 'https://cdn.fedapay.com/checkout.js?v=1.1.7'

const fmtFcfa = (v) =>
  `${Math.round(Number(v) || 0).toLocaleString('fr-FR')} FCFA`

export default function FedaPayWidget({
  amount,
  description,
  orderId,
  customerInfo,
  onSuccess,
  isDigital,
}) {
  const publicKey = import.meta.env.VITE_FEDAPAY_PUBLIC_KEY
  const [ready, setReady] = useState(false)
  const [payError, setPayError] = useState(null)
  const [confirming, setConfirming] = useState(false)
  const initialized = useRef(false)

  // ── 1. Chargement du script FedaPay checkout.js ─────────────────────────────
  useEffect(() => {
    if (window.FedaPay) { setReady(true); return }

    const existing = document.querySelector(`script[src="${FEDAPAY_CDN}"]`)
    if (existing) {
      existing.addEventListener('load', () => setReady(true))
      return
    }

    const script = document.createElement('script')
    script.src = FEDAPAY_CDN
    script.async = true
    script.onload = () => setReady(true)
    script.onerror = () =>
      setPayError('Impossible de charger le module de paiement. Vérifiez votre connexion.')
    document.head.appendChild(script)
  }, [])

  // ── 2. Initialisation FedaPay sur le bouton après chargement du script ──────
  useEffect(() => {
    if (!ready || !window.FedaPay || initialized.current) return
    initialized.current = true

    const [firstname = '', ...rest] = (customerInfo?.fullName || '').split(' ')
    const lastname = rest.join(' ')

    window.FedaPay.init('#fedapay-pay-btn', {
      public_key: publicKey,
      transaction: {
        amount: Math.round(amount),
        description,
        currency: { iso: 'XOF' },
      },
      customer: {
        email: customerInfo?.email || '',
        firstname,
        lastname,
        phone_number: {
          number: customerInfo?.phone || '',
          country: 'bj',
        },
      },

      onComplete: async (response) => {
        const transaction = response?.transaction

        if (response?.reason === window.FedaPay.DIALOG_DISMISSED) return

        const status = transaction?.status

        if (status === 'approved') {
          try {
            setConfirming(true)
            setPayError(null)

            const { data: { session } } = await supabase.auth.getSession()
            const token = session?.access_token
            if (!token) throw new Error('Non authentifié')

            const res = await fetch(
              `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/confirm-payment`,
              {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify({
                  order_id: orderId,
                  fedapay_transaction_id: String(transaction.id),
                }),
              }
            )

            const data = await res.json()
            if (!res.ok) throw new Error(data.error || 'Erreur lors de la confirmation')

            onSuccess?.(data.download_url || null)
          } catch (err) {
            console.error('[FedaPay] Erreur confirmation commande:', err)
            setPayError(
              'Paiement reçu mais erreur lors de la confirmation. Contactez le support.'
            )
          } finally {
            setConfirming(false)
          }
        } else if (status === 'declined' || status === 'canceled') {
          setPayError('Le paiement a été annulé ou refusé. Veuillez réessayer.')
        }
      },
    })
  }, [ready, amount, description, customerInfo, orderId, onSuccess, publicKey])

  const disabled = !ready || confirming

  return (
    <div className="fp-root">
      <button
        id="fedapay-pay-btn"
        type="button"
        className="fp-btn"
        disabled={disabled}
        aria-busy={confirming || !ready}
      >
        {confirming ? (
          <>
            <span className="fp-spinner" aria-hidden="true" />
            <span>Confirmation en cours…</span>
          </>
        ) : ready ? (
          <>
            <svg
              className="fp-btn-icon"
              width="14" height="14" viewBox="0 0 24 24"
              fill="none" stroke="currentColor"
              strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect x="3" y="11" width="18" height="11" rx="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
            <span>Payer {fmtFcfa(amount)}</span>
          </>
        ) : (
          <>
            <span className="fp-spinner" aria-hidden="true" />
            <span>Chargement…</span>
          </>
        )}
      </button>

      {payError && (
        <div className="fp-error" role="alert">
          <svg
            className="fp-error-icon"
            width="15" height="15" viewBox="0 0 24 24"
            fill="none" stroke="currentColor"
            strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          <span>{payError}</span>
        </div>
      )}

      <style>{FEDAPAY_CSS}</style>
    </div>
  )
}

/* ─────────────────────────────────────────────
   STYLES — Bouton premium affiné, radius discret
───────────────────────────────────────────── */
const FEDAPAY_CSS = `
  .fp-root {
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: 12px;
    font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
    -webkit-font-smoothing: antialiased;
  }

  /* ── Bouton principal ── */
  .fp-btn {
    position: relative;
    width: 100%;
    height: 44px;
    padding: 0 18px;

    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 9px;

    border: none;
    border-radius: 6px;
    background: linear-gradient(180deg, #1B1B2E 0%, #0D0D1C 100%);
    color: #FFFFFF;

    font-family: inherit;
    font-size: 14px;
    font-weight: 600;
    letter-spacing: -0.005em;
    line-height: 1;

    cursor: pointer;
    overflow: hidden;
    isolation: isolate;

    box-shadow:
      inset 0 1px 0 rgba(255, 255, 255, 0.08),
      inset 0 -1px 0 rgba(0, 0, 0, 0.20),
      0 1px 2px rgba(13, 13, 28, 0.10),
      0 6px 20px -8px rgba(13, 13, 28, 0.35);

    transition:
      transform 0.08s ease,
      box-shadow 0.18s ease,
      opacity 0.18s ease;
  }

  .fp-btn::before {
    content: '';
    position: absolute;
    inset: 0;
    background: radial-gradient(
      120px 60px at 50% -20%,
      rgba(255, 255, 255, 0.10),
      transparent 70%
    );
    opacity: 0;
    transition: opacity 0.25s ease;
    pointer-events: none;
    z-index: -1;
  }
  .fp-btn:hover:not(:disabled)::before { opacity: 1; }

  .fp-btn:hover:not(:disabled) {
    transform: translateY(-1px);
    box-shadow:
      inset 0 1px 0 rgba(255, 255, 255, 0.10),
      inset 0 -1px 0 rgba(0, 0, 0, 0.22),
      0 2px 4px rgba(13, 13, 28, 0.12),
      0 10px 28px -10px rgba(13, 13, 28, 0.45);
  }

  .fp-btn:active:not(:disabled) {
    transform: translateY(0) scale(0.995);
    box-shadow:
      inset 0 1px 0 rgba(255, 255, 255, 0.06),
      inset 0 2px 4px rgba(0, 0, 0, 0.20),
      0 1px 2px rgba(13, 13, 28, 0.10);
  }

  .fp-btn:focus-visible {
    outline: none;
    box-shadow:
      inset 0 1px 0 rgba(255, 255, 255, 0.10),
      0 0 0 3px rgba(124, 77, 234, 0.35),
      0 6px 20px -8px rgba(13, 13, 28, 0.35);
  }

  .fp-btn:disabled {
    cursor: not-allowed;
    opacity: 0.55;
    transform: none;
    box-shadow:
      inset 0 1px 0 rgba(255, 255, 255, 0.05),
      0 1px 2px rgba(13, 13, 28, 0.08);
  }
  .fp-btn:disabled::before { opacity: 0; }

  .fp-btn-icon {
    flex-shrink: 0;
    opacity: 0.85;
    margin-top: -1px;
  }

  /* ── Spinner inline ── */
  .fp-spinner {
    display: inline-block;
    width: 14px;
    height: 14px;
    border-radius: 50%;
    border: 2px solid rgba(255, 255, 255, 0.25);
    border-top-color: #FFFFFF;
    animation: fp-spin 0.65s linear infinite;
    flex-shrink: 0;
    margin-top: -1px;
  }
  @keyframes fp-spin { to { transform: rotate(360deg); } }

  /* ── Alerte d'erreur ── */
  .fp-error {
    display: flex;
    align-items: flex-start;
    gap: 9px;

    padding: 10px 12px;
    border-radius: 6px;
    border: 1px solid #FECACA;
    background: #FEF2F2;
    color: #B91C1C;

    font-size: 12.5px;
    font-weight: 500;
    line-height: 1.45;
    text-align: left;

    animation: fp-error-in 0.25s cubic-bezier(0.16, 1, 0.3, 1) both;
  }
  .fp-error-icon {
    flex-shrink: 0;
    margin-top: 1px;
    color: #DC2626;
  }

  @keyframes fp-error-in {
    from { opacity: 0; transform: translateY(-3px); }
    to   { opacity: 1; transform: translateY(0); }
  }

  /* ── Accessibilité : réduction de mouvement ── */
  @media (prefers-reduced-motion: reduce) {
    .fp-btn,
    .fp-btn::before,
    .fp-spinner,
    .fp-error {
      transition: none;
      animation: none;
    }
  }

  /* ── Mobile : compact mais tactile ── */
  @media (max-width: 640px) {
    .fp-btn {
      height: 46px;
      font-size: 14.5px;
      border-radius: 8px;
    }
  }
`