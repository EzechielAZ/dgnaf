// features/ecommerce/components/Checkout/FedaPayWidget.jsx
import { useState, useEffect, useRef } from 'react'
import { productService } from '../../services/productService'

const FEDAPAY_CDN = 'https://cdn.fedapay.com/checkout.js?v=1.1.7'

export default function FedaPayWidget({ amount, description, orderId, customerInfo, onSuccess, isDigital }) {
  const publicKey = import.meta.env.VITE_FEDAPAY_PUBLIC_KEY
  const [ready, setReady] = useState(false)
  const [payError, setPayError] = useState(null)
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

      // ── Callback de fin de paiement ─────────────────────────────────────────
      onComplete: async (response) => {
        const transaction = response?.transaction

        // Utilisateur a simplement fermé la modale → on ne fait rien
        if (response?.reason === window.FedaPay.DIALOG_DISMISSED) return

        const status = transaction?.status

        if (status === 'approved') {
          try {
            const { error } = await productService.confirmOrder(
              orderId,
              String(transaction.id)
            )
            if (error) throw error

            // Si produit digital → appel Edge Function pour générer le token
            if (isDigital) {
              const res = await fetch(
                `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/generate-download-token`,
                {
                  method: 'POST',
                  headers: {
                    'Content-Type': 'application/json',
                    'x-internal-secret': import.meta.env.VITE_INTERNAL_SECRET,
                  },
                  body: JSON.stringify({ order_id: orderId }),
                }
              )
              const tokenData = await res.json()
              onSuccess?.(tokenData.download_url || null)
            } else {
              onSuccess?.(null)
            }
          } catch (err) {
            console.error('[FedaPay] Erreur confirmation commande:', err)
            setPayError(
              'Paiement reçu mais erreur lors de la confirmation. Contactez le support.'
            )
          }
        } else if (status === 'declined' || status === 'canceled') {
          setPayError('Le paiement a été annulé ou refusé. Veuillez réessayer.')
        }
        // status === 'pending' → on attend le webhook CI4, rien à faire ici
      },
    })
  }, [ready])

  return (
    <>
      <button
        id="fedapay-pay-btn"
        className="co-submit"
        disabled={!ready}
        style={!ready ? { opacity: 0.55, cursor: 'not-allowed' } : {}}
      >
        {ready
          ? 'Payer maintenant'
          : <><span className="fp-spinner" aria-hidden="true" />Chargement…</>
        }
      </button>

      {payError && (
        <p style={{ color: '#DC2626', fontSize: 13, marginTop: 12, fontWeight: 500 }}>
          {payError}
        </p>
      )}

      <style>{`
        .fp-spinner {
          display: inline-block;
          width: 14px; height: 14px;
          border: 2px solid rgba(0,0,0,.15);
          border-top-color: currentColor;
          border-radius: 50%;
          animation: fp-spin .65s linear infinite;
          margin-right: 7px; vertical-align: middle;
        }
        @keyframes fp-spin { to { transform: rotate(360deg); } }
      `}</style>
    </>
  )
}