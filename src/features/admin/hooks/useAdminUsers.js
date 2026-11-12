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
  const supabaseErr = typeof payload?.error === 'string' ? payload.error : payload?.error?.message || null
  return {
    rows,
    total: payload?.total ?? 0,
    pageSize: payload?.pageSize ?? 20,
    loading: state.loading,
    error: state.error || supabaseErr || null,
    reload: state.reload,
  }
}

export const useAdminUsers = ({
  page = 1, search = '', role = '', statut = '', pageSize = 20,
} = {}) => {
  const state = useAsync(
    () => adminService.listUsers({ page, search, role, statut, pageSize }),
    [page, search, role, statut, pageSize]
  )
  const { rows, total, pageSize: ps, loading, error, reload } = unwrap(state)

  const wrap = (fn) => async (...args) => {
    const r = await fn(...args)
    if (r.data?.success) reload()
    return r
  }

  return {
    users: rows,
    total,
    pageSize: ps,
    totalPages: Math.max(1, Math.ceil(total / ps)),
    loading,
    error,
    reload,
    updateStatus: wrap(adminService.updateUserStatus),
    updateRole: wrap(adminService.updateUserRole),
  }
}