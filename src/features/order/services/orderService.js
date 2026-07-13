// order/services/orderService.js
import { supabase } from '../../../shared/lib/supabase'

export const orderService = {

  // ============================================================
  // LISTE DES COMMANDES
  // ============================================================

  async getUserOrders(userId) {
    const { data, error } = await supabase
      .from('orders')
      .select(`
        id,
        numero_commande,
        date_commande,
        total,
        statut,
        payment_status,
        payment_method,
        frais_livraison,
        adresse_livraison,
        updated_at,
        order_items (
          id,
          quantite,
          prix_unitaire,
          nom_produit,
          image_url,
          sku
        )
      `)
      .eq('user_id', userId)
      .neq('statut', 'en_attente')
      .order('date_commande', { ascending: false })

    if (error) return { data: null, error }
    return { data: data.map(_normalizeOrder), error: null }
  },

  // ============================================================
  // DÉTAIL D'UNE COMMANDE
  // ============================================================

  async getOrderById(orderId, userId) {
    const { data, error } = await supabase
      .from('orders')
      .select(`
        id,
        numero_commande,
        date_commande,
        total,
        statut,
        payment_status,
        payment_method,
        payment_reference,
        frais_livraison,
        adresse_livraison,
        notes,
        updated_at,
        order_items (
          id,
          quantite,
          prix_unitaire,
          nom_produit,
          image_url,
          sku,
          product:product_id (
            id,
            nom,
            slug,
            image_principale,
            prix_vente,
            is_unlock_product,
            product_images (
              id,
              image_url,
              position,
              is_primary
            )
          )
        ),
        transactions (
          id,
          amount,
          status,
          payment_method,
          payment_reference,
          feexpay_transaction_id,
          created_at
        )
      `)
      .eq('id', orderId)
      .eq('user_id', userId) // sécurité : un user ne voit que ses commandes
      .single()

    if (error) return { data: null, error }

    // Récupération des tokens de téléchargement associés à cette commande
    const { data: tokens, error: tokensError } = await supabase
      .from('download_tokens')
      .select('id, token, product_id, pdf_path, download_count, max_downloads, expires_at, blocked')
      .eq('order_id', orderId)
      .eq('user_id', userId)

    if (tokensError) {
      // Non bloquant : la commande reste consultable même si les tokens échouent
      console.error('Erreur chargement download_tokens', tokensError)
    }

    return { data: _normalizeOrderDetail(data, tokens || []), error: null }
  },
}

// ============================================================
// HELPERS PRIVÉS
// ============================================================

function _normalizeOrder(order) {
  if (!order) return order

  // Miniature : première image dispo parmi les items
  const firstImage = order.order_items?.find(i => i.image_url)?.image_url || null

  return {
    ...order,
    firstImage,
    itemCount: order.order_items?.reduce((sum, i) => sum + i.quantite, 0) || 0,
    miniatures: order.order_items
      ?.filter(i => i.image_url)
      .slice(0, 3)
      .map(i => ({ image_url: i.image_url, nom: i.nom_produit })) || [],
  }
}

function _normalizeOrderDetail(order, tokens = []) {
  if (!order) return order

  const items = (order.order_items || []).map(item => {
    const images = (item.product?.product_images || [])
      .slice()
      .sort((a, b) => a.position - b.position)

    const thumbnailUrl =
      item.image_url ||
      images.find(img => img.is_primary)?.image_url ||
      images[0]?.image_url ||
      item.product?.image_principale ||
      null

    const downloadToken = item.product?.is_unlock_product
      ? tokens.find(t => t.product_id === item.product?.id) || null
      : null

    return {
      ...item,
      thumbnailUrl,
      product: item.product || null,
      downloadToken,
    }
  })

  // Timeline des statuts
  const timeline = _buildTimeline(order)

  return {
    ...order,
    order_items: items,
    timeline,
  }
}

// Statuts ordonnés
const STATUT_ORDER = ['en_attente', 'payee', 'expediee', 'livree']

function _buildTimeline(order) {
  const currentIndex = STATUT_ORDER.indexOf(order.statut)

  return STATUT_ORDER.map((statut, index) => {
    let date = null

    // On déduit les dates depuis ce qu'on a
    if (statut === 'en_attente') date = order.date_commande
    if (statut === 'payee' && index <= currentIndex) date = order.updated_at
    if (statut === 'expediee' && index <= currentIndex) date = order.updated_at
    if (statut === 'livree' && index <= currentIndex) date = order.updated_at

    return {
      statut,
      label: {
        en_attente: 'Commande passée',
        payee:      'Paiement confirmé',
        expediee:   'En cours de livraison',
        livree:     'Livraison effectuée',
      }[statut],
      done: index <= currentIndex && order.statut !== 'annulee',
      active: statut === order.statut,
      annulee: order.statut === 'annulee',
      date,
    }
  })
}