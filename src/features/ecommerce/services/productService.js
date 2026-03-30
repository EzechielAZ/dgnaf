import { supabase } from '../../../shared/lib/supabase'

export const productService = {
  // ============================================================
  // GESTION DU PANIER
  // ============================================================

  async getActiveCart(userId) {
    const { data, error } = await supabase
      .from('carts')
      .select(`
        *,
        cart_items (
          id,
          quantity,
          price_at_add,
          variant_data,
          notes,
          added_at,
          product:product_id (
            id,
            nom,
            description_courte,
            full_description,
            prix_vente,
            prix_revient,
            marge,
            stock,
            image_principale,
            statut,
            product_images (
              id,
              image_url,
              position,
              is_primary,
              alt_text
            )
          )
        )
      `)
      .eq('user_id', userId)
      .eq('status', 'active')
      .maybeSingle()

    if (error) return { data: null, error }
    return { data: _normalizeCartImages(data), error: null }
  },

  async getCartBySession(sessionId) {
    const { data, error } = await supabase
      .from('carts')
      .select(`
        *,
        cart_items (
          id,
          quantity,
          price_at_add,
          variant_data,
          notes,
          added_at,
          product:product_id (
            id,
            nom,
            description_courte,
            full_description,
            prix_vente,
            prix_revient,
            marge,
            stock,
            image_principale,
            statut,
            product_images (
              id,
              image_url,
              position,
              is_primary,
              alt_text
            )
          )
        )
      `)
      .eq('session_id', sessionId)
      .eq('status', 'active')
      .maybeSingle()

    if (error) return { data: null, error }
    return { data: _normalizeCartImages(data), error: null }
  },

  async createCart(userId = null, sessionId = null) {
    if (!userId && !sessionId) {
      return { data: null, error: 'userId ou sessionId requis' }
    }

    const cartData = userId
      ? { user_id: userId, status: 'active' }
      : { session_id: sessionId, status: 'active' }

    const { data, error } = await supabase
      .from('carts')
      .insert(cartData)
      .select()
      .single()

    if (error) return { data: null, error }
    return { data, error: null }
  },

  async addToCart(cartId, product, quantity = 1, variantData = {}) {
    if (product.stock < quantity) {
      return { data: null, error: 'Stock insuffisant' }
    }

    const { data: existingItem } = await supabase
      .from('cart_items')
      .select('*')
      .eq('cart_id', cartId)
      .eq('product_id', product.id)
      .maybeSingle()

    if (existingItem) {
      const newQuantity = existingItem.quantity + quantity
      if (product.stock < newQuantity) {
        return { data: null, error: 'Stock insuffisant' }
      }

      const { data, error } = await supabase
        .from('cart_items')
        .update({
          quantity: newQuantity,
          updated_at: new Date()
        })
        .eq('id', existingItem.id)
        .select()
        .single()

      if (error) return { data: null, error }
      return { data, error: null }
    } else {
      const { data, error } = await supabase
        .from('cart_items')
        .insert({
          cart_id: cartId,
          product_id: product.id,
          quantity: quantity,
          price_at_add: product.prix_vente,
          variant_data: variantData
        })
        .select()
        .single()

      if (error) return { data: null, error }
      return { data, error: null }
    }
  },

  async updateCartItemQuantity(itemId, quantity, productStock) {
    if (quantity <= 0) {
      return this.removeFromCart(itemId)
    }

    if (productStock < quantity) {
      return { data: null, error: 'Stock insuffisant' }
    }

    const { data, error } = await supabase
      .from('cart_items')
      .update({
        quantity,
        updated_at: new Date()
      })
      .eq('id', itemId)
      .select()
      .single()

    if (error) return { data: null, error }
    return { data, error: null }
  },

  async removeFromCart(itemId) {
    const { error } = await supabase
      .from('cart_items')
      .delete()
      .eq('id', itemId)

    if (error) return { error }
    return { error: null }
  },

  async clearCart(cartId) {
    const { error } = await supabase
      .from('cart_items')
      .delete()
      .eq('cart_id', cartId)

    if (error) return { error }
    return { error: null }
  },

  async applyCoupon(cartId, couponCode) {
    const { data: coupon, error: couponError } = await supabase
      .from('coupons')
      .select('*')
      .eq('code', couponCode)
      .eq('is_active', true)
      .gte('valid_until', new Date().toISOString())
      .lte('valid_from', new Date().toISOString())
      .maybeSingle()

    if (couponError || !coupon) {
      return { data: null, error: 'Code promo invalide' }
    }

    if (coupon.usage_limit && coupon.usage_count >= coupon.usage_limit) {
      return { data: null, error: 'Code promo épuisé' }
    }

    const { data: cart } = await this.getCartById(cartId)
    if (!cart) return { data: null, error: 'Panier non trouvé' }

    const subtotal = cart.cart_items.reduce(
      (sum, item) => sum + (item.price_at_add * item.quantity),
      0
    )

    if (coupon.min_order_amount && subtotal < coupon.min_order_amount) {
      return {
        data: null,
        error: `Montant minimum de ${coupon.min_order_amount} FCFA requis`
      }
    }

    let discountAmount = 0
    if (coupon.discount_type === 'percentage') {
      discountAmount = (subtotal * coupon.discount_value) / 100
      if (coupon.max_discount_amount) {
        discountAmount = Math.min(discountAmount, coupon.max_discount_amount)
      }
    } else {
      discountAmount = coupon.discount_value
    }

    const { data, error } = await supabase
      .from('cart_coupons')
      .insert({
        cart_id: cartId,
        coupon_id: coupon.id,
        discount_amount: discountAmount
      })
      .select()
      .single()

    if (error) return { data: null, error }

    await supabase
      .from('coupons')
      .update({ usage_count: coupon.usage_count + 1 })
      .eq('id', coupon.id)

    return { data: { ...data, coupon, discountAmount }, error: null }
  },

  async removeCoupon(cartId) {
    const { error } = await supabase
      .from('cart_coupons')
      .delete()
      .eq('cart_id', cartId)

    return { error }
  },

  // ============================================================
  // PRODUITS
  // ============================================================

  async getProducts() {
    const { data, error } = await supabase
      .from('products')
      .select(`
        *,
        product_images (
          id,
          image_url,
          position,
          is_primary,
          alt_text
        )
      `)
      .eq('statut', 'actif')
      .order('date_creation', { ascending: false })

    if (error) return { data: null, error }
    return { data: data.map(_normalizeProductImages), error: null }
  },

  async getProductById(productId) {
    const { data, error } = await supabase
      .from('products')
      .select(`
        *,
        product_images (
          id,
          image_url,
          position,
          is_primary,
          alt_text
        )
      `)
      .eq('id', productId)
      .eq('statut', 'actif')
      .single()

    if (error) return { data: null, error }
    return { data: _normalizeProductImages(data), error: null }
  },

  // Récupérer uniquement les images d'un produit (triées par position)
  async getProductImages(productId) {
    const { data, error } = await supabase
      .from('product_images')
      .select('id, image_url, position, is_primary, alt_text, created_at')
      .eq('product_id', productId)
      .order('position', { ascending: true })

    if (error) return { data: null, error }
    return { data, error: null }
  },

  // Ajouter une image à un produit
  async addProductImage(productId, { imageUrl, position, altText = null, isPrimary = false }) {
    if (isPrimary) {
      await supabase
        .from('product_images')
        .update({ is_primary: false })
        .eq('product_id', productId)
        .eq('is_primary', true)
    }

    const { data, error } = await supabase
      .from('product_images')
      .insert({
        product_id: productId,
        image_url: imageUrl,
        position: position ?? 0,
        is_primary: isPrimary,
        alt_text: altText
      })
      .select()
      .single()

    if (error) return { data: null, error }
    return { data, error: null }
  },

  // Mettre à jour une image
  async updateProductImage(imageId, updates) {
    const allowed = ['image_url', 'position', 'is_primary', 'alt_text']
    const safeUpdates = Object.fromEntries(
      Object.entries(updates).filter(([k]) => allowed.includes(k))
    )

    if (safeUpdates.is_primary === true) {
      const { data: current } = await supabase
        .from('product_images')
        .select('product_id')
        .eq('id', imageId)
        .single()

      if (current) {
        await supabase
          .from('product_images')
          .update({ is_primary: false })
          .eq('product_id', current.product_id)
          .eq('is_primary', true)
      }
    }

    const { data, error } = await supabase
      .from('product_images')
      .update(safeUpdates)
      .eq('id', imageId)
      .select()
      .single()

    if (error) return { data: null, error }
    return { data, error: null }
  },

  // Réordonner les images
  async reorderProductImages(productId, positions) {
    const updates = positions.map(({ id, position }) =>
      supabase
        .from('product_images')
        .update({ position })
        .eq('id', id)
        .eq('product_id', productId)
    )

    const results = await Promise.all(updates)
    const failed = results.find(r => r.error)
    if (failed) return { error: failed.error }
    return { error: null }
  },

  // Supprimer une image
  async deleteProductImage(imageId) {
    const { error } = await supabase
      .from('product_images')
      .delete()
      .eq('id', imageId)

    if (error) return { error }
    return { error: null }
  },

  // Définir une image comme principale
  async setPrimaryImage(productId, imageId) {
    const { error: resetError } = await supabase
      .from('product_images')
      .update({ is_primary: false })
      .eq('product_id', productId)

    if (resetError) return { error: resetError }

    const { data, error } = await supabase
      .from('product_images')
      .update({ is_primary: true })
      .eq('id', imageId)
      .select()
      .single()

    if (error) return { data: null, error }
    return { data, error: null }
  },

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

  // ============================================================
  // COMMANDES
  // ============================================================

  async createOrder(userId, items, total, cartId = null) {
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

    const orderItems = items.map(item => ({
      order_id: order.id,
      product_id: item.product_id,
      quantite: item.quantity || item.quantite,
      prix_unitaire: item.price_at_add || item.prix_unitaire,
      marge_unitaire: item.marge_unitaire || (item.prix_vente - item.prix_revient)
    }))

    const { error: itemsError } = await supabase
      .from('order_items')
      .insert(orderItems)

    if (itemsError) {
      await supabase.from('orders').delete().eq('id', order.id)
      return { data: null, error: itemsError }
    }

    if (cartId) {
      await supabase
        .from('carts')
        .update({ status: 'converted' })
        .eq('id', cartId)
    }

    return { data: order, error: null }
  },

  async confirmOrder(orderId) {
    const { data: order, error: updateError } = await supabase
      .from('orders')
      .update({ statut: 'payee' })
      .eq('id', orderId)
      .select()
      .single()

    if (updateError) return { data: null, error: updateError }

    const { data: items, error: itemsError } = await supabase
      .from('order_items')
      .select(`
        id,
        product_id,
        quantite,
        prix_unitaire,
        marge_unitaire,
        product:product_id (
          nom,
          image_principale
        )
      `)
      .eq('order_id', orderId)

    if (itemsError) return { data: null, error: itemsError }

    await this.distributeCommissions(order.user_id, items, orderId)

    return { data: order, error: null }
  },

  async distributeCommissions(buyerId, items, orderId) {
    const { data: settings } = await supabase
      .from('settings')
      .select('*')
      .in('cle', ['commission_niveau1_pourcent', 'commission_niveau2_pourcent'])

    const settingsMap = {}
    settings?.forEach(s => { settingsMap[s.cle] = Number(s.valeur) })

    const pourcentN1 = settingsMap.commission_niveau1_pourcent || 10
    const pourcentN2 = settingsMap.commission_niveau2_pourcent || 5

    const { data: referral } = await supabase
      .from('referrals')
      .select('parrain_id')
      .eq('filleul_id', buyerId)
      .maybeSingle()

    if (!referral) return

    const parrainDirectId = referral.parrain_id

    const { data: referral2 } = await supabase
      .from('referrals')
      .select('parrain_id')
      .eq('filleul_id', parrainDirectId)
      .maybeSingle()

    for (const item of items) {
      const margeTotale = item.marge_unitaire * item.quantite

      const commissionN1 = (margeTotale * pourcentN1) / 100
      if (commissionN1 > 0) {
        await supabase.from('commissions').insert({
          user_id: parrainDirectId,
          order_item_id: item.id,
          niveau: 1,
          montant: commissionN1
        })
      }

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
            full_description,
            image_principale,
            product_images (
              image_url,
              is_primary,
              position,
              alt_text
            )
          )
        )
      `)
      .eq('user_id', userId)
      .order('date_commande', { ascending: false })

    if (error) return { data: null, error }

    const normalized = data.map(order => ({
      ...order,
      order_items: order.order_items.map(item => ({
        ...item,
        product: item.product ? _normalizeProductImages(item.product) : null
      }))
    }))

    return { data: normalized, error: null }
  },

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

    const totals = { niveau1: 0, niveau2: 0, total: 0 }
    data.forEach(comm => {
      if (comm.niveau === 1) totals.niveau1 += Number(comm.montant)
      if (comm.niveau === 2) totals.niveau2 += Number(comm.montant)
      totals.total += Number(comm.montant)
    })

    return { data: { list: data, totals }, error: null }
  },

  async getCartById(cartId) {
    const { data, error } = await supabase
      .from('carts')
      .select(`
        *,
        cart_items (
          id,
          quantity,
          price_at_add,
          variant_data,
          notes,
          added_at,
          product:product_id (
            id,
            nom,
            description_courte,
            full_description,
            prix_vente,
            stock,
            image_principale,
            product_images (
              image_url,
              is_primary,
              position,
              alt_text
            )
          )
        ),
        cart_coupons (
          id,
          discount_amount,
          coupon:coupon_id (*)
        )
      `)
      .eq('id', cartId)
      .single()

    if (error) return { data: null, error }
    return { data: _normalizeCartImages(data), error: null }
  }
}

// ============================================================
// HELPERS PRIVÉS
// ============================================================

/**
 * Normalise un produit :
 * - Trie les images par position
 * - Détermine l'image principale
 * - Ajoute thumbnailUrl
 * - Conserve full_description
 */
function _normalizeProductImages(product) {
  if (!product) return product

  const images = (product.product_images ?? [])
    .slice()
    .sort((a, b) => a.position - b.position)

  const primaryImage =
    images.find(img => img.is_primary === true) ||
    images.find(img => img.position === 0) ||
    images[0] ||
    null

  const thumbnailUrl =
    primaryImage?.image_url || product.image_principale || null

  return {
    ...product,
    images,
    primaryImage,
    thumbnailUrl,
    // full_description est déjà présent dans le select
  }
}

/**
 * Applique la normalisation aux produits dans les cart_items
 */
function _normalizeCartImages(cart) {
  if (!cart) return cart

  return {
    ...cart,
    cart_items: (cart.cart_items ?? []).map(item => ({
      ...item,
      product: item.product ? _normalizeProductImages(item.product) : null
    }))
  }
}