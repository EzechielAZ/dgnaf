import { useCallback, useEffect, useState } from 'react'
import { getMyShop } from '../services/shopService'

export default function useMyShop() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const refresh = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await getMyShop()
      setData(res)
    } catch (err) {
      setError(err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  return {
    data,
    loading,
    error,
    hasShop: !!data?.has_shop,
    shop: data?.shop || null,
    wallet: data?.wallet || null,
    primaryCategory: data?.primary_category || null,
    secondaryCategories: data?.secondary_categories || [],
    refresh,
  }
}