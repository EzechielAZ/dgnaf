import { Route, Routes } from 'react-router-dom'
import StoreLayout from '../components/StoreLayout'
import StoreHome from './StoreHome'
import StoreShopsList from './StoreShopsList'
import StoreProductsList from './StoreProductsList'
import StoreAbout from './StoreAbout'

// On réutilise les pages vendeur du shop
import {
  ShopLayout,
  ShopOnboarding,
  ShopDashboard,
  ShopSettingsPage,
  ShopProductsPage,
  ShopProductEditPage,
} from '../../shop'

export default function StoreApp() {
  return (
    <Routes>
      {/* Hub marketplace */}
      <Route element={<StoreLayout />}>
        <Route index element={<StoreHome />} />
        <Route path="/boutiques" element={<StoreShopsList />} />
        <Route path="/produits" element={<StoreProductsList />} />
        <Route path="/a-propos" element={<StoreAbout />} />
      </Route>

      {/* Espace vendeur (inchangé, mais accessible sur ce sous-domaine) */}
      <Route path="/vendeur/creer" element={<ShopOnboarding />} />
      <Route path="/vendeur" element={<ShopLayout />}>
        <Route index element={<ShopDashboard />} />
        <Route path="produits" element={<ShopProductsPage />} />
        <Route path="produits/nouveau" element={<ShopProductEditPage />} />
        <Route path="produits/:id" element={<ShopProductEditPage />} />
        <Route path="parametres" element={<ShopSettingsPage />} />
      </Route>
    </Routes>
  )
}