import { supabase } from '../../../shared/lib/supabase'

export const productService = {
  // Récupérer tous les produits disponibles
  async getProducts() {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('statut', 'actif')
      .order('date_creation', { ascending: false })

    if (error) return { data: null, error }
    return { data, error: null }
  },

  // Récupérer un produit par son ID
  async getProductById(productId) {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('id', productId)
      .eq('statut', 'actif')
      .single()

    if (error) return { data: null, error }
    return { data, error: null }
  },

  // Récupérer les vidéos de présentation d'un produit
  async getProductVideos(productId) {
    const { data, error } = await supabase
      .from('videos')
      .select('*')
      .eq('produit_id', productId)
      .eq('type', 'presentation_produit')
      .eq('statut', 'publie')

    if (error) return { data: null, error }
    return { data, error: null }
  },

  // Créer une commande
  async createOrder(userId, items, total) {
    // 1. Créer la commande
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .insert({
        user_id: userId,
        total: total,
        statut: 'en_attente'
      })
      .select()
      .single()

    if (orderError) return { data: null, error: orderError }

    // 2. Créer les lignes de commande
    const orderItems = items.map(item => ({
      order_id: order.id,
      product_id: item.product_id,
      quantite: item.quantite,
      prix_unitaire: item.prix_unitaire,
      marge_unitaire: item.marge_unitaire
    }))

    const { error: itemsError } = await supabase
      .from('order_items')
      .insert(orderItems)

    if (itemsError) {
      // Annuler la commande si erreur
      await supabase.from('orders').delete().eq('id', order.id)
      return { data: null, error: itemsError }
    }

    return { data: order, error: null }
  },

  // Valider une commande (après paiement)
  async confirmOrder(orderId) {
    // 1. Mettre à jour le statut
    const { data: order, error: updateError } = await supabase
      .from('orders')
      .update({ statut: 'payee' })
      .eq('id', orderId)
      .select()
      .single()

    if (updateError) return { data: null, error: updateError }

    // 2. Récupérer les détails pour calculer les commissions
    const { data: items, error: itemsError } = await supabase
      .from('order_items')
      .select(`
        id,
        product_id,
        quantite,
        prix_unitaire,
        marge_unitaire,
        product:product_id (
          nom
        )
      `)
      .eq('order_id', orderId)

    if (itemsError) return { data: null, error: itemsError }

    // 3. Distribuer les commissions
    await this.distributeCommissions(order.user_id, items, orderId)

    return { data: order, error: null }
  },

  // Distribuer les commissions aux affiliés
  async distributeCommissions(buyerId, items, orderId) {
    // Récupérer les paramètres de commission
    const { data: settings } = await supabase
      .from('settings')
      .select('*')
      .in('cle', ['commission_niveau1_pourcent', 'commission_niveau2_pourcent'])

    const settingsMap = {}
    settings?.forEach(s => { settingsMap[s.cle] = Number(s.valeur) })

    const pourcentN1 = settingsMap.commission_niveau1_pourcent || 10
    const pourcentN2 = settingsMap.commission_niveau2_pourcent || 5

    // Récupérer le parrain direct de l'acheteur
    const { data: referral } = await supabase
      .from('referrals')
      .select('parrain_id')
      .eq('filleul_id', buyerId)
      .single()

    if (!referral) return // Pas de parrain

    const parrainDirectId = referral.parrain_id

    // Récupérer le parrain indirect
    const { data: referral2 } = await supabase
      .from('referrals')
      .select('parrain_id')
      .eq('filleul_id', parrainDirectId)
      .single()

    // Pour chaque article, calculer et distribuer les commissions
    for (const item of items) {
      const margeTotale = item.marge_unitaire * item.quantite
      
      // Commission niveau 1
      const commissionN1 = (margeTotale * pourcentN1) / 100
      if (commissionN1 > 0) {
        await supabase.from('commissions').insert({
          user_id: parrainDirectId,
          order_item_id: item.id,
          niveau: 1,
          montant: commissionN1
        })
      }

      // Commission niveau 2
      if (referral2) {
        const commissionN2 = (margeTotale * pourcentN2) / 100
        if (commissionN2 > 0) {
          await supabase.from('commissions').insert({
            user_id: referral2.parrain_id,
            order_item_id: item.id,
            niveau: 2,
            montant: commissionN2
          })
        }
      }
    }
  },

  // Récupérer les commandes d'un utilisateur
  async getUserOrders(userId) {
    const { data, error } = await supabase
      .from('orders')
      .select(`
        *,
        order_items (
          id,
          quantite,
          prix_unitaire,
          product:product_id (
            nom,
            image_principale
          )
        )
      `)
      .eq('user_id', userId)
      .order('date_commande', { ascending: false })

    if (error) return { data: null, error }
    return { data, error: null }
  },

  // Récupérer les commissions d'un utilisateur
  async getUserCommissions(userId) {
    const { data, error } = await supabase
      .from('commissions')
      .select(`
        *,
        order_item:order_item_id (
          product:product_id (
            nom
          )
        )
      `)
      .eq('user_id', userId)
      .order('date_calcul', { ascending: false })

    if (error) return { data: null, error }

    // Calculer les totaux
    const totals = {
      niveau1: 0,
      niveau2: 0,
      total: 0
    }

    data.forEach(comm => {
      if (comm.niveau === 1) totals.niveau1 += Number(comm.montant)
      if (comm.niveau === 2) totals.niveau2 += Number(comm.montant)
      totals.total += Number(comm.montant)
    })

    return { data: { list: data, totals }, error: null }
  }
}