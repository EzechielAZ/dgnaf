import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../../../shared/lib/supabase'

export default function useShopBySlug(slug) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(!!slug)
  const [error, setError] = useState(null)

  const refresh = useCallback(async () => {
    if (!slug) {
      setData(null)
      setLoading(false)
      return
    }
    setLoading(true)
    setError(null)
    try {
      const { data: res, error: err } = await supabase.rpc('rpc_get_shop_by_slug', {
        p_slug: slug,
      })
      if (err) throw err
      setData(res)
    } catch (err) {
      setError(err)
      setData({ found: false })
    } finally {
      setLoading(false)
    }
  }, [slug])

  useEffect(() => {
    refresh()
  }, [refresh])

  return {
    shop: data?.shop || null,
    primaryCategory: data?.primary_category || null,
    secondaryCategories: data?.secondary_categories || [],
    productsCount: data?.products_count || 0,
    found: data?.found === true,
    loading,
    error,
    refresh,
  }
}