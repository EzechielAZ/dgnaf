import { useState, useEffect, useCallback } from 'react'
import { marketingService } from '../services/marketingService'

export const useMarketing = () => {
  const [socialNetworks, setSocialNetworks] = useState([])
  const [products, setProducts] = useState([])
  const [contents, setContents] = useState([])
  const [selectedNetwork, setSelectedNetwork] = useState(null)
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Charger les réseaux sociaux et les produits au montage
  useEffect(() => {
    const loadInitialData = async () => {
      setLoading(true)
      try {
        const [networksRes, productsRes] = await Promise.all([
          marketingService.getSocialNetworks(),
          marketingService.getProducts()
        ])
        if (networksRes.error) throw networksRes.error
        if (productsRes.error) throw productsRes.error
        setSocialNetworks(networksRes.data || [])
        setProducts(productsRes.data || [])
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    loadInitialData()
  }, [])

  // Charger les contenus en fonction des filtres
  const loadContents = useCallback(async (filters = {}) => {
    setLoading(true)
    try {
      const { data, error } = await marketingService.getMarketingContents(filters)
      if (error) throw error
      setContents(data || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  // Fonctions de filtrage
  const filterByNetwork = (networkId) => {
    setSelectedNetwork(networkId)
    setSelectedProduct(null)
    loadContents({ reseauSocialId: networkId })
  }

  const filterByProduct = (productId) => {
    setSelectedProduct(productId)
    setSelectedNetwork(null)
    loadContents({ produitId: productId })
  }

  const resetFilters = () => {
    setSelectedNetwork(null)
    setSelectedProduct(null)
    loadContents({})
  }

  return {
    socialNetworks,
    products,
    contents,
    selectedNetwork,
    selectedProduct,
    loading,
    error,
    filterByNetwork,
    filterByProduct,
    resetFilters,
    loadContents
  }
}