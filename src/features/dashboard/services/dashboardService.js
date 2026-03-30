import { supabase } from '../../../shared/lib/supabase'

// Utilitaire pour mesurer le temps d'exécution
const measureExecutionTime = async (fn, methodName) => {
  const start = Date.now()
  const result = await fn()
  const duration = Date.now() - start
  
  if (duration > 3000) {
    console.warn(`⚠️ [TIMEOUT WARNING] ${methodName} a pris ${duration}ms (> 3000ms)`)
  } else {
    console.log(`⏱️ [DURATION] ${methodName} a pris ${duration}ms`)
  }
  
  return result
}

// Utilitaire pour logger la structure des données
const logDataStructure = (data, methodName) => {
  if (!data) {
    console.log(`📊 [${methodName}] Aucune donnée reçue`)
    return
  }
  
  const length = Array.isArray(data) ? data.length : Object.keys(data).length
  console.log(`📊 [${methodName}] Données reçues - Longueur: ${length}`)
  
  if (length > 0) {
    const sample = Array.isArray(data) ? data[0] : data
    console.log(`📊 [${methodName}] Échantillon du premier objet:`, JSON.stringify(sample, null, 2))
    console.log(`📊 [${methodName}] Clés disponibles:`, Object.keys(sample))
  }
}

