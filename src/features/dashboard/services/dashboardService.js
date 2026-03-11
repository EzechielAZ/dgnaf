import { supabase } from '../../../shared/lib/supabase'

export const dashboardService = {
  // Récupérer les points de l'utilisateur
  async getUserPoints(userId) {
    // Récupérer les totaux par catégorie
    const { data, error } = await supabase
      .from('point_transactions')
      .select('categorie, montant')
      .eq('user_id', userId)

    if (error) return { data: null, error }

    // Calculer les totaux
    const totals = {
      personnel: 0,
      direct: 0,
      indirect: 0,
      total: 0
    }

    data.forEach(transaction => {
      totals[transaction.categorie] += Number(transaction.montant)
      totals.total += Number(transaction.montant)
    })

    return { data: totals, error: null }
  },

  // Récupérer l'historique des points (VERSION CORRIGÉE)
  async getPointsHistory(userId, limit = 10) {
    // D'abord, récupérer les transactions de points
    const { data: transactions, error } = await supabase
      .from('point_transactions')
      .select(`
        id,
        montant,
        categorie,
        source_type,
        source_id,
        date
      `)
      .eq('user_id', userId)
      .order('date', { ascending: false })
      .limit(limit)

    if (error) return { data: null, error }

    // Ensuite, pour les transactions de type 'video', récupérer les infos des vidéos
    const transactionsWithDetails = await Promise.all(
      transactions.map(async (transaction) => {
        if (transaction.source_type === 'video' && transaction.source_id) {
          // Récupérer les détails du visionnage avec la vidéo associée
          const { data: watch, error: watchError } = await supabase
            .from('video_watches')
            .select(`
              id,
              temps_regarde,
              points_gagnes,
              date_visionnage,
              video:video_id (
                id,
                titre,
                type,
                module
              )
            `)
            .eq('id', transaction.source_id)
            .single()

          if (!watchError && watch) {
            return {
              ...transaction,
              video_watches: watch
            }
          }
        }
        return transaction
      })
    )

    return { data: transactionsWithDetails, error: null }
  },

  // Récupérer les statistiques de parrainage
  async getReferralStats(userId) {
    // Nombre de filleuls directs
    const { count: directCount, error: directError } = await supabase
      .from('referrals')
      .select('*', { count: 'exact', head: true })
      .eq('parrain_id', userId)

    if (directError) return { data: null, error: directError }

    // Nombre de filleuls indirects (niveau 2)
    const { data: indirectData, error: indirectError } = await supabase
      .from('referral_paths')
      .select('descendant_id', { count: 'exact' })
      .eq('ancestor_id', userId)
      .eq('depth', 2)

    if (indirectError) return { data: null, error: indirectError }

    return {
      data: {
        direct: directCount || 0,
        indirect: indirectData?.length || 0
      },
      error: null
    }
  },

  // Récupérer les dernières vidéos regardées
  async getRecentWatches(userId, limit = 5) {
    const { data, error } = await supabase
      .from('video_watches')
      .select(`
        id,
        points_gagnes,
        date_visionnage,
        video:video_id (
          id,
          titre,
          type,
          module
        )
      `)
      .eq('user_id', userId)
      .order('date_visionnage', { ascending: false })
      .limit(limit)

    if (error) return { data: null, error }
    return { data, error: null }
  },

  // Récupérer la vidéo hebdomadaire disponible
  async getAvailableWeeklyVideo() {
    const today = new Date().toISOString()
    
    const { data, error } = await supabase
      .from('videos')
      .select('*')
      .eq('type', 'hebdomadaire')
      .eq('statut', 'publie')
      .gte('date_expiration', today)
      .lte('date_publication', today)
      .order('date_publication', { ascending: false })
      .limit(1)

    if (error) return { data: null, error }
    return { data: data[0] || null, error: null }
  },

  // Récupérer les vidéos permanentes
  async getPermanentVideos() {
    const { data, error } = await supabase
      .from('videos')
      .select('*')
      .eq('type', 'permanente')
      .eq('statut', 'publie')
      .order('date_publication', { ascending: false })

    if (error) return { data: null, error }
    return { data, error: null }
  },

  // Récupérer le total des points (pour le header)
  async getTotalPoints(userId) {
    const { data, error } = await supabase
      .from('point_transactions')
      .select('montant')
      .eq('user_id', userId)

    if (error) return { data: 0, error }

    const total = data.reduce((sum, t) => sum + Number(t.montant), 0)
    return { data: total, error: null }
  }
}