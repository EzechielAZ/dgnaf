import { useCallback, useEffect, useState } from 'react'
import { getStoreStats } from '../services/storeService'

export default function useStoreStats() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const refresh = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await getStoreStats()
      setData(res)
    } catch (err) {
      setError(err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { refresh() }, [refresh])

  return {
    shopsCount: data?.shops_count || 0,
    productsCount: data?.products_count || 0,
    categories: data?.categories || [],
    loading,
    error,
    refresh,
  }
}