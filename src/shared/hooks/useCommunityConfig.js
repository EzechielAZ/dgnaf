import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

const KEYS = ['community.enabled', 'community.name', 'community.join_url', 'community.message']

const DEFAULTS = {
  enabled: true,
  name: 'Communauté Afrignity',
  joinUrl: '',
  message: 'Rejoignez des milliers d’entrepreneurs africains.',
}

let cache = null
let cachePromise = null

async function loadConfig() {
  if (cache) return cache
  if (cachePromise) return cachePromise

  cachePromise = (async () => {
    const { data } = await supabase
      .from('app_settings')
      .select('key, value')
      .in('key', KEYS)

    const map = Object.fromEntries((data || []).map(r => [r.key, r.value]))
    cache = {
      enabled: map['community.enabled'] === 'true',
      name:    map['community.name']    || DEFAULTS.name,
      joinUrl: map['community.join_url']|| DEFAULTS.joinUrl,
      message: map['community.message'] || DEFAULTS.message,
    }
    cachePromise = null
    return cache
  })()

  return cachePromise
}

export function useCommunityConfig() {
  const [config, setConfig] = useState(() => cache || DEFAULTS)
  const [loading, setLoading] = useState(!cache)

  useEffect(() => {
    if (cache) return
    let cancelled = false
    loadConfig().then(v => {
      if (cancelled) return
      setConfig(v)
      setLoading(false)
    })
    return () => { cancelled = true }
  }, [])

  return { ...config, loading }
}