import { useState, useEffect } from 'react'
import { useAuthContext } from '../../../shared/contexts/AuthContext'
import { supabase } from '../../../shared/lib/supabase'

export function useAdminGuard() {
  const { user, loading: authLoading } = useAuthContext()
  const [isAdmin, setIsAdmin] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (authLoading) return
    if (!user) { setIsAdmin(false); setLoading(false); return }
    supabase.from('users').select('role').eq('id', user.id).single()
      .then(({ data }) => { setIsAdmin(data?.role === 'admin'); setLoading(false) })
  }, [user, authLoading])

  return { isAdmin, loading }
}
