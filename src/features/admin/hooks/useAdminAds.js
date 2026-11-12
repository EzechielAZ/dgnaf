import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../../../shared/lib/supabase'

// Petit helper interne pour gérer l'état asynchrone
function useAsync(fn, deps = []) {
  const [state, setState] = useState({ data: null, loading: true, error: null })
  const load = useCallback(async () => {
    setState(s => ({ ...s, loading: true, error: null }))
    try {
      const data = await fn()
      setState({ data, loading: false, error: null })
    } catch (e) {
      setState({ data: null, loading: false, error: e.message })
    }
  }, deps)
  useEffect(() => { load() }, [load])
  return { ...state, reload: load }
}

// Helper pour unwrap le format JSONB de nos RPCs
function unwrap(state) {
  const payload = state.data
  const rows = Array.isArray(payload?.items) ? payload.items : []
  return {
    rows,
    total: payload?.total ?? 0,
    pageSize: payload?.page_size ?? 20,
    loading: state.loading,
    error: state.error || payload?.error || null,
    reload: state.reload,
  }
}

// ─────────────────────────────────────────────────────────────
// 1. ANNONCEURS
// ─────────────────────────────────────────────────────────────
export const useAdminAdvertisers = ({ page = 1, search = '', statut = '', pageSize = 20 } = {}) => {
  const state = useAsync(
    async () => {
      const { data, error } = await supabase.rpc('admin_list_advertisers', { p_search: search, p_statut: statut, p_page: page, p_page_size: pageSize })
      if (error) throw error
      return data
    },
    [page, search, statut, pageSize]
  )
  const { rows, total, loading, error, reload } = unwrap(state)

  const wrap = (fn) => async (...args) => {
    const { data, error } = await fn(...args)
    if (!error && data?.success) reload()
    return { data, error }
  }

  return {
    advertisers: rows, total, loading, error, reload,
    create: wrap((payload) => supabase.rpc('admin_create_advertiser', { p_payload: payload })),
    update: wrap((id, payload) => supabase.rpc('admin_update_advertiser', { p_id: id, p_payload: payload })),
    remove: wrap((id) => supabase.rpc('admin_delete_advertiser', { p_id: id })),
  }
}

// ─────────────────────────────────────────────────────────────
// 2. CRÉATIONS (Creatives)
// ─────────────────────────────────────────────────────────────
export const useAdminCreatives = ({ page = 1, search = '', advertiserId = null, pageSize = 20 } = {}) => {
  const state = useAsync(
    async () => {
      const { data, error } = await supabase.rpc('admin_list_creatives', { p_search: search, p_advertiser_id: advertiserId, p_page: page, p_page_size: pageSize })
      if (error) throw error
      return data
    },
    [page, search, advertiserId, pageSize]
  )
  const { rows, total, loading, error, reload } = unwrap(state)

  const wrap = (fn) => async (...args) => {
    const { data, error } = await fn(...args)
    if (!error && data?.success) reload()
    return { data, error }
  }

  return {
    creatives: rows, total, loading, error, reload,
    create: wrap((payload) => supabase.rpc('admin_create_creative', { p_payload: payload })),
    update: wrap((id, payload) => supabase.rpc('admin_update_creative', { p_id: id, p_payload: payload })),
  }
}

// ─────────────────────────────────────────────────────────────
// 3. CAMPAGNES
// ─────────────────────────────────────────────────────────────
export const useAdminCampaigns = ({ page = 1, search = '', statut = '', advertiserId = null, pageSize = 20 } = {}) => {
  const state = useAsync(
    async () => {
      const { data, error } = await supabase.rpc('admin_list_campaigns', { p_search: search, p_statut: statut, p_advertiser_id: advertiserId, p_page: page, p_page_size: pageSize })
      if (error) throw error
      return data
    },
    [page, search, statut, advertiserId, pageSize]
  )
  const { rows, total, loading, error, reload } = unwrap(state)

  const wrap = (fn) => async (...args) => {
    const { data, error } = await fn(...args)
    if (!error && data?.success) reload()
    return { data, error }
  }

  return {
    campaigns: rows, total, loading, error, reload,
    create: wrap((payload) => supabase.rpc('admin_create_campaign', { p_payload: payload })),
    update: wrap((id, payload) => supabase.rpc('admin_update_campaign', { p_id: id, p_payload: payload })),
    changeStatus: wrap((id, newStatus, comment) => supabase.rpc('admin_change_campaign_status', { p_id: id, p_new_status: newStatus, p_comment: comment })),
  }
}