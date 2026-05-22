import { supabase } from '../../../shared/lib/supabase'

export const walletService = {

  // ============================================================
  // WALLET
  // ============================================================

  async getWallet(userId) {
    const { data, error } = await supabase
      .from('wallets')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle()

    if (error) return { data: null, error }
    if (!data) return { data: null, error: { message: 'Wallet introuvable' } }
    return { data, error: null }
  },

  // ============================================================
  // TRANSACTIONS WALLET
  // ============================================================

  async getWalletTransactions(userId, filters = {}) {
    let query = supabase
      .from('wallet_transactions')
      .select('*, commission:commission_id(id, niveau, montant)')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })

    if (filters.type) query = query.eq('type', filters.type)
    if (filters.statut) query = query.eq('statut', filters.statut)
    if (filters.withdrawable_immediately !== undefined)
      query = query.eq('withdrawable_immediately', filters.withdrawable_immediately)
    if (filters.limit) query = query.limit(filters.limit)

    const { data, error } = await query
    if (error) return { data: [], error }
    return { data, error: null }
  },

  // ============================================================
  // TAUX & SETTINGS
  // ============================================================

  async getConversionRate() {
    const { data, error } = await supabase
      .from('app_settings')
      .select('value')
      .eq('key', 'conversion_rate_points_to_usd')
      .single()

    if (error) return { data: null, error }
    return { data: parseFloat(data.value), error: null }
  },

  async getMinWithdrawalUsd() {
    const { data, error } = await supabase
      .from('app_settings')
      .select('value')
      .eq('key', 'min_withdrawal_amount_usd')
      .single()

    if (error) return { data: 50, error: null }
    return { data: parseFloat(data.value), error: null }
  },

  async getWithdrawalDelayDays() {
    const { data, error } = await supabase
      .from('app_settings')
      .select('value')
      .eq('key', 'withdrawal_delay_days')
      .single()

    if (error) return { data: 365, error: null }
    return { data: parseInt(data.value), error: null }
  },

  // ── NOUVEAU ──────────────────────────────────────────────────

  async getDefaultCurrency() {
    const { data, error } = await supabase
      .from('app_settings')
      .select('value')
      .eq('key', 'default_currency')
      .single()

    if (error) return { data: 'XOF', error: null }
    return { data: data.value, error: null }
  },

  async getCurrencyRate(from = 'XOF', to = 'USD') {
    // Taux depuis app_settings (mis à jour par le cron)
    const key = `${from.toLowerCase()}_to_${to.toLowerCase()}_rate`
    const { data, error } = await supabase
      .from('app_settings')
      .select('value')
      .eq('key', key)
      .single()

    if (error) return { data: null, error }
    return { data: parseFloat(data.value), error: null }
  },

  // ─────────────────────────────────────────────────────────────

  // ============================================================
  // CONVERSION POINTS → USD
  // ============================================================

  async convertPointsToUsd(userId, pointsAmount) {
    const { data: rate, error: rateError } = await this.getConversionRate()
    if (rateError) return { data: null, error: rateError }

    const usdAmount = parseFloat((pointsAmount / rate).toFixed(2))

    const { data: userPoints, error: pointsError } = await supabase
      .from('user_points')
      .select('total_points')
      .eq('user_id', userId)
      .single()

    if (pointsError) return { data: null, error: pointsError }
    if (userPoints.total_points < pointsAmount) {
      return { data: null, error: { message: 'Solde de points insuffisant' } }
    }

    const { data: wallet, error: walletError } = await this.getWallet(userId)
    if (walletError || !wallet) {
      return { data: null, error: { message: 'Wallet introuvable' } }
    }

    const { data: transaction, error: txError } = await supabase
      .from('wallet_transactions')
      .insert({
        wallet_id: wallet.id,
        user_id: userId,
        type: 'conversion',
        montant_usd: usdAmount,
        points_utilises: pointsAmount,
        statut: 'en_attente',
        withdrawable_immediately: false,
        currency: 'XOF',
      })
      .select()
      .single()

    if (txError) return { data: null, error: txError }

    await supabase
      .from('user_points')
      .update({ total_points: userPoints.total_points - pointsAmount, updated_at: new Date() })
      .eq('user_id', userId)

    const { data: allTx } = await supabase
      .from('point_transactions')
      .select('categorie, montant')
      .eq('user_id', userId)

    const totals = { personnel: 0, direct: 0, indirect: 0 }
    allTx?.forEach(t => {
      if (totals.hasOwnProperty(t.categorie)) totals[t.categorie] += Number(t.montant) || 0
    })

    const grandTotal = totals.personnel + totals.direct + totals.indirect
    const debits = ['personnel', 'direct', 'indirect']
      .filter(cat => totals[cat] > 0 && grandTotal > 0)
      .map(cat => ({
        user_id: userId,
        montant: -Math.round((totals[cat] / grandTotal) * pointsAmount),
        categorie: cat,
        source_type: 'conversion',
        source_id: transaction.id,
      }))
      .filter(d => d.montant < 0)

    if (debits.length > 0) await supabase.from('point_transactions').insert(debits)

    await supabase
      .from('wallets')
      .update({
        solde_points_usd: wallet.solde_points_usd + usdAmount,
        total_converti_usd: wallet.total_converti_usd + usdAmount,
        updated_at: new Date()
      })
      .eq('id', wallet.id)

    return { data: transaction, error: null }
  },

  // ============================================================
  // CRÉDIT COMMISSION
  // ============================================================

  async creditCommission(userId, commissionId, montantUsd) {
    const { data: wallet, error: walletError } = await this.getWallet(userId)
    if (walletError || !wallet) {
      return { data: null, error: { message: 'Wallet introuvable' } }
    }

    const { data: transaction, error: txError } = await supabase
      .from('wallet_transactions')
      .insert({
        wallet_id: wallet.id,
        user_id: userId,
        type: 'commission',
        montant_usd: montantUsd,
        commission_id: commissionId,
        statut: 'valide',
        withdrawable_immediately: true,
        currency: 'XOF',
      })
      .select()
      .single()

    if (txError) return { data: null, error: txError }

    const { error: walletUpdateError } = await supabase
      .from('wallets')
      .update({
        solde_commissions_usd: wallet.solde_commissions_usd + montantUsd,
        total_commissions_usd: wallet.total_commissions_usd + montantUsd,
        updated_at: new Date()
      })
      .eq('id', wallet.id)

    if (walletUpdateError) return { data: null, error: walletUpdateError }

    await supabase
      .from('commissions')
      .update({
        statut: 'validee',
        wallet_transaction_id: transaction.id
      })
      .eq('id', commissionId)

    return { data: transaction, error: null }
  },

  // ============================================================
  // RETRAIT
  // ============================================================

  async requestWithdrawal(userId, amountUsd, retrait_source = 'commission', paymentInfo = {}) {
    const { data: wallet, error: walletError } = await this.getWallet(userId)
    if (walletError || !wallet) {
      return { data: null, error: { message: 'Wallet introuvable' } }
    }

    if (retrait_source === 'points') {
      if (!wallet.retrait_debloque) {
        const { data: delayDays } = await this.getWithdrawalDelayDays()
        const { data: userData } = await supabase
          .from('users')
          .select('date_inscription')
          .eq('id', userId)
          .single()

        const dateDeblocage = new Date(userData.date_inscription)
        dateDeblocage.setDate(dateDeblocage.getDate() + delayDays)

        return {
          data: null,
          error: {
            message: `Retrait des points disponible le ${dateDeblocage.toLocaleDateString('fr-FR', {
              day: 'numeric', month: 'long', year: 'numeric'
            })}`,
            dateDeblocage: dateDeblocage.toISOString()
          }
        }
      }

      if (wallet.solde_points_usd < amountUsd) {
        return { data: null, error: { message: 'Solde de points converti insuffisant' } }
      }

    } else {
      if (wallet.solde_commissions_usd < amountUsd) {
        return { data: null, error: { message: 'Solde de commissions insuffisant' } }
      }
    }

    const { data: minUsd } = await this.getMinWithdrawalUsd()
    if (amountUsd < minUsd) {
      return { data: null, error: { message: `Montant minimum de retrait : ${minUsd} USD` } }
    }

    const { data: transaction, error: txError } = await supabase
      .from('wallet_transactions')
      .insert({
        wallet_id: wallet.id,
        user_id: userId,
        type: 'retrait',
        montant_usd: amountUsd,
        statut: 'en_attente',
        retrait_source,
        withdrawable_immediately: retrait_source === 'commission',
        notes: JSON.stringify(paymentInfo),
        currency: 'XOF',
      })
      .select()
      .single()

    if (txError) return { data: null, error: txError }

    const updatePayload = retrait_source === 'points'
      ? {
        solde_points_usd: wallet.solde_points_usd - amountUsd,
        total_retire_usd: wallet.total_retire_usd + amountUsd,
        updated_at: new Date()
      }
      : {
        solde_commissions_usd: wallet.solde_commissions_usd - amountUsd,
        total_retire_usd: wallet.total_retire_usd + amountUsd,
        updated_at: new Date()
      }

    const { error: debitError } = await supabase
      .from('wallets')
      .update(updatePayload)
      .eq('id', wallet.id)

    if (debitError) return { data: null, error: debitError }

    return { data: transaction, error: null }
  },

  // ============================================================
  // RÉSUMÉ COMPLET
  // ============================================================

  async getWalletSummary(userId) {
    const [walletRes, transactionsRes, rateRes, minUsdRes, currencyRes, xofToUsdRes, unlockRes] = await Promise.all([
      this.getWallet(userId),
      this.getWalletTransactions(userId),
      this.getConversionRate(),
      this.getMinWithdrawalUsd(),
      this.getDefaultCurrency(),
      this.getCurrencyRate('XOF', 'USD'),
      supabase
        .from('orders')
        .select('order_items!inner(product_id, products!inner(is_unlock_product))')
        .eq('user_id', userId)
        .eq('payment_status', 'paye')
        .eq('order_items.products.is_unlock_product', true)
        .limit(1)
        .maybeSingle(),
    ])

    if (walletRes.error) return { data: null, error: walletRes.error }

    const wallet = walletRes.data
    const transactions = transactionsRes.data || []
    const rate = rateRes.data || 1
    const minUsd = minUsdRes.data || 50
    const currency = currencyRes.data || 'XOF'   
    const xofToUsd = xofToUsdRes.data || 0.00165 
    const hasUnlockProduct = !!unlockRes.data

    const conversions = transactions.filter(t => t.type === 'conversion')
    const commissions = transactions.filter(t => t.type === 'commission')
    const retraits = transactions.filter(t => t.type === 'retrait')
    const bonus = transactions.filter(t => t.type === 'bonus')

    let dateDeblocage = wallet.date_deblocage_retrait
    if (!dateDeblocage) {
      const [userRes, delayRes] = await Promise.all([
        supabase.from('users').select('date_inscription').eq('id', userId).single(),
        this.getWithdrawalDelayDays()
      ])

      if (userRes.data?.date_inscription) {
        const d = new Date(userRes.data.date_inscription)
        d.setDate(d.getDate() + (delayRes.data || 365))
        dateDeblocage = d.toISOString()
      }
    }

    return {
      data: {
        wallet,
        conversions,
        commissions,
        retraits,
        bonus,
        rate,
        minUsd,
        currency,     // ← NOUVEAU : 'XOF'
        xofToUsd,     // ← NOUVEAU : 0.00165
        stats: {
          has_unlock_product:      hasUnlockProduct,
          // ── Wallet Points ───────────────────────
          total_converti_usd: wallet.total_converti_usd,
          total_retire_points: wallet.total_converti_usd - wallet.solde_points_usd,
          solde_points_usd: wallet.solde_points_usd,
          points_retrait_debloque: wallet.retrait_debloque,
          date_deblocage_points: dateDeblocage,

          // ── Wallet Commissions ──────────────────
          total_commissions_usd: wallet.total_commissions_usd,
          commissions_retirees: wallet.total_commissions_usd - wallet.solde_commissions_usd,
          solde_commissions_usd: wallet.solde_commissions_usd,

          // ── Synthèse ────────────────────────────
          total_retirable_now: (wallet.retrait_debloque ? wallet.solde_points_usd : 0) + wallet.solde_commissions_usd,
          total_retire: wallet.total_retire_usd,
          nb_conversions: conversions.length,
          nb_retraits: retraits.length,
        }
      },
      error: null
    }
  }
}