// features/ecommerce/services/paymentService.js
import { supabase } from '../../../shared/lib/supabase'

export const paymentService = {
  /**
   * Crée un paiement via l'Edge Function Supabase
   */
  async createPayment({ amount, description, orderId, customerInfo }) {
    try {
      const { data, error } = await supabase.functions.invoke('feexpay-create-payment', {
        body: JSON.stringify({
          amount,
          description,
          orderId,
          customerInfo,
        }),
      })

      if (error) throw new Error(error.message)
      if (data?.error) throw new Error(data.error)

      return { success: true, payment_url: data.payment_url, transaction_id: data.transaction_id }
    } catch (err) {
      console.error('Erreur création paiement:', err)
      return { success: false, error: err.message }
    }
  },

  /**
   * Met à jour le statut d'une transaction
   */
  async updateTransactionStatus(transactionId, status, paymentReference = null) {
    const { error } = await supabase
      .from('transactions')
      .update({
        status: status,
        payment_reference: paymentReference,
        updated_at: new Date().toISOString(),
      })
      .eq('id', transactionId)

    if (error) throw error
  },

  /**
   * Confirme la commande après paiement réussi
   */
  async confirmOrder(orderId) {
    const { error } = await supabase
      .from('orders')
      .update({
        payment_status: 'paye',
        statut: 'payee',
        updated_at: new Date().toISOString(),
      })
      .eq('id', orderId)

    if (error) throw error

    // Déclencher la distribution des commissions
    await supabase.functions.invoke('distribute-commissions', {
      body: { orderId },
    })
  },
}