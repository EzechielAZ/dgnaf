import useTenant from '../hooks/useTenant'
import ShopStorefront from '../pages/ShopStorefront'
import { StoreApp } from '../../store'

/**
 * Routeur conditionnel multi-tenant.
 *  - mode 'main'  → site principal (children)
 *  - mode 'store' → hub marketplace
 *  - mode 'shop'  → vitrine boutique
 */
export default function TenantRouter({ children }) {
  const tenant = useTenant()

  if (tenant.mode === 'shop' && tenant.slug) {
    return <ShopStorefront slug={tenant.slug} />
  }

  if (tenant.mode === 'store') {
    return <StoreApp />
  }

  return children
}