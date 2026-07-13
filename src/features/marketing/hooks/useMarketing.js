import { useState, useEffect, useCallback } from 'react'
import { marketingService } from '../services/marketingService'

// Sentinel utilisé pour représenter "Contenu général" (sans produit associé)
// dans le même flux de navigation que les produits classiques
export const GENERAL_CONTENT_ID = '__general__'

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
  // — ou, si productId === GENERAL_CONTENT_ID, les contenus génériques
  // non rattachés à un produit précis
  const loadContentsForProduct = useCallback(async (productId) => {
    setLoading(true)
    setError(null)
    try {
      const params = productId === GENERAL_CONTENT_ID
        ? { sansProduit: true }
        : { produitId: productId }
      const res = await marketingService.getMarketingContents(params)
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