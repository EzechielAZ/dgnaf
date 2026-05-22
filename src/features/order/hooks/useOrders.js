// order/hooks/useOrders.js
import { useState, useCallback } from 'react'
import { orderService } from '../services/orderService'
import { useAuthContext } from '../../../shared/contexts/AuthContext'

export const useOrders = () => {
  const [orders, setOrders]               = useState([])
  const [currentOrder, setCurrentOrder]   = useState(null)
  const [loading, setLoading]             = useState(false)
  const [loadingDetail, setLoadingDetail] = useState(false)
  const [error, setError]                 = useState(null)
  const [errorDetail, setErrorDetail]     = useState(null)

  const { user } = useAuthContext()

  // ── Liste ──────────────────────────────────────────────────
  const loadOrders = useCallback(async () => {
    if (!user) return
    setLoading(true)
    setError(null)
    try {
      const { data, error } = await orderService.getUserOrders(user.id)
      if (error) throw error
      setOrders(data || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [user])

  // ── Détail ─────────────────────────────────────────────────
  const loadOrder = useCallback(async (orderId) => {
    if (!user) return
    setLoadingDetail(true)
    setErrorDetail(null)
    setCurrentOrder(null)
    try {
      const { data, error } = await orderService.getOrderById(orderId, user.id)
      if (error) throw error
      setCurrentOrder(data)
    } catch (err) {
      setErrorDetail(err.message)
    } finally {
      setLoadingDetail(false)
    }
  }, [user])

  const clearCurrentOrder = useCallback(() => {
    setCurrentOrder(null)
    setErrorDetail(null)
  }, [])

  return {
    // Liste
    orders,
    loading,
    error,
    loadOrders,

    // Détail
    currentOrder,
    loadingDetail,
    errorDetail,
    loadOrder,
    clearCurrentOrder,
  }
}