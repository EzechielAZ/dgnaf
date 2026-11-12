import { useState, useEffect, useCallback, useRef } from 'react'
import { supabase } from '../../../shared/lib/supabase'

const SESSION_KEY = 'ad_session_id'

function getSessionId() {
  let id = sessionStorage.getItem(SESSION_KEY)
  if (!id) {
    id = `sess_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`
    sessionStorage.setItem(SESSION_KEY, id)
  }
  return id
}

export function useAdServer(videoId, { enabled = true } = {}) {
  const [state, setState] = useState({ loading: false, ad: null, error: null })
  const [impressionId, setImpressionId] = useState(null)
  const fetchedRef = useRef(false)

  const fetchAd = useCallback(async () => {
    if (!videoId || !enabled) return
    setState(s => ({ ...s, loading: true, error: null }))
    try {
      const { data, error } = await supabase.rpc('rpc_get_next_ad', {
        p_video_id: videoId,
        p_session_id: getSessionId(),
      })
      if (error) throw error
      if (!data?.success) throw new Error(data?.error || 'Erreur inconnue')

      setState({ loading: false, ad: data.ad, error: null })
      if (data.ad?.impression_id) setImpressionId(data.ad.impression_id)
      else setImpressionId(null)
    } catch (e) {
      console.error('[useAdServer]', e)
      setState({ loading: false, ad: null, error: e.message })
    }
  }, [videoId, enabled])

  useEffect(() => {
    if (!fetchedRef.current && enabled && videoId) {
      fetchedRef.current = true
      fetchAd()
    }
  }, [fetchAd, enabled, videoId])

  const finalize = useCallback(async ({ statut, watched_seconds = 0, cta_clicked = false }) => {
    if (!impressionId) return { success: true }
    try {
      const { data, error } = await supabase.rpc('rpc_finalize_ad_impression', {
        p_impression_id: impressionId,
        p_final_statut: statut,
        p_watched_seconds: Math.round(watched_seconds),
        p_cta_clicked: cta_clicked,
      })
      if (error) throw error
      setImpressionId(null)
      return data
    } catch (e) {
      console.error('[useAdServer.finalize]', e)
      return { success: false, error: e.message }
    }
  }, [impressionId])

  return {
    loading: state.loading,
    ad: state.ad,
    error: state.error,
    finalize,
    reload: () => {
      fetchedRef.current = false
      fetchAd()
    },
  }
}