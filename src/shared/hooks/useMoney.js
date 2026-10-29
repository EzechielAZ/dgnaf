import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { DEFAULT_MODE, DEFAULT_RATES, formatAmount, formatPoints, formatUsd, formatXof } from '../lib/money'

const KEYS = [
  'display.currency_mode',
  'conversion_rate_points_to_usd',
  'crypto.rate_points_to_coin',
  'usd_to_xof_rate',
  'xof_to_usd_rate',
]

let cache = null
let cachePromise = null

async function loadMoneyConfig() {
  if (cache) return cache
  if (cachePromise) return cachePromise

  cachePromise = (async () => {
    const { data } = await supabase
      .from('app_settings')
      .select('key, value')
      .in('key', KEYS)

    const map = Object.fromEntries((data || []).map(r => [r.key, r.value]))
    cache = {
      mode: map['display.currency_mode'] || DEFAULT_MODE,
      rates: {
        pointsPerUsd: Number(map['conversion_rate_points_to_usd']) || 1,
        pointsToCoin: Number(map['crypto.rate_points_to_coin']) || 1,
        usdToXof:     Number(map['usd_to_xof_rate']) || 588.6686,
        xofToUsd:     Number(map['xof_to_usd_rate']) || 0.00169875,
      },
    }
    cachePromise = null
    return cache
  })()

  return cachePromise
}

export function useMoney() {
  const [state, setState] = useState(() => cache || { mode: DEFAULT_MODE, rates: DEFAULT_RATES })
  const [loading, setLoading] = useState(!cache)

  useEffect(() => {
    if (cache) return
    let cancelled = false
    loadMoneyConfig().then(v => {
      if (cancelled) return
      setState(v)
      setLoading(false)
    })
    return () => { cancelled = true }
  }, [])

  const { mode, rates } = state

  const fPoints = useCallback((p) => formatPoints(p, mode, rates), [mode, rates])
  const fUsd    = useCallback((u) => formatUsd(u, mode, rates), [mode, rates])
  const fXof    = useCallback((x) => formatXof(x, mode, rates), [mode, rates])
  const fAs     = useCallback(
    (value, kind, overrideMode) => formatAmount({ amount: value, kind, mode: overrideMode || mode, rates }),
    [mode, rates]
  )

  return {
    mode,
    rates,
    loading,
    formatPoints: fPoints,
    formatUsd:    fUsd,
    formatXof:    fXof,
    formatAs:     fAs,
    invalidate:   () => { cache = null },
  }
}

// ── Ré-export utilitaire ─────────────────────────────────────
// Permet : import { useMoney, formatAmount } from '.../useMoney'
// (utilisé par ex. dans GainsPage pour forcer le mode 'pts' sur PointRow)
export { formatAmount, formatPoints, formatUsd, formatXof } from '../lib/money'