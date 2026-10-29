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

export const useAdminStats = () => useAsync(adminService.getStats)

export const useAdminVideos = () => {
  const { data, loading, error, reload } = useAsync(adminService.listVideos)
  const wrap = (fn) => async (...args) => { const r = await fn(...args); if (r.data?.success) reload(); return r }
  return {
    videos: data || [], loading, error, reload,
    create:  wrap(adminService.createVideo),
    update:  wrap(adminService.updateVideo),
    publish: wrap(adminService.publishVideo),
    remove:  wrap(adminService.deleteVideo),
  }
}

export const useAdminProducts = () => {
  const { data, loading, error, reload } = useAsync(adminService.listProducts)
  const wrap = (fn) => async (...args) => { const r = await fn(...args); if (r.data?.success) reload(); return r }
  return {
    products: data || [], loading, error, reload,
    create:  wrap(adminService.createProduct),
    update:  wrap(adminService.updateProduct),
    publish: wrap(adminService.publishProduct),
    remove:  wrap(adminService.deleteProduct),
  }
}

export const useAdminSettings = () => useAsync(adminService.listSettings)
