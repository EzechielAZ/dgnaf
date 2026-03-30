// services/searchService.js
import { supabase } from "../../../../shared/lib/supabase"

export const searchService = {
  /**
   * Recherche de produits avec filtres et pagination
   */
  async searchProducts(query, filters = {}, page = 1, pageSize = 20) {
    let supabaseQuery = supabase
      .from('products')
      .select('*', { count: 'exact', head: false })
      .eq('statut', 'actif')

    // Recherche textuelle
    if (query && query.trim()) {
      supabaseQuery = supabaseQuery.ilike('nom', `%${query.trim()}%`)
    }

    // Filtre catégorie
    if (filters.category && filters.category.trim()) {
      supabaseQuery = supabaseQuery.eq('categorie', filters.category)
    }

    // Filtre prix minimum (vérifier null/undefined et que c'est un nombre)
    const minPrice = filters.minPrice != null && !isNaN(filters.minPrice) ? Number(filters.minPrice) : null
    if (minPrice !== null) {
      supabaseQuery = supabaseQuery.gte('prix_vente', minPrice)
    }

    // Filtre prix maximum
    const maxPrice = filters.maxPrice != null && !isNaN(filters.maxPrice) ? Number(filters.maxPrice) : null
    if (maxPrice !== null) {
      supabaseQuery = supabaseQuery.lte('prix_vente', maxPrice)
    }

    // Tri
    if (filters.sortBy === 'price_asc') {
      supabaseQuery = supabaseQuery.order('prix_vente', { ascending: true })
    } else if (filters.sortBy === 'price_desc') {
      supabaseQuery = supabaseQuery.order('prix_vente', { ascending: false })
    } else {
      supabaseQuery = supabaseQuery.order('date_creation', { ascending: false })
    }

    // Pagination
    const from = (page - 1) * pageSize
    const to = from + pageSize - 1
    supabaseQuery = supabaseQuery.range(from, to)

    const { data, error, count } = await supabaseQuery
    if (error) return { data: null, total: 0, error }
    return { data: data || [], total: count || 0, error: null }
  },

  /**
   * Sauvegarde d'une requête dans l'historique
   */
  async saveSearchQuery(userId, queryText, resultsCount, filters = {}, sessionId = null) {
    if (!queryText || queryText.trim() === '') return

    const normalized = queryText.trim().toLowerCase()
    let queryId = null

    // Récupérer ou créer l'entrée dans search_queries
    const { data: existing } = await supabase
      .from('search_queries')
      .select('id')
      .eq('query_text', normalized)
      .maybeSingle()

    if (existing) {
      queryId = existing.id
    } else {
      const { data: inserted, error: insertError } = await supabase
        .from('search_queries')
        .insert({ query_text: normalized })
        .select('id')
        .single()
      if (insertError) return
      queryId = inserted.id
    }

    // Enregistrer l'historique
    const historyData = {
      query_id: queryId,
      results_count: resultsCount,
      filters: filters,
      searched_at: new Date().toISOString(),
    }

    if (userId) {
      historyData.user_id = userId
    } else if (sessionId) {
      historyData.session_id = sessionId
    } else {
      return
    }

    await supabase.from('user_search_history').insert(historyData)

    // Mettre à jour les statistiques
    const today = new Date().toISOString().split('T')[0]
    const { data: stats } = await supabase
      .from('search_stats')
      .select('id, search_count')
      .eq('query_id', queryId)
      .eq('date', today)
      .maybeSingle()

    if (stats) {
      await supabase
        .from('search_stats')
        .update({ search_count: stats.search_count + 1 })
        .eq('id', stats.id)
    } else {
      await supabase
        .from('search_stats')
        .insert({
          query_id: queryId,
          date: today,
          search_count: 1,
          unique_users: userId ? 1 : 0,
          avg_results: resultsCount,
        })
    }
  },

  /**
   * Suggestions de recherche (préfixe)
   */
  async getSuggestions(prefix, limit = 5) {
    if (!prefix || prefix.length < 2) return []

    const { data, error } = await supabase
      .from('search_queries')
      .select('query_text')
      .ilike('query_text', `${prefix}%`)
      .order('query_text')
      .limit(limit)

    if (error) return []
    return data.map(row => row.query_text)
  },

  /**
   * Historique de recherche d'un utilisateur
   */
  async getUserSearchHistory(userId, limit = 10) {
    if (!userId) return []

    const { data, error } = await supabase
      .from('user_search_history')
      .select(`
        id,
        searched_at,
        results_count,
        filters,
        search_queries ( query_text )
      `)
      .eq('user_id', userId)
      .order('searched_at', { ascending: false })
      .limit(limit)

    if (error) return []
    return data.map(item => ({
      id: item.id,
      query: item.search_queries.query_text,
      searchedAt: item.searched_at,
      resultsCount: item.results_count,
      filters: item.filters,
    }))
  },

  /**
   * Supprimer un élément de l'historique
   */
  async deleteSearchHistoryItem(historyId) {
    const { error } = await supabase
      .from('user_search_history')
      .delete()
      .eq('id', historyId)
    return { error }
  },

  /**
   * Effacer tout l'historique d'un utilisateur
   */
  async clearSearchHistory(userId) {
    const { error } = await supabase
      .from('user_search_history')
      .delete()
      .eq('user_id', userId)
    return { error }
  },
}