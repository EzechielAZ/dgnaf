import { supabase } from '../../../shared/lib/supabase'

export const referralService = {
  // Traiter une inscription via lien de parrainage
  async processReferralSignup(parrainCode, nouveauUserId, module) {
    console.log('🔵 [processReferralSignup] DÉMARRAGE', { parrainCode, nouveauUserId, module })
    
    // 1. Trouver le parrain grâce à son code
    const field = module === 'fondation' ? 'ref_code_fondation' : 'ref_code_ecommerce'
    
    const { data: parrain, error: parrainError } = await supabase
      .from('users')
      .select('id')
      .eq(field, parrainCode)
      .maybeSingle()

    if (parrainError || !parrain) {
      console.error('❌ [processReferralSignup] Code invalide:', parrainError)
      return { success: false, error: 'Code de parrainage invalide' }
    }

    // 2. Créer la relation de parrainage direct
    const { error: referralError } = await supabase
      .from('referrals')
      .insert({
        parrain_id: parrain.id,
        filleul_id: nouveauUserId
      })

    if (referralError) {
      console.error('❌ [processReferralSignup] Erreur création parrainage:', referralError)
      return { success: false, error: referralError }
    }

    // 3. Mettre à jour la table de closure
    await this.updateReferralPaths(parrain.id, nouveauUserId)

    return { success: true, parrainId: parrain.id }
  },

  // Mettre à jour la table de closure referral_paths
  async updateReferralPaths(parrainId, filleulId) {
    console.log('🔵 [updateReferralPaths]', { parrainId, filleulId })
    
    // Ajouter la relation directe (depth 1)
    await supabase
      .from('referral_paths')
      .insert({
        ancestor_id: parrainId,
        descendant_id: filleulId,
        depth: 1
      })

    // Ajouter toutes les relations indirectes (ancêtres du parrain)
    const { data: ancestors } = await supabase
      .from('referral_paths')
      .select('ancestor_id, depth')
      .eq('descendant_id', parrainId)

    if (ancestors) {
      const indirectPaths = ancestors.map(a => ({
        ancestor_id: a.ancestor_id,
        descendant_id: filleulId,
        depth: a.depth + 1
      }))

      if (indirectPaths.length > 0) {
        await supabase.from('referral_paths').insert(indirectPaths)
      }
    }
  },

  // Récupérer l'arbre de parrainage complet d'un utilisateur
  async getReferralTree(userId, maxDepth = 3) {
    console.log('🔵 [getReferralTree]', { userId, maxDepth })
    
    const { data, error } = await supabase
      .from('referral_paths')
      .select(`
        descendant_id,
        depth,
        descendant:descendant_id (
          id,
          nom_complet,
          email,
          date_inscription
        )
      `)
      .eq('ancestor_id', userId)
      .lte('depth', maxDepth)
      .order('depth')
      .order('descendant_id')

    if (error) return { data: null, error }

    // Organiser en arbre
    const tree = {
      id: userId,
      children: []
    }

    const nodes = new Map()
    nodes.set(userId, tree)

    data.forEach(rel => {
      if (!nodes.has(rel.descendant_id) && rel.descendant) {
        const node = {
          id: rel.descendant_id,
          ...rel.descendant,
          depth: rel.depth,
          children: []
        }
        nodes.set(rel.descendant_id, node)

        // Trouver le parent (ancêtre de depth-1)
        const parentPath = data.find(p => 
          p.descendant_id === rel.descendant_id && p.depth === rel.depth - 1
        )
        
        if (parentPath) {
          const parent = nodes.get(parentPath.ancestor_id)
          if (parent) {
            parent.children.push(node)
          }
        }
      }
    })

    return { data: tree, error: null }
  },

  // Récupérer les statistiques détaillées de parrainage (VERSION SANS RPC)
  async getDetailedReferralStats(userId) {
    console.log('🔵 [getDetailedReferralStats] DÉMARRAGE', { userId })
    
    const stats = {
      level1: 0,
      level2: 0,
      level3: 0,
      total: 0
    }

    try {
      // Récupérer tous les chemins de parrainage
      const { data: paths, error: pathsError } = await supabase
        .from('referral_paths')
        .select('depth')
        .eq('ancestor_id', userId)
        .gt('depth', 0)

      if (pathsError) {
        console.error('❌ [getDetailedReferralStats] Erreur paths:', pathsError)
      } else if (paths) {
        paths.forEach(path => {
          if (path.depth === 1) stats.level1++
          if (path.depth === 2) stats.level2++
          if (path.depth === 3) stats.level3++
          stats.total++
        })
      }

      // Récupérer les points générés par les filleuls
      const { data: pointsData, error: pointsError } = await supabase
        .from('point_transactions')
        .select(`
          id,
          montant,
          categorie,
          date,
          user:user_id (
            id,
            nom_complet
          )
        `)
        .eq('user_id', userId)
        .in('categorie', ['direct', 'indirect'])
        .order('date', { ascending: false })
        .limit(50)

      if (pointsError) {
        console.error('❌ [getDetailedReferralStats] Erreur points:', pointsError)
      }

      // Récupérer les derniers filleuls inscrits
      const { data: recentReferrals, error: recentError } = await supabase
        .from('referrals')
        .select(`
          filleul_id,
          date_creation,
          filleul:filleul_id (
            nom_complet,
            email
          )
        `)
        .eq('parrain_id', userId)
        .order('date_creation', { ascending: false })
        .limit(10)

      if (recentError) {
        console.error('❌ [getDetailedReferralStats] Erreur recent:', recentError)
      }

      return {
        data: {
          counts: stats,
          points: pointsData || [],
          recent: recentReferrals || []
        },
        error: null
      }

    } catch (err) {
      console.error('❌ [getDetailedReferralStats] Exception:', err)
      return { 
        data: { 
          counts: { level1: 0, level2: 0, level3: 0, total: 0 }, 
          points: [], 
          recent: [] 
        }, 
        error: err 
      }
    }
  },

  // Récupérer le parrain d'un utilisateur (VERSION CORRIGÉE)
  async getSponsor(userId) {
    console.log('🔵 [getSponsor]', { userId })
    
    try {
      // Requête plus simple sans la jointure complexe
      const { data, error } = await supabase
        .from('referrals')
        .select('parrain_id')
        .eq('filleul_id', userId)
        .maybeSingle()

      if (error) {
        console.error('❌ [getSponsor] Erreur:', error)
        return { data: null, error }
      }

      if (!data) {
        console.log('ℹ️ [getSponsor] Aucun parrain trouvé')
        return { data: null, error: null }
      }

      // Récupérer les infos du parrain séparément
      const { data: parrainData, error: parrainError } = await supabase
        .from('users')
        .select('id, nom_complet, email')
        .eq('id', data.parrain_id)
        .maybeSingle()

      if (parrainError) {
        console.error('❌ [getSponsor] Erreur récupération parrain:', parrainError)
        return { data: null, error: parrainError }
      }

      return { data: parrainData, error: null }

    } catch (err) {
      console.error('❌ [getSponsor] Exception:', err)
      return { data: null, error: err }
    }
  },

  // Vérifier si un code de parrainage est valide
  async validateReferralCode(code, module) {
    console.log('🔵 [validateReferralCode]', { code, module })
    
    const field = module === 'fondation' ? 'ref_code_fondation' : 'ref_code_ecommerce'
    
    const { data, error } = await supabase
      .from('users')
      .select('id, nom_complet')
      .eq(field, code)
      .maybeSingle()

    if (error || !data) return { valid: false, user: null }
    return { valid: true, user: data }
  }
}