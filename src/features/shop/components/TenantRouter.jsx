import useTenant from '../hooks/useTenant'
import ShopStorefront from '../pages/ShopStorefront'

/**
 * Routeur conditionnel multi-tenant.
 * - Si l'hostname correspond à un sous-domaine boutique → affiche la vitrine
 * - Sinon → laisse passer le contenu normal (children)
 */
export default function TenantRouter({ children }) {
  const tenantSlug = useTenant()

  if (tenantSlug) {
    return <ShopStorefront slug={tenantSlug} />
  }

  return children
}