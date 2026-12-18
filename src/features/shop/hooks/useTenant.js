import { useEffect, useState } from 'react'

const KNOWN_ROOT_DOMAINS = [
  'afrignity.online',
  'afrignity-market.online',
  'afrignity-market.com',
  'afrignity-market.shop',
]

const RESERVED_SUBDOMAINS = ['www', 'admin', 'api', 'app', 'dashboard']

/**
 * Retourne { mode, slug }
 *   - mode = 'main'  → site principal
 *   - mode = 'store' → hub marketplace (store.afrignity.online)
 *   - mode = 'shop'  → vitrine boutique ({slug}.store.afrignity.online)
 *   - slug = slug de la boutique si mode === 'shop', sinon null
 */
export default function useTenant() {
  const [tenant, setTenant] = useState(() => extractTenant())

  useEffect(() => {
    function handlePopState() {
      setTenant(extractTenant())
    }
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  return tenant
}

function extractTenant() {
  if (typeof window === 'undefined') return { mode: 'main', slug: null }

  const host = window.location.hostname.toLowerCase()

  // ── Dev : *.lvh.me ou *.localtest.me
  if (host.endsWith('.lvh.me') || host.endsWith('.localtest.me')) {
    const parts = host.split('.')
    if (parts.length >= 3) {
      const sub = parts[0]
      if (sub === 'store') return { mode: 'store', slug: null }
      return { mode: 'shop', slug: cleanSlug(sub) }
    }
    return { mode: 'main', slug: null }
  }

  // ── Prod : {slug}.store.{domaine} ou store.{domaine}
  const storeIdx = host.indexOf('.store.')
  if (storeIdx > 0) {
    const prefix = host.slice(0, storeIdx)
    // store.afrignity.online → prefix = "store"? Non : on est dans ".store." donc prefix ≠ store
    return { mode: 'shop', slug: cleanSlug(prefix) }
  }

  // ── Prod : store.{domaine}
  for (const root of KNOWN_ROOT_DOMAINS) {
    if (host === `store.${root}`) {
      return { mode: 'store', slug: null }
    }
  }

  // ── Prod : {slug}.{domaine} (sans .store.)
  for (const root of KNOWN_ROOT_DOMAINS) {
    if (host.endsWith(`.${root}`)) {
      const prefix = host.slice(0, -(root.length + 1))
      if (!prefix.includes('.') && !RESERVED_SUBDOMAINS.includes(prefix)) {
        return { mode: 'shop', slug: cleanSlug(prefix) }
      }
    }
  }

  return { mode: 'main', slug: null }
}

function cleanSlug(slug) {
  if (!slug) return null
  const cleaned = slug.trim().toLowerCase()
  if (!cleaned) return null
  if (RESERVED_SUBDOMAINS.includes(cleaned)) return null
  if (!/^[a-z0-9-]+$/.test(cleaned)) return null
  return cleaned
}