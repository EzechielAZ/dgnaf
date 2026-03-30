// hooks/useSearch.js
import { useState, useEffect, useCallback, useRef } from 'react'
import { searchService } from '../services/searchService'
import { useAuthContext } from '../../../../shared/contexts/AuthContext'

export const useSearch = () => {
  const { user } = useAuthContext()
  const [query, setQuery] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')
  const [results, setResults] = useState([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [filters, setFilters] = useState({
    category: '',
    minPrice: null,
    maxPrice: null,
    sortBy: 'newest'
  })
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(false)
  const [suggestions, setSuggestions] = useState([])
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [history, setHistory] = useState([])

  const pageSize = 20
  const debounceTimer = useRef(null)

  // Débounce sur la requête
  useEffect(() => {
    if (debounceTimer.current) clearTimeout(debounceTimer.current)
    debounceTimer.current = setTimeout(() => {
      setDebouncedQuery(query)
    }, 300)
    return () => clearTimeout(debounceTimer.current)
  }, [query])

  // Charger l'historique si utilisateur connecté
  useEffect(() => {
    if (user) {
      loadHistory()
    }
  }, [user])

  const loadHistory = async () => {
    const data = await searchService.getUserSearchHistory(user.id, 10)
    setHistory(data)
  }

  // Recherche principale
  const performSearch = useCallback(async (searchQuery = debouncedQuery, currentPage = 1, currentFilters = filters) => {
    if (!searchQuery && !currentFilters.category && !currentFilters.minPrice && !currentFilters.maxPrice) {
      setResults([])
      setTotal(0)
      setHasMore(false)
      setLoading(false)
      return
    }

    setLoading(true)
    setError(null)

    const result = await searchService.searchProducts(
      searchQuery,
      currentFilters,
      currentPage,
      pageSize
    )

    if (result.error) {
      setError(result.error.message)
      setLoading(false)
      return
    }

    if (currentPage === 1) {
      setResults(result.data)
    } else {
      setResults(prev => [...prev, ...result.data])
    }
    setTotal(result.total)
    setHasMore(result.data.length === pageSize && (currentPage * pageSize) < result.total)

    // Sauvegarder la recherche (si utilisateur connecté et requête non vide)
    if (user && searchQuery && searchQuery.trim() !== '') {
      await searchService.saveSearchQuery(
        user.id,
        searchQuery,
        result.total,
        currentFilters,
        null
      )
      // Rafraîchir l'historique
      loadHistory()
    }

    setLoading(false)
  }, [user, debouncedQuery, filters, pageSize])

  // Charger plus de résultats
  const loadMore = useCallback(() => {
    if (!hasMore || loading) return
    setPage(prev => prev + 1)
  }, [hasMore, loading])

  // Déclencher la recherche quand le debouncedQuery ou les filtres changent
  useEffect(() => {
    setPage(1)
    performSearch(debouncedQuery, 1, filters)
  }, [debouncedQuery, filters])

  // Recharger quand la page change (pour pagination)
  useEffect(() => {
    if (page > 1) {
      performSearch(debouncedQuery, page, filters)
    }
  }, [page])

  // Mettre à jour les suggestions en fonction du query
  useEffect(() => {
    const fetchSuggestions = async () => {
      if (query.length >= 2) {
        const suggestionsList = await searchService.getSuggestions(query, 5)
        setSuggestions(suggestionsList)
        setShowSuggestions(true)
      } else {
        setSuggestions([])
        setShowSuggestions(false)
      }
    }
    fetchSuggestions()
  }, [query])

  const updateFilters = useCallback((newFilters) => {
    setFilters(prev => ({ ...prev, ...newFilters }))
    setPage(1)
  }, [])

  const clearFilters = useCallback(() => {
    setFilters({
      category: '',
      minPrice: null,
      maxPrice: null,
      sortBy: 'newest'
    })
    setPage(1)
  }, [])

  const clearSearch = useCallback(() => {
    setQuery('')
    setDebouncedQuery('')
    setResults([])
    setTotal(0)
    setPage(1)
    setShowSuggestions(false)
  }, [])

  const removeHistoryItem = useCallback(async (historyId) => {
    await searchService.deleteSearchHistoryItem(historyId)
    loadHistory()
  }, [])

  const clearAllHistory = useCallback(async () => {
    if (user) {
      await searchService.clearSearchHistory(user.id)
      loadHistory()
    }
  }, [user])

  return {
    // State
    query,
    setQuery,
    results,
    total,
    loading,
    error,
    filters,
    suggestions,
    showSuggestions,
    setShowSuggestions,
    history,
    hasMore,
    // Methods
    performSearch,
    updateFilters,
    clearFilters,
    clearSearch,
    loadMore,
    removeHistoryItem,
    clearAllHistory,
    loadHistory
  }
}