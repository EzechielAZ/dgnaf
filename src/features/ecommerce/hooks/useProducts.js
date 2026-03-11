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
  const [cart, setCart] = useState([])

  const { user } = useAuthContext()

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

  const addToCart = (product, quantite = 1) => {
    setCart(prev => {
      const existing = prev.find(item => item.product_id === product.id)
      if (existing) {
        return prev.map(item => item.product_id === product.id ? { ...item, quantite: item.quantite + quantite } : item)
      }
      return [...prev, { product_id: product.id, product, quantite, prix_unitaire: product.prix_vente, marge_unitaire: product.marge }]
    })
  }

  const removeFromCart = (productId) => setCart(prev => prev.filter(item => item.product_id !== productId))

  const updateQuantity = (productId, quantite) => {
    if (quantite <= 0) { removeFromCart(productId); return }
    setCart(prev => prev.map(item => item.product_id === productId ? { ...item, quantite } : item))
  }

  const clearCart = () => setCart([])
  const getCartTotal = () => cart.reduce((sum, item) => sum + (item.prix_unitaire * item.quantite), 0)

  const checkout = async () => {
    if (!user || cart.length === 0) return { success: false, error: 'Panier vide' }
    try {
      const total = getCartTotal()
      const { data, error } = await productService.createOrder(user.id, cart, total)
      if (error) throw error
      clearCart()
      await loadUserOrders()
      return { success: true, orderId: data.id }
    } catch (err) {
      return { success: false, error: err.message }
    }
  }

  useEffect(() => {
    loadProducts()
    if (user) {
      loadUserOrders()
      loadUserCommissions()
    }
  }, [loadProducts, loadUserOrders, loadUserCommissions, user])

  return {
    products, currentProduct, productVideos, orders, commissions,
    cart, loading, error, loadProducts, loadProduct, loadUserOrders,
    loadUserCommissions, addToCart, removeFromCart, updateQuantity,
    clearCart, getCartTotal, checkout
  }
}