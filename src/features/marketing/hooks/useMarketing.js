import { useState, useEffect, useCallback } from 'react'
import { marketingService } from '../services/marketingService'

export const useMarketing = () => {
  const [products, setProducts]             = useState([])
  const [contents, setContents]             = useState([])
  const [initialLoading, setInitialLoading] = useState(true)
  const [loading, setLoading]               = useState(false)
  const [error, setError]                   = useState(null)

  // Charger les produits au montage uniquement
  useEffect(() => {
    const load = async () => {
      setError(null)
      try {
        const res = await marketingService.getProducts()
        if (res.error) throw res.error
        setProducts(res.data || [])
      } catch (err) {
        setError(err.message)
      } finally {
        setInitialLoading(false)
      }
    }
    load()
  }, [])

  // Charger tous les contenus d'un produit (tous réseaux confondus)
  const loadContentsForProduct = useCallback(async (productId) => {
    setLoading(true)
    setError(null)
    try {
      const res = await marketingService.getMarketingContents({ produitId: productId })
      if (res.error) throw res.error
      setContents(res.data || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  const clearContents = useCallback(() => setContents([]), [])

  return {
    products,
    contents,
    initialLoading,
    loading,
    error,
    loadContentsForProduct,
    clearContents,
  }
}