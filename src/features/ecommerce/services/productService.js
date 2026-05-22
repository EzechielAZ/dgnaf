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
            *,
            categorie:product_categories (
              id,
              nom,
              slug,
              description,
              image_url,
              parent_id,
              is_active
            ),
            product_images (
              id,
              image_url,
              position,
              is_primary,
              alt_text,
              created_at
            ),
            videos (
              id,
              titre,
              description,
              url,
              type,
              module,
              date_publication,
              date_expiration,
              statut,
              thumbnail_url,
              created_at,
              updated_at
            )
          )
        )
      `)
      .eq('user_id', userId)
      .eq('status', 'active')
      .maybeSingle()

    if (error) return { data: null, error }
    return { data: _normalizeCartComplete(data), error: null }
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
            *,
            categorie:product_categories (
              id,
              nom,
              slug,
              description,
              image_url,
              parent_id,
              is_active
            ),
            product_images (
              id,
              image_url,
              position,
              is_primary,
              alt_text,
              created_at
            ),
            videos (
              id,
              titre,
              description,
              url,
              type,
              module,
              date_publication,
              date_expiration,
              statut,
              thumbnail_url,
              created_at,
              updated_at
            )
          )
        )
      `)
      .eq('session_id', sessionId)
      .eq('status', 'active')
      .maybeSingle()

    if (error) return { data: null, error }
    return { data: _normalizeCartComplete(data), error: null }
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
        categorie:product_categories (
          id,
          nom,
          slug,
          description,
          image_url,
          parent_id,
          is_active
        ),
        product_images (
          id,
          image_url,
          position,
          is_primary,
          alt_text,
          created_at
        ),
        videos (
          id,
          titre,
          description,
          url,
          type,
          module,
          date_publication,
          date_expiration,
          statut,
          thumbnail_url,
          created_at,
          updated_at
        )
      `)
      .eq('statut', 'actif')
      .order('date_creation', { ascending: false })

    if (error) return { data: null, error }
    return { data: data.map(_normalizeProductComplete), error: null }
  },

  async getProductById(productId) {
    const { data, error } = await supabase
      .from('products')
      .select(`
        *,
        categorie:product_categories (
          id,
          nom,
          slug,
          description,
          image_url,
          parent_id,
          is_active
        ),
        product_images (
          id,
          image_url,
          position,
          is_primary,
          alt_text,
          created_at
        ),
        videos (
          id,
          titre,
          description,
          url,
          type,
          module,
          date_publication,
          date_expiration,
          statut,
          thumbnail_url,
          created_at,
          updated_at
        )
      `)
      .eq('id', productId)
      .eq('statut', 'actif')
      .single()

    if (error) return { data: null, error }
    return { data: _normalizeProductComplete(data), error: null }
  },

  async getProductImages(productId) {
    const { data, error } = await supabase
      .from('product_images')
      .select('id, image_url, position, is_primary, alt_text, created_at')
      .eq('product_id', productId)
      .order('position', { ascending: true })

    if (error) return { data: null, error }
    return { data, error: null }
  },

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

  async deleteProductImage(imageId) {
    const { error } = await supabase
      .from('product_images')
      .delete()
      .eq('id', imageId)

    if (error) return { error }
    return { error: null }
  },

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
  // AVIS (REVIEWS)
  // ============================================================

  /**
   * Récupère les avis d'un produit avec pagination, filtres et tri
   * @param {string} productId - ID du produit
   * @param {Object} options - { page, limit, rating, sort, status }
   */
  async getProductReviews(productId, options = {}) {
    const { page = 1, limit = 10, rating = null, sort = 'newest', status = 'approved' } = options
    const from = (page - 1) * limit
    const to = from + limit - 1

    let query = supabase
      .from('product_reviews')
      .select(`
        *,
        user:user_id (id, nom_complet, email),
        review_media (id, media_url, media_type, position),
        review_helpfulness (vote)
      `, { count: 'exact' })
      .eq('product_id', productId)
      .eq('status', status)
      .is('deleted_at', null)

    if (rating) query = query.eq('rating', rating)

    switch (sort) {
      case 'newest':
        query = query.order('created_at', { ascending: false })
        break
      case 'oldest':
        query = query.order('created_at', { ascending: true })
        break
      case 'highest':
        query = query.order('rating', { ascending: false })
        break
      case 'lowest':
        query = query.order('rating', { ascending: true })
        break
      case 'helpful':
        query = query.order('helpful_count', { ascending: false })
        break
      default:
        query = query.order('created_at', { ascending: false })
    }

    const { data, error, count } = await query.range(from, to)

    if (error) return { data: null, error, count: 0 }

    // Compter les votes "utile" et "pas utile" par review
    const reviewsWithVotes = data.map(review => {
      const helpfulCount = review.review_helpfulness?.filter(v => v.vote === 1).length || 0
      const notHelpfulCount = review.review_helpfulness?.filter(v => v.vote === -1).length || 0
      return {
        ...review,
        helpful_count: helpfulCount,
        not_helpful_count: notHelpfulCount,
        user_vote: null // sera défini par la méthode dédiée si utilisateur connecté
      }
    })

    return { data: reviewsWithVotes, error: null, count, totalPages: Math.ceil(count / limit) }
  },

  /**
   * Récupère les détails d'un avis spécifique (avec réponses admin)
   */
  async getReviewById(reviewId) {
    const { data, error } = await supabase
      .from('product_reviews')
      .select(`
        *,
        user:user_id (id, nom_complet, email),
        review_media (id, media_url, media_type, position),
        review_replies (
          id,
          content,
          created_at,
          user:user_id (id, nom_complet, role)
        )
      `)
      .eq('id', reviewId)
      .single()

    if (error) return { data: null, error }
    return { data, error: null }
  },

  /**
   * Crée un nouvel avis
   */
  async createReview(reviewData) {
    const { user_id, product_id, rating, title, content, media = [] } = reviewData

    // Vérifier que l'utilisateur a acheté le produit (trigger s'en charge mais on peut prévalider)
    const { data: orderCheck, error: orderError } = await supabase
      .from('order_items')
      .select('order_id')
      .eq('product_id', product_id)
      .eq('order.user_id', user_id)
      .eq('order.payment_status', 'paye')
      .not('order.statut', 'eq', 'annulee')
      .limit(1)

    if (orderError) return { data: null, error: orderError }

    const verifiedPurchase = orderCheck && orderCheck.length > 0

    // Insertion de l'avis
    const { data: review, error: reviewError } = await supabase
      .from('product_reviews')
      .insert({
        user_id,
        product_id,
        rating,
        title: title || null,
        content,
        verified_purchase: verifiedPurchase,
        status: 'pending' // modération manuelle
      })
      .select()
      .single()

    if (reviewError) return { data: null, error: reviewError }

    // Insertion des médias associés
    if (media.length > 0) {
      const mediaItems = media.map((item, idx) => ({
        review_id: review.id,
        media_url: item.url,
        media_type: item.type,
        position: idx
      }))
      const { error: mediaError } = await supabase
        .from('review_media')
        .insert(mediaItems)
      if (mediaError) console.error('Erreur insertion médias:', mediaError)
    }

    return { data: review, error: null }
  },

  /**
   * Met à jour un avis (seulement par l'auteur ou admin)
   */
  async updateReview(reviewId, userId, updates) {
    const allowed = ['rating', 'title', 'content']
    const safeUpdates = Object.fromEntries(
      Object.entries(updates).filter(([k]) => allowed.includes(k))
    )
    safeUpdates.updated_at = new Date()

    const { data, error } = await supabase
      .from('product_reviews')
      .update(safeUpdates)
      .eq('id', reviewId)
      .eq('user_id', userId) // sécurité : l'utilisateur ne peut modifier que ses propres avis
      .select()
      .single()

    if (error) return { data: null, error }
    return { data, error: null }
  },

  /**
   * Supprime un avis (soft delete) – utilisateur ou admin
   */
  async deleteReview(reviewId, userId, isAdmin = false) {
    let query = supabase.from('product_reviews').update({ deleted_at: new Date() }).eq('id', reviewId)
    if (!isAdmin) query = query.eq('user_id', userId)

    const { error } = await query
    if (error) return { error }
    return { error: null }
  },

  /**
   * Vote "utile / pas utile" sur un avis
   */
  async voteReview(reviewId, userId, vote) {
    // vote : 1 = utile, -1 = pas utile
    if (![1, -1].includes(vote)) return { error: 'Vote invalide' }

    // Vérifier si l'utilisateur a déjà voté
    const { data: existing, error: findError } = await supabase
      .from('review_helpfulness')
      .select('id, vote')
      .eq('review_id', reviewId)
      .eq('user_id', userId)
      .maybeSingle()

    if (findError) return { error: findError }

    if (existing) {
      // Mettre à jour le vote existant
      if (existing.vote === vote) {
        // Supprimer le vote (toggle)
        const { error: delError } = await supabase
          .from('review_helpfulness')
          .delete()
          .eq('id', existing.id)
        return delError ? { error: delError } : { error: null }
      } else {
        // Changer le vote
        const { error: updError } = await supabase
          .from('review_helpfulness')
          .update({ vote })
          .eq('id', existing.id)
        return updError ? { error: updError } : { error: null }
      }
    } else {
      // Nouveau vote
      const { error: insError } = await supabase
        .from('review_helpfulness')
        .insert({ review_id: reviewId, user_id: userId, vote })
      return insError ? { error: insError } : { error: null }
    }
  },

  /**
   * Récupère le vote de l'utilisateur pour un avis spécifique
   */
  async getUserReviewVote(reviewId, userId) {
    const { data, error } = await supabase
      .from('review_helpfulness')
      .select('vote')
      .eq('review_id', reviewId)
      .eq('user_id', userId)
      .maybeSingle()

    if (error) return { vote: null, error }
    return { vote: data?.vote || null, error: null }
  },

  /**
   * Ajoute une réponse admin à un avis
   */
  async addReviewReply(reviewId, adminId, content) {
    const { data, error } = await supabase
      .from('review_replies')
      .insert({
        review_id: reviewId,
        user_id: adminId,
        content
      })
      .select()
      .single()

    if (error) return { data: null, error }
    return { data, error: null }
  },

  /**
   * Modère un avis (changer le status)
   */
  async moderateReview(reviewId, status, adminResponse = null) {
    if (!['pending', 'approved', 'rejected', 'spam'].includes(status)) {
      return { error: 'Statut invalide' }
    }

    const updateData = { status }
    if (adminResponse) {
      updateData.admin_response = adminResponse
      updateData.responded_at = new Date()
    }

    const { data, error } = await supabase
      .from('product_reviews')
      .update(updateData)
      .eq('id', reviewId)
      .select()
      .single()

    if (error) return { data: null, error }
    return { data, error: null }
  },

  /**
   * Récupère les statistiques d'avis pour un produit
   */
  async getReviewStats(productId) {
    const { data, error } = await supabase
      .from('product_reviews')
      .select('rating', { count: 'exact' })
      .eq('product_id', productId)
      .eq('status', 'approved')
      .is('deleted_at', null)

    if (error) return { stats: null, error }

    const total = data.length
    if (total === 0) {
      return {
        stats: { average: 0, total: 0, distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 } },
        error: null
      }
    }

    const sum = data.reduce((acc, r) => acc + r.rating, 0)
    const average = parseFloat((sum / total).toFixed(2))

    const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
    data.forEach(r => { distribution[r.rating]++ })

    return {
      stats: { average, total, distribution },
      error: null
    }
  },

  /**
   * Récupère les avis d'un utilisateur
   */
  async getUserReviews(userId) {
    const { data, error } = await supabase
      .from('product_reviews')
      .select(`
        *,
        product:product_id (id, nom, slug, image_principale)
      `)
      .eq('user_id', userId)
      .is('deleted_at', null)
      .order('created_at', { ascending: false })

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
      marge_unitaire: item.marge_unitaire || (item.prix_vente - item.prix_revient),
      nom_produit: item.product?.nom || item.nom_produit || null,
      image_url: item.product?.thumbnailUrl || item.product?.image_principale || item.image_url || null,
      sku: item.product?.sku || item.sku || null,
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

  async confirmOrder(orderId, paymentReference = null) {
    const { data: order, error: updateError } = await supabase
      .from('orders')
      .update({
        statut: 'payee',
        payment_status: 'paye',
        payment_reference: paymentReference,
        updated_at: new Date(),
      })
      .eq('id', orderId)
      .select()
      .single()

    if (updateError) return { data: null, error: updateError }

    await supabase.from('transactions').insert({
      order_id: orderId,
      user_id: order.user_id,
      amount: order.total,
      status: 'success',
      payment_method: 'feexpay',
      payment_reference: paymentReference,
      feexpay_transaction_id: paymentReference,
    })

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
            *,
            categorie:product_categories (
              id,
              nom,
              slug,
              description,
              image_url,
              parent_id,
              is_active
            ),
            product_images (
              id,
              image_url,
              position,
              is_primary,
              alt_text,
              created_at
            ),
            videos (
              id,
              titre,
              description,
              url,
              type,
              module,
              date_publication,
              date_expiration,
              statut,
              thumbnail_url,
              created_at,
              updated_at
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
        product: item.product ? _normalizeProductComplete(item.product) : null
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
      .neq('statut', 'annulee')  // ✅ exclure les annulées
      .order('date_calcul', { ascending: false })

    if (error) return { data: null, error }

    const totals = { niveau1: 0, niveau2: 0, total: 0 }
    data.forEach(comm => {
      // Seules les commissions validées ou payées comptent dans les totaux
      if (['validee', 'payee'].includes(comm.statut)) {
        if (comm.niveau === 1) totals.niveau1 += Number(comm.montant)
        if (comm.niveau === 2) totals.niveau2 += Number(comm.montant)
        totals.total += Number(comm.montant)
      }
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
            *,
            categorie:product_categories (
              id,
              nom,
              slug,
              description,
              image_url,
              parent_id,
              is_active
            ),
            product_images (
              id,
              image_url,
              position,
              is_primary,
              alt_text,
              created_at
            ),
            videos (
              id,
              titre,
              description,
              url,
              type,
              module,
              date_publication,
              date_expiration,
              statut,
              thumbnail_url,
              created_at,
              updated_at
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
    return { data: _normalizeCartComplete(data), error: null }
  }
}

// ============================================================
// HELPERS PRIVÉS (COMPLETS) – CORRIGÉS POUR RÉTROCOMPATIBILITÉ
// ============================================================

function _normalizeProductComplete(product) {
  if (!product) return product

  const images = (product.product_images ?? [])
    .slice()
    .sort((a, b) => a.position - b.position)

  const primaryImage =
    images.find(img => img.is_primary === true) ||
    images.find(img => img.position === 0) ||
    images[0] ||
    null

  const thumbnailUrl = primaryImage?.image_url || product.image_principale || null

  const videos = (product.videos ?? [])
    .slice()
    .sort((a, b) => new Date(b.date_publication) - new Date(a.date_publication))

  const categoryObject = product.categorie || null
  const categoryName = categoryObject?.nom || null

  const { categorie, ...rest } = product

  return {
    ...rest,
    category: categoryObject,
    categorie: categoryName,
    images,
    primaryImage,
    thumbnailUrl,
    videos,
  }
}

function _normalizeCartComplete(cart) {
  if (!cart) return cart
  return {
    ...cart,
    cart_items: (cart.cart_items ?? []).map(item => ({
      ...item,
      product: item.product ? _normalizeProductComplete(item.product) : null
    }))
  }
}