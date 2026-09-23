import { useCallback, useEffect, useState } from 'react'
import { listStoreProducts } from '../services/storeService'

export default function useStoreProducts({ limit = 24, search = null, categoryId = null, shopId = null } = {}) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [offset, setOffset] = useState(0)

  const refresh = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await listStoreProducts({ limit, offset, search, categoryId, shopId })
      setData(res)
    } catch (err) {
      setError(err)
      setData({ items: [], total: 0 })
    } finally {
      setLoading(false)
    }
  }, [limit, offset, search, categoryId, shopId])

  useEffect(() => { refresh() }, [refresh])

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