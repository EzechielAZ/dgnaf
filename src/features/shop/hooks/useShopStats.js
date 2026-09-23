import { useCallback, useEffect, useState } from 'react'
import { getMyShopStats } from '../services/shopService'

export default function useShopStats(period = '30d') {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const refresh = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await getMyShopStats(period)
      setData(res)
    } catch (err) {
      setError(err)
    } finally {
      setLoading(false)
    }
  }, [period])

  useEffect(() => {
    refresh()
  }, [refresh])

  return {
    totals: data?.totals || null,
    topProducts: data?.top_products || [],
    salesByDay: data?.sales_by_day || [],
    loading,
    error,
    refresh,
  }
}