import { useState, useEffect, useCallback } from 'react'
import { productService } from '../services/productService'
import { useAuthContext } from '../../../shared/contexts/AuthContext'

export const useProducts = () => {
  const [products, setProducts] = useState([])
  const [currentProduct, setCurrentProduct] = useState(null)
  const [productVideos, setProductVideos] = useState([])
  const [orders, setOrders] = useState([])
  const [commissions, setCommissions] = useState({
    list: [],
    totals: { niveau1: 0, niveau2: 0, total: 0 }
  })

  // États pour les avis (reviews)
  const [reviews, setReviews] = useState([])
  const [reviewStats, setReviewStats] = useState({ average: 0, total: 0, distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 } })
  const [loadingReviews, setLoadingReviews] = useState(false)
  const [reviewPagination, setReviewPagination] = useState({ page: 1, totalPages: 1, limit: 10, sort: 'newest', rating: null })
  const [userReviewVotes, setUserReviewVotes] = useState({}) // { reviewId: vote }

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // États du panier persistant
  const [cart, setCart] = useState([])
  const [cartId, setCartId] = useState(null)
  const [appliedCoupon, setAppliedCoupon] = useState(null)
  const [cartLoading, setCartLoading] = useState(false)

  const { user } = useAuthContext()

  const [sessionId] = useState(() => {
    let sid = localStorage.getItem('cart_session_id')
    if (!sid) {
      sid = 'session_' + Math.random().toString(36).substring(2, 15)
      localStorage.setItem('cart_session_id', sid)
    }
    return sid
  })

  // ============================================================
  // CHARGEMENT DU PANIER
  // ============================================================
  const loadCart = useCallback(async () => {
    setCartLoading(true)
    try {
      let cartData = null

      if (user) {
        const { data } = await productService.getActiveCart(user.id)
        cartData = data
      } else {
        const { data } = await productService.getCartBySession(sessionId)
        cartData = data
      }

      if (cartData) {
        setCartId(cartData.id)

        const items = cartData.cart_items?.map(item => ({
          id: item.id,
          product_id: item.product.id,
          product: item.product,
          quantite: item.quantity,
          prix_unitaire: item.price_at_add,
          marge_unitaire: item.product.prix_vente - (item.product.prix_revient || 0),
          variant_data: item.variant_data,
          notes: item.notes
        })) || []

        setCart(items)

        if (cartData.cart_coupons?.length > 0) {
          setAppliedCoupon(cartData.cart_coupons[0])
        }
      } else {
        setCartId(null)
        setCart([])
        setAppliedCoupon(null)
      }
    } catch (err) {
      console.error('Erreur chargement panier:', err)
    } finally {
      setCartLoading(false)
    }
  }, [user, sessionId])

  // ============================================================
  // CRÉATION D'UN NOUVEAU PANIER
  // ============================================================
  const ensureCart = useCallback(async () => {
    if (cartId) return cartId

    const { data, error } = await productService.createCart(
      user?.id || null,
      user ? null : sessionId
    )

    if (error) throw error
    setCartId(data.id)
    return data.id
  }, [cartId, user, sessionId])

  // ============================================================
  // GESTION DU PANIER
  // ============================================================
  const addToCart = async (product, quantite = 1, variantData = {}) => {
    try {
      const currentCartId = await ensureCart()

      const { data, error } = await productService.addToCart(
        currentCartId,
        product,
        quantite,
        variantData
      )

      if (error) throw error

      await loadCart()
    } catch (err) {
      console.error('Erreur ajout au panier:', err)
      throw err
    }
  }

  const removeFromCart = async (productId) => {
    try {
      const item = cart.find(i => i.product_id === productId)
      if (!item) return

      const { error } = await productService.removeFromCart(item.id)
      if (error) throw error

      await loadCart()
    } catch (err) {
      console.error('Erreur suppression du panier:', err)
    }
  }

  const updateQuantity = async (productId, newQuantity) => {
    if (newQuantity <= 0) {
      await removeFromCart(productId)
      return
    }

    try {
      const item = cart.find(i => i.product_id === productId)
      if (!item) return

      const product = products.find(p => p.id === productId)
      if (product && product.stock < newQuantity) {
        throw new Error('Stock insuffisant')
      }

      const { error } = await productService.updateCartItemQuantity(
        item.id,
        newQuantity,
        product?.stock || 0
      )

      if (error) throw error
      await loadCart()
    } catch (err) {
      console.error('Erreur mise à jour quantité:', err)
      throw err
    }
  }

  const clearCart = async () => {
    if (!cartId) return

    try {
      const { error } = await productService.clearCart(cartId)
      if (error) throw error
      await loadCart()
    } catch (err) {
      console.error('Erreur vidage panier:', err)
    }
  }

  const getCartTotal = () => {
    return cart.reduce((sum, item) => sum + (item.prix_unitaire * item.quantite), 0)
  }

  const getCartSubtotal = () => getCartTotal()

  const getCartTotalWithDiscount = () => {
    const subtotal = getCartTotal()
    if (appliedCoupon) {
      return subtotal - (appliedCoupon.discount_amount || 0)
    }
    return subtotal
  }

  // ============================================================
  // CODES PROMO
  // ============================================================
  const applyCoupon = async (couponCode) => {
    if (!cartId) throw new Error('Panier vide')

    try {
      const { data, error } = await productService.applyCoupon(cartId, couponCode)
      if (error) throw error

      setAppliedCoupon(data)
      await loadCart()
      return { success: true, discount: data.discount_amount }
    } catch (err) {
      return { success: false, error: err.message }
    }
  }

  const removeCoupon = async () => {
    if (!cartId || !appliedCoupon) return

    try {
      const { error } = await productService.removeCoupon(cartId)
      if (error) throw error

      setAppliedCoupon(null)
      await loadCart()
    } catch (err) {
      console.error('Erreur suppression coupon:', err)
    }
  }

  // ============================================================
  // CHECKOUT
  // ============================================================
  // Dans useProducts.js, remplacer la fonction checkout existante par celle-ci :

  const checkout = async () => {
    if (!user) {
      return { success: false, error: 'Connectez-vous pour finaliser votre commande' }
    }
    if (cart.length === 0) {
      return { success: false, error: 'Panier vide' }
    }

    try {
      const total = getCartTotalWithDiscount()
      const items = cart.map(item => ({
        product_id: item.product_id,
        quantite: item.quantite,
        prix_unitaire: item.prix_unitaire,
        marge_unitaire: item.marge_unitaire
      }))

      const { data, error } = await productService.createOrder(
        user.id,
        items,
        total,
        cartId
      )

      if (error) throw error

      // ⚠️ NE PLUS VIDER LE PANIER ICI
      // setCart([]); setCartId(null); setAppliedCoupon(null); // à supprimer
      // Ne pas recharger les commandes non plus

      return { success: true, orderId: data.id }
    } catch (err) {
      return { success: false, error: err.message }
    }
  }

  const buyNow = async (product, quantity = 1) => {
    if (!user) return { success: false, error: 'Connectez-vous pour acheter' }

    try {
      const item = {
        product_id: product.id,
        quantite: quantity,
        prix_unitaire: product.prix_vente,
        marge_unitaire: product.prix_vente - (product.prix_revient || 0),
        product,
      }

      const { data, error } = await productService.createOrder(
        user.id,
        [item],
        product.prix_vente * quantity,
        null  // pas de cartId, achat direct
      )

      if (error) throw error
      return { success: true, orderId: data.id }
    } catch (err) {
      return { success: false, error: err.message }
    }
  }

  // ============================================================
  // PRODUITS (avec données complètes)
  // ============================================================
  const loadProducts = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const { data, error } = await productService.getProducts()
      if (error) throw error
      setProducts(data || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  const loadProduct = useCallback(async (productId) => {
    setLoading(true)
    setError(null)
    try {
      const { data, error } = await productService.getProductById(productId)
      if (error) throw error

      setCurrentProduct(data)
      const filteredVideos = (data.videos || []).filter(
        v => v.type === 'presentation_produit' && v.statut === 'publie'
      )
      setProductVideos(filteredVideos)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  // ============================================================
  // AVIS (REVIEWS)
  // ============================================================
  const loadReviews = useCallback(async (productId, options = {}) => {
    if (!productId) return
    setLoadingReviews(true)
    try {
      // ← Ne plus spreader reviewPagination ici, utiliser des valeurs par défaut fixes
      const { page = 1, limit = 10, sort = 'newest', rating = null } = options

      const { data, error, count, totalPages } = await productService.getProductReviews(productId, {
        page, limit, sort, rating
      })
      if (error) throw error
      setReviews(data || [])
      setReviewPagination(prev => ({ ...prev, page, totalPages, limit, sort, rating }))

      if (user && data?.length) {
        const votesMap = {}
        await Promise.all(data.map(async (review) => {
          const { vote } = await productService.getUserReviewVote(review.id, user.id)
          if (vote) votesMap[review.id] = vote
        }))
        setUserReviewVotes(votesMap)
      }
    } catch (err) {
      console.error('Erreur chargement avis:', err)
    } finally {
      setLoadingReviews(false)
    }
  }, [user])

  const loadReviewStats = useCallback(async (productId) => {
    if (!productId) return
    try {
      const { stats, error } = await productService.getReviewStats(productId)
      if (error) throw error
      setReviewStats(stats)
    } catch (err) {
      console.error('Erreur chargement stats avis:', err)
    }
  }, [])

  const submitReview = async (productId, reviewData) => {
    if (!user) {
      return { success: false, error: 'Vous devez être connecté pour laisser un avis' }
    }
    try {
      const { data, error } = await productService.createReview({
        user_id: user.id,
        product_id: productId,
        ...reviewData
      })
      if (error) throw error
      // Recharger les avis et les stats
      await loadReviews(productId)
      await loadReviewStats(productId)
      return { success: true, review: data }
    } catch (err) {
      return { success: false, error: err.message }
    }
  }

  const voteReview = async (reviewId, voteValue) => {
    if (!user) {
      return { success: false, error: 'Connectez-vous pour voter' }
    }
    try {
      const { error } = await productService.voteReview(reviewId, user.id, voteValue)
      if (error) throw error
      // Mettre à jour localement le vote
      setUserReviewVotes(prev => {
        const current = prev[reviewId]
        if (current === voteValue) {
          // retrait du vote
          const newVotes = { ...prev }
          delete newVotes[reviewId]
          return newVotes
        } else {
          return { ...prev, [reviewId]: voteValue }
        }
      })
      // Recharger les avis pour mettre à jour les compteurs
      if (currentProduct) {
        await loadReviews(currentProduct.id)
      }
      return { success: true }
    } catch (err) {
      return { success: false, error: err.message }
    }
  }

  // ============================================================
  // COMMANDES ET COMMISSIONS
  // ============================================================
  const loadUserOrders = useCallback(async () => {
    if (!user) return
    try {
      const { data, error } = await productService.getUserOrders(user.id)
      if (error) throw error
      setOrders(data || [])
    } catch (err) {
      console.error('Erreur chargement commandes:', err)
    }
  }, [user])

  const loadUserCommissions = useCallback(async () => {
    if (!user) return
    setError(null)
    try {
      const { data, error } = await productService.getUserCommissions(user.id)
      if (error) throw error
      setCommissions(data)
    } catch (err) {
      console.error('Erreur chargement commissions:', err)
      setError(err.message) // ← CommissionsPage voit maintenant l'erreur
    }
  }, [user])

  // ============================================================
  // EFFETS
  // ============================================================
  useEffect(() => {
    loadProducts()
  }, [loadProducts])

  useEffect(() => {
    if (user) {
      loadUserOrders()
      loadUserCommissions()
    }
    loadCart()
  }, [user, loadUserOrders, loadUserCommissions, loadCart])

  // Quand le produit courant change, charger ses avis et stats
  useEffect(() => {
    if (currentProduct?.id) {
      loadReviews(currentProduct.id)
      loadReviewStats(currentProduct.id)
    }
  }, [currentProduct, loadReviews, loadReviewStats])

  return {
    // Produits
    products,
    currentProduct,
    productVideos,
    loading,
    error,
    loadProducts,
    loadProduct,

    // Commandes et commissions
    orders,
    commissions,
    loadUserOrders,
    loadUserCommissions,

    // Panier
    cart,
    cartId,
    cartLoading,
    appliedCoupon,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    getCartTotal,
    getCartSubtotal,
    getCartTotalWithDiscount,

    // Checkout
    checkout,

    buyNow,

    // Codes promo
    applyCoupon,
    removeCoupon,

    // Rafraîchissement
    refreshCart: loadCart,

    // AVIS (reviews)
    reviews,
    reviewStats,
    loadingReviews,
    reviewPagination,
    userReviewVotes,
    loadReviews,
    loadReviewStats,
    submitReview,
    voteReview,
  }
}