// features/ecommerce/components/Checkout/PaymentButton.jsx
import { useState } from 'react'
import { paymentService } from '../../services/paymentService'

export default function PaymentButton({
  amount,
  description,
  orderId,
  customerInfo,
  onSuccess,
  onError,
  disabled = false,
}) {
  const [loading, setLoading] = useState(false)

  const handlePayment = async () => {
    if (loading || disabled) return

    setLoading(true)

    const result = await paymentService.createPayment({
      amount,
      description,
      orderId,
      customerInfo,
    })

    setLoading(false)

    if (result.success && result.payment_url) {
      // Rediriger vers la page de paiement FeexPay
      window.location.href = result.payment_url
      onSuccess?.(result)
    } else {
      onError?.(result.error || 'Erreur de paiement')
    }
  }

  return (
    <button
      className="payment-btn"
      onClick={handlePayment}
      disabled={loading || disabled}
    >
      {loading ? (
        <span className="payment-spinner" />
      ) : (
        `Payer ${amount.toLocaleString()} FCFA`
      )}
    </button>
  )
}