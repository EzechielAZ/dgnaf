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
      .order('created_at', { ascending: false })
      .limit(1)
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
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })

    if (filters.type)   query = query.eq('type', filters.type)
    if (filters.statut) query = query.eq('statut', filters.statut)
    if (filters.limit)  query = query.limit(filters.limit)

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

  // ============================================================
  // CONVERSION POINTS → USD
  // ============================================================

  async convertPointsToUsd(userId, pointsAmount) {
    // 1. Récupérer le taux
    const { data: rate, error: rateError } = await this.getConversionRate()
    if (rateError) return { data: null, error: rateError }

    const usdAmount = parseFloat((pointsAmount / rate).toFixed(2))

    // 2. Vérifier le solde de points
    const { data: userPoints, error: pointsError } = await supabase
      .from('user_points')
      .select('total_points')
      .eq('user_id', userId)
      .single()

    if (pointsError) return { data: null, error: pointsError }

    if (userPoints.total_points < pointsAmount) {
      return { data: null, error: { message: 'Solde de points insuffisant' } }
    }

    // 3. Récupérer le wallet
    const { data: wallet, error: walletError } = await this.getWallet(userId)
    if (walletError || !wallet) {
      return { data: null, error: { message: 'Wallet introuvable' } }
    }

    // 4. Créer la transaction wallet
    const { data: transaction, error: txError } = await supabase
      .from('wallet_transactions')
      .insert({
        wallet_id:       wallet.id,
        user_id:         userId,
        type:            'conversion',
        montant_usd:     usdAmount,
        points_utilises: pointsAmount,
        statut:          'en_attente',
      })
      .select()
      .single()

    if (txError) return { data: null, error: txError }

    // 5. Débiter le solde total de points
    const { error: debitError } = await supabase
      .from('user_points')
      .update({
        total_points: userPoints.total_points - pointsAmount,
        updated_at:   new Date()
      })
      .eq('user_id', userId)

    if (debitError) return { data: null, error: debitError }

    // 6. Enregistrer le débit proportionnel par catégorie
    const { data: allTx } = await supabase
      .from('point_transactions')
      .select('categorie, montant')
      .eq('user_id', userId)

    const totals = { personnel: 0, direct: 0, indirect: 0 }
    allTx?.forEach(t => {
      if (totals.hasOwnProperty(t.categorie)) {
        totals[t.categorie] += Number(t.montant) || 0
      }
    })

    const grandTotal = totals.personnel + totals.direct + totals.indirect
    const debits = []

    for (const cat of ['personnel', 'direct', 'indirect']) {
      if (totals[cat] > 0 && grandTotal > 0) {
        const part = Math.round((totals[cat] / grandTotal) * pointsAmount)
        if (part > 0) {
          debits.push({
            user_id:     userId,
            montant:     -part,
            categorie:   cat,
            source_type: 'conversion',
            source_id:   transaction.id,
          })
        }
      }
    }

    if (debits.length > 0) {
      await supabase.from('point_transactions').insert(debits)
    }

    // 7. Mettre à jour le wallet
    await supabase
      .from('wallets')
      .update({
        solde_usd:         wallet.solde_usd + usdAmount,
        total_converti_usd: wallet.total_converti_usd + usdAmount,
        updated_at:        new Date()
      })
      .eq('id', wallet.id)

    return { data: transaction, error: null }
  },

  // ============================================================
  // RETRAIT
  // ============================================================

  async requestWithdrawal(userId, amountUsd, paymentInfo = {}) {
    // 1. Récupérer le wallet
    const { data: wallet, error: walletError } = await this.getWallet(userId)
    if (walletError || !wallet) {
      return { data: null, error: { message: 'Wallet introuvable' } }
    }

    // 2. Vérifier si le retrait est débloqué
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
          message: `Retrait disponible le ${dateDeblocage.toLocaleDateString('fr-FR', {
            day: 'numeric', month: 'long', year: 'numeric'
          })}`,
          dateDeblocage: dateDeblocage.toISOString()
        }
      }
    }

    // 3. Vérifier le montant minimum
    const { data: minUsd } = await this.getMinWithdrawalUsd()
    if (amountUsd < minUsd) {
      return { data: null, error: { message: `Montant minimum de retrait : ${minUsd} USD` } }
    }

    // 4. Vérifier le solde
    if (wallet.solde_usd < amountUsd) {
      return { data: null, error: { message: 'Solde USD insuffisant' } }
    }

    // 5. Créer la demande de retrait
    const { data: transaction, error: txError } = await supabase
      .from('wallet_transactions')
      .insert({
        wallet_id:   wallet.id,
        user_id:     userId,
        type:        'retrait',
        montant_usd: amountUsd,
        statut:      'en_attente',
        notes:       JSON.stringify(paymentInfo)
      })
      .select()
      .single()

    if (txError) return { data: null, error: txError }

    // 6. Débiter le solde USD
    const { error: debitError } = await supabase
      .from('wallets')
      .update({
        solde_usd:       wallet.solde_usd - amountUsd,
        total_retire_usd: wallet.total_retire_usd + amountUsd,
        updated_at:      new Date()
      })
      .eq('id', wallet.id)

    if (debitError) return { data: null, error: debitError }

    return { data: transaction, error: null }
  },

  // ============================================================
  // RÉSUMÉ COMPLET
  // ============================================================

  async getWalletSummary(userId) {
    const [walletRes, transactionsRes, rateRes, minUsdRes] = await Promise.all([
      this.getWallet(userId),
      this.getWalletTransactions(userId),
      this.getConversionRate(),
      this.getMinWithdrawalUsd()
    ])

    if (walletRes.error) return { data: null, error: walletRes.error }

    const wallet       = walletRes.data
    const transactions = transactionsRes.data || []
    const rate         = rateRes.data || 1
    const minUsd       = minUsdRes.data || 50

    const conversions = transactions.filter(t => t.type === 'conversion')
    const retraits    = transactions.filter(t => t.type === 'retrait')
    const bonus       = transactions.filter(t => t.type === 'bonus')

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
        retraits,
        bonus,
        rate,
        minUsd,
        stats: {
          solde_disponible: wallet.solde_usd,
          total_converti:   wallet.total_converti_usd,
          total_retire:     wallet.total_retire_usd,
          nb_conversions:   conversions.length,
          nb_retraits:      retraits.length,
          retrait_debloque: wallet.retrait_debloque,
          date_deblocage:   dateDeblocage,
        }
      },
      error: null
    }
  }
}