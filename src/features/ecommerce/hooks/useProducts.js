import { useState, useEffect, useCallback } from 'react'
import { productService } from '../services/productService'
import { useAuthContext } from '../../../shared/contexts/AuthContext'

export const useProducts = () => {
  const [products, setProducts] = useState([])
  const [currentProduct, setCurrentProduct] = useState(null)
  const [productVideos, setProductVideos] = useState([])
  const [orders, setOrders] = useState([])
  const [commissions, setCommissions] = useState({ list: [], totals: { niveau1: 0, niveau2: 0, total: 0 } })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  
  // Nouveaux états pour le panier persistant
  const [cart, setCart] = useState([])
  const [cartId, setCartId] = useState(null)
  const [appliedCoupon, setAppliedCoupon] = useState(null)
  const [cartLoading, setCartLoading] = useState(false)
  
  const { user } = useAuthContext()
  const [sessionId] = useState(() => {
    // Générer ou récupérer un sessionId pour les invités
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
        // Utilisateur connecté → charger son panier actif
        const { data } = await productService.getActiveCart(user.id)
        cartData = data
      } else {
        // Invité → charger via session_id
        const { data } = await productService.getCartBySession(sessionId)
        cartData = data
      }

      if (cartData) {
        setCartId(cartData.id)
        
        // Transformer les cart_items en format compatible avec l'état local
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
        
        // Vérifier s'il y a un coupon appliqué
        if (cartData.cart_coupons?.length > 0) {
          setAppliedCoupon(cartData.cart_coupons[0])
        }
      } else {
        // Pas de panier existant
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
      
      // Recharger le panier pour avoir l'état à jour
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
    if (!cartId) {
      throw new Error('Panier vide')
    }

    try {
      const { data, error } = await productService.applyCoupon(cartId, couponCode)
      if (error) throw error

      setAppliedCoupon(data)
      await loadCart() // Recharger pour avoir le nouveau total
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
  const checkout = async () => {
    if (!user) {
      return { success: false, error: 'Connectez-vous pour finaliser votre commande' }
    }
    
    if (cart.length === 0) {
      return { success: false, error: 'Panier vide' }
    }

    try {
      const total = getCartTotalWithDiscount()
      
      // Préparer les items pour la commande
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

      // Vider le panier local et réinitialiser
      setCart([])
      setCartId(null)
      setAppliedCoupon(null)
      
      await loadUserOrders()
      
      return { success: true, orderId: data.id }
    } catch (err) {
      return { success: false, error: err.message }
    }
  }

  // ============================================================
  // PRODUITS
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
      const [productResult, videosResult] = await Promise.all([
        productService.getProductById(productId),
        productService.getProductVideos(productId)
      ])
      if (productResult.error) throw productResult.error
      if (videosResult.error) throw videosResult.error
      setCurrentProduct(productResult.data)
      setProductVideos(videosResult.data || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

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
    try {
      const { data, error } = await productService.getUserCommissions(user.id)
      if (error) throw error
      setCommissions(data)
    } catch (err) {
      console.error('Erreur chargement commissions:', err)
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
    loadCart() // Charger le panier (connecté ou invité)
  }, [user, loadUserOrders, loadUserCommissions, loadCart])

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
    
    // Codes promo
    applyCoupon,
    removeCoupon,
    
    // Rafraîchissement
    refreshCart: loadCart
  }
}