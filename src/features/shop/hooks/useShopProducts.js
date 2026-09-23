import { useCallback, useEffect, useState } from 'react'
import { listMyProducts } from '../services/shopService'

export default function useShopProducts({ limit = 20, statut = null, search = null } = {}) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [offset, setOffset] = useState(0)

  const refresh = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await listMyProducts({ limit, offset, statut, search })
      setData(res)
    } catch (err) {
      setError(err)
    } finally {
      setLoading(false)
    }
  }, [limit, offset, statut, search])

  useEffect(() => {
    refresh()
  }, [refresh])

  return {
    items: data?.items || [],
    total: data?.total || 0,
    limit,
    offset,
    setOffset,
    loading,
    error,
    refresh,
  }
}