import { useEffect, useState } from 'react'

const STORE_SEGMENT = 'store'

// Liste des domaines "racine" reconnus (utilisée seulement en fallback)
const KNOWN_ROOT_DOMAINS = [
  'afrignity-market.online',
  'afrignity-market.com',
  'afrignity-market.shop',
]

/**
 * Détecte le slug du tenant depuis l'hostname.
 *
 * Formats supportés :
 *   - {slug}.store.{nimporte-quel-domaine}   → tenant = slug
 *   - {slug}.lvh.me:5173                     → tenant = slug (dev)
 *   - localhost / domaine racine             → tenant = null
 *
 * La détection se base sur le SEGMENT ".store." dans l'hostname,
 * pas sur une variable d'environnement — plus robuste.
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
  const parts = host.split('.')

  // ── Cas 1 : développement — *.lvh.me ou *.localtest.me
  if (host.endsWith('.lvh.me') || host.endsWith('.localtest.me')) {
    if (parts.length >= 3) return cleanSlug(parts[0])
    return null
  }

  // ── Cas 2 : production — présence du segment ".store."
  //     Le slug est TOUT ce qui précède ".store."
  const storeIdx = host.indexOf(`.${STORE_SEGMENT}.`)
  if (storeIdx > 0) {
    const slug = host.slice(0, storeIdx)
    return cleanSlug(slug)
  }

  // ── Cas 3 : fallback — {slug}.{domaine connu}
  //     (par ex. si un jour on autorise {slug}.afrignity-market.online sans ".store.")
  const rootMatch = KNOWN_ROOT_DOMAINS.find((root) => host.endsWith(`.${root}`))
  if (rootMatch) {
    const prefix = host.slice(0, -(rootMatch.length + 1)) // enlève ".{root}"
    // Si le préfixe ne contient plus de point, c'est un slug simple
    if (prefix && !prefix.includes('.')) return cleanSlug(prefix)
  }

  return null
}

function cleanSlug(slug) {
  if (!slug) return null
  const cleaned = slug.trim().toLowerCase()
  if (!cleaned) return null

  // Refuser les sous-domaines réservés
  const RESERVED = ['www', 'admin', 'api', 'app', 'dashboard', 'store']
  if (RESERVED.includes(cleaned)) return null

  // Un slug valide = lettres minuscules, chiffres et tirets uniquement
  if (!/^[a-z0-9-]+$/.test(cleaned)) return null

  return cleaned
}