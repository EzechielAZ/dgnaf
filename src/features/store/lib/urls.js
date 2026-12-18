const KNOWN_ROOT_DOMAINS = [
  'afrignity.online',
  'afrignity-market.online',
  'afrignity-market.com',
  'afrignity-market.shop',
]

// En dev, on peut utiliser lvh.me pour tester les sous-domaines
const IS_DEV = import.meta.env.DEV
const DEV_HOST = 'lvh.me'
const DEV_PORT = typeof window !== 'undefined' ? window.location.port : '5173'

function detectRootDomain() {
  if (typeof window === 'undefined') return KNOWN_ROOT_DOMAINS[0]
  const host = window.location.hostname.toLowerCase()

  // Dev
  if (host.endsWith(`.${DEV_HOST}`) || host === DEV_HOST) return DEV_HOST

  for (const root of KNOWN_ROOT_DOMAINS) {
    if (host === root || host.endsWith(`.${root}`)) return root
  }
  return KNOWN_ROOT_DOMAINS[0]
}

function buildSubdomainUrl(sub, path = '/', { absolute = true } = {}) {
  const root = detectRootDomain()
  const cleanPath = path.startsWith('/') ? path : `/${path}`

  if (IS_DEV && root === DEV_HOST) {
    const hostPart = sub ? `${sub}.${DEV_HOST}` : DEV_HOST
    const url = `${window.location.protocol}//${hostPart}:${DEV_PORT}${cleanPath}`
    return absolute ? url : `${hostPart}:${DEV_PORT}${cleanPath}`
  }

  const hostPart = sub ? `${sub}.${root}` : root
  const url = `https://${hostPart}${cleanPath}`
  return url
}

export function buildMainUrl(path = '/') {
  return buildSubdomainUrl(null, path)
}

export function buildStoreUrl(path = '/') {
  return buildSubdomainUrl('store', path)
}

export function buildShopUrl(slug, path = '/') {
  return buildSubdomainUrl(slug, path)
}

/** Détecte si on est actuellement sur un domaine donné */
export function isOnStore() {
  const root = detectRootDomain()
  if (typeof window === 'undefined') return false
  const host = window.location.hostname.toLowerCase()
  if (IS_DEV && root === DEV_HOST) return host === `store.${DEV_HOST}`
  return host === `store.${root}`
}

export function isOnMain() {
  const root = detectRootDomain()
  if (typeof window === 'undefined') return false
  const host = window.location.hostname.toLowerCase()
  if (IS_DEV && root === DEV_HOST) return host === DEV_HOST || host === `www.${DEV_HOST}`
  return host === root || host === `www.${root}`
}

export function isOnShop() {
  return !isOnMain() && !isOnStore()
}

/** Navigue vers une URL cross-domaine avec fallback sur location.href */
export function navigateExternal(url) {
  window.location.href = url
}