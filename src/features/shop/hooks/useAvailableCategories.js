import { useCallback, useEffect, useState } from 'react'
import { listAvailableCategories } from '../services/shopService'

export default function useAvailableCategories() {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const refresh = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const cats = await listAvailableCategories()
      setCategories(cats)
    } catch (err) {
      setError(err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  return { categories, loading, error, refresh }
}