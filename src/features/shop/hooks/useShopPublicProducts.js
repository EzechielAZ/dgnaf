import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../../../shared/lib/supabase'

export default function useShopPublicProducts(shopId, { limit = 24, search = null, categoryId = null } = {}) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(!!shopId)
  const [error, setError] = useState(null)
  const [offset, setOffset] = useState(0)

  const refresh = useCallback(async () => {
    if (!shopId) {
      setData(null)
      setLoading(false)
      return
    }
    setLoading(true)
    setError(null)
    try {
      const { data: res, error: err } = await supabase.rpc('rpc_list_shop_public_products', {
        p_shop_id: shopId,
        p_limit: limit,
        p_offset: offset,
        p_search: search,
        p_category_id: categoryId,
      })
      if (err) throw err
      setData(res)
    } catch (err) {
      setError(err)
      setData({ items: [], total: 0 })
    } finally {
      setLoading(false)
    }
  }, [shopId, limit, offset, search, categoryId])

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