export const dashboardService = {
  // Récupérer les points de l'utilisateur
  async getUserPoints(userId) {
    const methodName = 'getUserPoints'
    console.log(`🚀 [${methodName}] Début de l'exécution pour userId: ${userId}`)
    
    return measureExecutionTime(async () => {
      try {
        if (!userId) {
          console.error(`❌ [${methodName}] userId manquant`)
          return { data: { personnel: 0, direct: 0, indirect: 0, total: 0 }, error: { message: 'userId requis' } }
        }
        
        console.log(`🔍 [${methodName}] Exécution de la requête Supabase...`)
        const { data, error, status } = await supabase
          .from('point_transactions')
          .select('categorie, montant')
          .eq('user_id', userId)
        
        console.log(`📡 [${methodName}] Status HTTP: ${status}`)
        
        if (error) {
          console.error(`❌ [${methodName}] Erreur Supabase:`, error)
          return { 
            data: { personnel: 0, direct: 0, indirect: 0, total: 0 }, 
            error: { message: error.message, details: error } 
          }
        }
        
        if (!data || data.length === 0) {
          console.warn(`⚠️ [${methodName}] Aucune donnée trouvée. Vérifiez les politiques RLS ou l'userId: ${userId}`)
          return { 
            data: { personnel: 0, direct: 0, indirect: 0, total: 0 }, 
            error: { message: 'Aucune transaction trouvée', isRLSIssue: true } 
          }
        }
        
        logDataStructure(data, methodName)
        
        // Calculer les totaux
        const totals = {
          personnel: 0,
          direct: 0,
          indirect: 0,
          total: 0
        }
        
        data.forEach(transaction => {
          if (transaction.categorie && totals.hasOwnProperty(transaction.categorie)) {
            totals[transaction.categorie] += Number(transaction.montant) || 0
          } else {
            console.warn(`⚠️ [${methodName}] Catégorie inconnue: ${transaction.categorie}`)
          }
          totals.total += Number(transaction.montant) || 0
        })
        
        console.log(`✅ [${methodName}] Succès - Totaux calculés:`, totals)
        return { data: totals, error: null }
        
      } catch (error) {
        console.error(`💥 [${methodName}] Exception non gérée:`, error)
        return { 
          data: { personnel: 0, direct: 0, indirect: 0, total: 0 }, 
          error: { message: error.message, stack: error.stack } 
        }
      }
    }, methodName)
  },

  // Récupérer l'historique des points
  async getPointsHistory(userId, limit = 10) {
    const methodName = 'getPointsHistory'
    console.log(`🚀 [${methodName}] Début de l'exécution pour userId: ${userId}, limit: ${limit}`)
    
    return measureExecutionTime(async () => {
      try {
        if (!userId) {
          console.error(`❌ [${methodName}] userId manquant`)
          return { data: [], error: { message: 'userId requis' } }
        }
        
        console.log(`🔍 [${methodName}] Étape 1: Récupération des transactions...`)
        const { data: transactions, error, status } = await supabase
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
        
        console.log(`📡 [${methodName}] Status HTTP étape 1: ${status}`)
        
        if (error) {
          console.error(`❌ [${methodName}] Erreur Supabase étape 1:`, error)
          return { data: [], error: { message: error.message, details: error } }
        }
        
        if (!transactions || transactions.length === 0) {
          console.warn(`⚠️ [${methodName}] Aucune transaction trouvée pour l'userId: ${userId}`)
          return { data: [], error: null }
        }
        
        logDataStructure(transactions, `${methodName} - Étape 1`)
        
        console.log(`🔍 [${methodName}] Étape 2: Enrichissement avec les détails vidéo...`)
        const transactionsWithDetails = await Promise.all(
          transactions.map(async (transaction, index) => {
            if (transaction.source_type === 'video' && transaction.source_id) {
              console.log(`🔍 [${methodName}] Enrichissement transaction ${index + 1}: source_id=${transaction.source_id}`)
              
              const { data: watch, error: watchError, status: watchStatus } = await supabase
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
              
              console.log(`📡 [${methodName}] Status HTTP étape 2 (watch): ${watchStatus}`)
              
              if (watchError) {
                console.warn(`⚠️ [${methodName}] Erreur récupération watch pour transaction ${index + 1}:`, watchError.message)
                return transaction
              }
              
              if (watch) {
                console.log(`✅ [${methodName}] Watch trouvé pour transaction ${index + 1}:`, watch.id)
                return { ...transaction, video_watches: watch }
              }
            }
            return transaction
          })
        )
        
        console.log(`✅ [${methodName}] Succès - ${transactionsWithDetails.length} transactions enrichies`)
        logDataStructure(transactionsWithDetails, `${methodName} - Final`)
        return { data: transactionsWithDetails, error: null }
        
      } catch (error) {
        console.error(`💥 [${methodName}] Exception non gérée:`, error)
        return { data: [], error: { message: error.message, stack: error.stack } }
      }
    }, methodName)
  },

  // Récupérer les statistiques de parrainage
  async getReferralStats(userId) {
    const methodName = 'getReferralStats'
    console.log(`🚀 [${methodName}] Début de l'exécution pour userId: ${userId}`)
    
    return measureExecutionTime(async () => {
      try {
        if (!userId) {
          console.error(`❌ [${methodName}] userId manquant`)
          return { data: { direct: 0, indirect: 0 }, error: { message: 'userId requis' } }
        }
        
        console.log(`🔍 [${methodName}] Étape 1: Récupération des filleuls directs...`)
        const { count: directCount, error: directError, status: directStatus } = await supabase
          .from('referrals')
          .select('*', { count: 'exact', head: true })
          .eq('parrain_id', userId)
        
        console.log(`📡 [${methodName}] Status HTTP filleuls directs: ${directStatus}`)
        
        if (directError) {
          console.error(`❌ [${methodName}] Erreur récupération filleuls directs:`, directError)
          return { data: { direct: 0, indirect: 0 }, error: { message: directError.message, details: directError } }
        }
        
        console.log(`🔍 [${methodName}] Étape 2: Récupération des filleuls indirects...`)
        const { data: indirectData, error: indirectError, status: indirectStatus } = await supabase
          .from('referral_paths')
          .select('descendant_id', { count: 'exact' })
          .eq('ancestor_id', userId)
          .eq('depth', 2)
        
        console.log(`📡 [${methodName}] Status HTTP filleuls indirects: ${indirectStatus}`)
        
        if (indirectError) {
          console.error(`❌ [${methodName}] Erreur récupération filleuls indirects:`, indirectError)
          return { data: { direct: directCount || 0, indirect: 0 }, error: { message: indirectError.message, details: indirectError } }
        }
        
        const result = {
          direct: directCount || 0,
          indirect: indirectData?.length || 0
        }
        
        console.log(`✅ [${methodName}] Succès - Stats:`, result)
        return { data: result, error: null }
        
      } catch (error) {
        console.error(`💥 [${methodName}] Exception non gérée:`, error)
        return { data: { direct: 0, indirect: 0 }, error: { message: error.message, stack: error.stack } }
      }
    }, methodName)
  },

  // Récupérer les dernières vidéos regardées
  async getRecentWatches(userId, limit = 5) {
    const methodName = 'getRecentWatches'
    console.log(`🚀 [${methodName}] Début de l'exécution pour userId: ${userId}, limit: ${limit}`)
    
    return measureExecutionTime(async () => {
      try {
        if (!userId) {
          console.error(`❌ [${methodName}] userId manquant`)
          return { data: [], error: { message: 'userId requis' } }
        }
        
        console.log(`🔍 [${methodName}] Exécution de la requête Supabase...`)
        const { data, error, status } = await supabase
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
        
        console.log(`📡 [${methodName}] Status HTTP: ${status}`)
        
        if (error) {
          console.error(`❌ [${methodName}] Erreur Supabase:`, error)
          return { data: [], error: { message: error.message, details: error } }
        }
        
        if (!data || data.length === 0) {
          console.warn(`⚠️ [${methodName}] Aucun visionnage trouvé pour l'userId: ${userId}`)
          return { data: [], error: null }
        }
        
        logDataStructure(data, methodName)
        console.log(`✅ [${methodName}] Succès - ${data.length} visionnages trouvés`)
        return { data, error: null }
        
      } catch (error) {
        console.error(`💥 [${methodName}] Exception non gérée:`, error)
        return { data: [], error: { message: error.message, stack: error.stack } }
      }
    }, methodName)
  },

  // Récupérer la vidéo hebdomadaire disponible
  async getAvailableWeeklyVideo() {
    const methodName = 'getAvailableWeeklyVideo'
    console.log(`🚀 [${methodName}] Début de l'exécution`)
    
    return measureExecutionTime(async () => {
      try {
        const today = new Date().toISOString()
        console.log(`🔍 [${methodName}] Date actuelle: ${today}`)
        
        console.log(`🔍 [${methodName}] Exécution de la requête Supabase...`)
        const { data, error, status } = await supabase
          .from('videos')
          .select('*')
          .eq('type', 'hebdomadaire')
          .eq('statut', 'publie')
          .gte('date_expiration', today)
          .lte('date_publication', today)
          .order('date_publication', { ascending: false })
          .limit(1)
        
        console.log(`📡 [${methodName}] Status HTTP: ${status}`)
        
        if (error) {
          console.error(`❌ [${methodName}] Erreur Supabase:`, error)
          return { data: null, error: { message: error.message, details: error } }
        }
        
        if (!data || data.length === 0) {
          console.warn(`⚠️ [${methodName}] Aucune vidéo hebdomadaire disponible`)
          return { data: null, error: { message: 'Aucune vidéo disponible', isAvailable: false } }
        }
        
        logDataStructure(data[0], methodName)
        console.log(`✅ [${methodName}] Succès - Vidéo trouvée: ${data[0].titre}`)
        return { data: data[0], error: null }
        
      } catch (error) {
        console.error(`💥 [${methodName}] Exception non gérée:`, error)
        return { data: null, error: { message: error.message, stack: error.stack } }
      }
    }, methodName)
  },

  // Récupérer les vidéos permanentes
  async getPermanentVideos() {
    const methodName = 'getPermanentVideos'
    console.log(`🚀 [${methodName}] Début de l'exécution`)
    
    return measureExecutionTime(async () => {
      try {
        console.log(`🔍 [${methodName}] Exécution de la requête Supabase...`)
        const { data, error, status } = await supabase
          .from('videos')
          .select('*')
          .eq('type', 'permanente')
          .eq('statut', 'publie')
          .order('date_publication', { ascending: false })
        
        console.log(`📡 [${methodName}] Status HTTP: ${status}`)
        
        if (error) {
          console.error(`❌ [${methodName}] Erreur Supabase:`, error)
          return { data: [], error: { message: error.message, details: error } }
        }
        
        if (!data || data.length === 0) {
          console.warn(`⚠️ [${methodName}] Aucune vidéo permanente trouvée`)
          return { data: [], error: null }
        }
        
        logDataStructure(data, methodName)
        console.log(`✅ [${methodName}] Succès - ${data.length} vidéos permanentes trouvées`)
        return { data, error: null }
        
      } catch (error) {
        console.error(`💥 [${methodName}] Exception non gérée:`, error)
        return { data: [], error: { message: error.message, stack: error.stack } }
      }
    }, methodName)
  },

  // Récupérer le total des points (pour le header)
  async getTotalPoints(userId) {
    const methodName = 'getTotalPoints'
    console.log(`🚀 [${methodName}] Début de l'exécution pour userId: ${userId}`)
    
    return measureExecutionTime(async () => {
      try {
        if (!userId) {
          console.error(`❌ [${methodName}] userId manquant`)
          return { data: 0, error: { message: 'userId requis' } }
        }
        
        console.log(`🔍 [${methodName}] Exécution de la requête Supabase...`)
        const { data, error, status } = await supabase
          .from('point_transactions')
          .select('montant')
          .eq('user_id', userId)
        
        console.log(`📡 [${methodName}] Status HTTP: ${status}`)
        
        if (error) {
          console.error(`❌ [${methodName}] Erreur Supabase:`, error)
          return { data: 0, error: { message: error.message, details: error } }
        }
        
        if (!data || data.length === 0) {
          console.warn(`⚠️ [${methodName}] Aucune transaction trouvée pour l'userId: ${userId}`)
          return { data: 0, error: null }
        }
        
        const total = data.reduce((sum, t) => sum + (Number(t.montant) || 0), 0)
        console.log(`✅ [${methodName}] Succès - Total: ${total} points (${data.length} transactions)`)
        return { data: total, error: null }
        
      } catch (error) {
        console.error(`💥 [${methodName}] Exception non gérée:`, error)
        return { data: 0, error: { message: error.message, stack: error.stack } }
      }
    }, methodName)
  }
}