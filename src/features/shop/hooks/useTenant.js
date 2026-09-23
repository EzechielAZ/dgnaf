import { useEffect, useState } from 'react'

const BASE_DOMAIN = import.meta.env.VITE_BASE_DOMAIN || 'afrignity-market.online'
const STORE_PREFIX = 'store'

/**
 * Détecte le slug du tenant depuis l'hostname.
 *
 * Formats supportés :
 *   - {slug}.store.afrignity-market.online   → tenant = slug
 *   - {slug}.lvh.me:5173                      → tenant = slug (dev)
 *   - localhost / afrignity-market.online     → tenant = null
 */
export default function useTenant() {
  const [tenantSlug, setTenantSlug] = useState(() => extractSlug())

  useEffect(() => {
    function handlePopState() {
      setTenantSlug(extractSlug())
    }
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  return tenantSlug
}

function extractSlug() {
  if (typeof window === 'undefined') return null

  const host = window.location.hostname.toLowerCase()

  // Dev : *.lvh.me ou *.localhost
  if (host.endsWith('.lvh.me') || host.endsWith('.localtest.me')) {
    const parts = host.split('.')
    if (parts.length >= 3) return cleanSlug(parts[0])
    return null
  }

  // Production : *.store.{baseDomain}
  const storeSuffix = `.${STORE_PREFIX}.${BASE_DOMAIN}`.toLowerCase()
  if (host.endsWith(storeSuffix)) {
    const slug = host.slice(0, -storeSuffix.length)
    return cleanSlug(slug)
  }

  // Production alternatif : *.store.* (multi-TLD : .com, .online...)
  const storeIdx = host.indexOf(`.${STORE_PREFIX}.`)
  if (storeIdx > 0) {
    const slug = host.slice(0, storeIdx)
    return cleanSlug(slug)
  }

  return null
}

function cleanSlug(slug) {
  if (!slug) return null
  const cleaned = slug.trim().toLowerCase()
  if (!cleaned || cleaned === 'www' || cleaned === 'admin' || cleaned === 'api') {
    return null
  }
  // Un slug de boutique doit contenir au moins 1 caractère alphanum
  if (!/^[a-z0-9-]+$/.test(cleaned)) return null
  return cleaned
}