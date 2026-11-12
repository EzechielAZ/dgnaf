import { useState, useEffect, useCallback } from 'react'
import { adminService } from '../services/adminService'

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

function unwrap(state) {
  const payload = state.data
  const rows = Array.isArray(payload?.data) ? payload.data : []
  const supabaseErr = typeof payload?.error === 'string'
    ? payload.error
    : payload?.error?.message || null
  return {
    rows,
    total: payload?.total ?? 0,
    pageSize: payload?.pageSize ?? 20,
    loading: state.loading,
    error: state.error || supabaseErr || null,
    reload: state.reload,
  }
}

export const useAdminStats = () => useAsync(adminService.getStats)

export const useAdminVideos = ({
  page = 1, search = '', statut = '', type = '', module = '', pageSize = 20,
} = {}) => {
  const state = useAsync(
    () => adminService.listVideos({ page, search, statut, type, module, pageSize }),
    [page, search, statut, type, module, pageSize]
  )
  const { rows, total, pageSize: ps, loading, error, reload } = unwrap(state)

  const wrap = (fn) => async (...args) => {
    const r = await fn(...args)
    if (r.data?.success) reload()
    return r
  }

  return {
    videos: rows,
    total,
    pageSize: ps,
    totalPages: Math.max(1, Math.ceil(total / ps)),
    loading,
    error,
    reload,
    create:  wrap(adminService.createVideo),
    update:  wrap(adminService.updateVideo),
    publish: wrap(adminService.publishVideo),
    remove:  wrap(adminService.deleteVideo),
    getById: adminService.getVideoById,
  }
}

export const useAdminProducts = ({
  page = 1, search = '', statut = '', featured = null, pageSize = 20,
} = {}) => {
  const state = useAsync(
    () => adminService.listProducts({ page, search, statut, featured, pageSize }),
    [page, search, statut, featured, pageSize]
  )
  const { rows, total, pageSize: ps, loading, error, reload } = unwrap(state)

  const wrap = (fn) => async (...args) => {
    const r = await fn(...args)
    if (r.data?.success) reload()
    return r
  }

  return {
    products: rows,
    total,
    pageSize: ps,
    totalPages: Math.max(1, Math.ceil(total / ps)),
    loading,
    error,
    reload,
    create:  wrap(adminService.createProduct),
    update:  wrap(adminService.updateProduct),
    publish: wrap(adminService.publishProduct),
    remove:  wrap(adminService.deleteProduct),
    reorder: wrap(adminService.reorderFeatured),
    getById: adminService.getProductById,
  }
}

export const useAdminSettings = () => {
  const state = useAsync(adminService.listSettings)
  const { rows, loading, error, reload } = unwrap(state)

  const wrap = (fn) => async (...args) => {
    const r = await fn(...args)
    if (r.data?.success) reload()
    return r
  }

  return {
    data: rows,
    loading,
    error,
    reload,
    update: wrap(adminService.updateSetting),
  }
}

export const useAdminSequence = () => {
  const state = useAsync(adminService.listSequenceVideos)
  const { rows, loading, error, reload } = unwrap(state)

  const wrap = (fn) => async (...args) => {
    const r = await fn(...args)
    if (r.data?.success) reload()
    return r
  }

  return {
    videos: rows,
    loading,
    error,
    reload,
    reorder: wrap(adminService.reorderSequence),
    setDelay: wrap(adminService.setSequenceDelay),
  }
}