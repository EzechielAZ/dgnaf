import { useEffect } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Toaster } from 'sonner'
import { AuthProvider } from './shared/contexts/AuthContext'

// Layouts
import MainLayout from './shared/components/Layout/MainLayout'
import EmptyLayout from './shared/components/Layout/EmptyLayout'
import ProtectedRoute from './shared/components/ProtectedRoute'
import ScrollToTop from './shared/components/ScrollToTop'
import CommunityPopup from './shared/components/CommunityPopup/CommunityPopup'

// Imports directs
import { Login, Register, Logout } from './features/auth'
import { Dashboard } from './features/dashboard'
import { VideosPage, VideoWatchPage } from './features/videos'
import { ReferralPage } from './features/referral'
import { ShopPage, ProductPage } from './features/ecommerce'
import GainsPage from './features/ecommerce/pages/GainsPage'
import SearchPage from './features/ecommerce/search/pages/SearchPage'
import CartPageMobile from './features/ecommerce/pages/CartPage'
import CheckoutPage from './features/ecommerce/components/Checkout/CheckoutPage'
import { SupportPage, NewTicketPage, TicketPage } from './features/support'
import { MarketingHub } from './features/marketing'
import Accueil from './pages/Accueil'
import ReferralRedirect from './pages/ReferralRedirect'
import OrdersListScreen from './features/order/screens/OrdersListScreen'
import OrderDetailScreen from './features/order/screens/OrderDetailScreen'
import DownloadPage from './features/ecommerce/pages/DownloadPage'

// Video Rewards
import VideoRewardsPage from './features/video-rewards/pages/VideoRewardsPage'
import VideoPlayerPage from './features/video-rewards/pages/VideoPlayerPage'

import MissionsScreen from './features/missions/pages/MissionsScreen'

// Pages pour vérification d'âge & Auth
import CompleteProfile from './features/auth/pages/CompleteProfile'
import AgeRestricted from './pages/AgeRestricted'
import Cgu from './pages/Cgu'
import Policies from './pages/Policies'
import ForgotPassword from './features/auth/pages/ForgotPassword'
import ResetPassword from './features/auth/pages/ResetPassword'
import ConfirmEmail from './features/auth/pages/ConfirmEmail' // ⭐ AJOUT IMPORT

// ⭐ Nouvelle page : ressources marketing par produit
import ProductMarketingPage from './features/ecommerce/pages/ProductMarketingPage'

// ⭐ Espace vendeur (shop)
import {
  ShopLayout,
  ShopDashboard,
  ShopSettingsPage,
  ShopProductsPage,
  ShopProductEditPage,
  TenantRouter,
} from './features/shop'
import { buildStoreUrl } from './features/store'

// ⭐ Admin
import AdminGuard from './features/admin/components/AdminGuard'
import AdminLayout from './features/admin/components/AdminLayout'
import AdminDashboard from './features/admin/pages/AdminDashboard'
import AdminVideos from './features/admin/pages/AdminVideos'
import AdminProducts from './features/admin/pages/AdminProducts'
import AdminSettings from './features/admin/pages/AdminSettings'
import AdminSequence from './features/admin/pages/AdminSequence'
import AdminAmbassadors from './features/admin/pages/AdminAmbassadors'
import AdminUsers from './features/admin/pages/AdminUsers'

// ⭐ Admin - Publicités (ADS) ⭐ NOUVEAUX IMPORTS
import AdminAdvertisers from './features/admin/pages/AdminAdvertisers'
import AdminCreatives from './features/admin/pages/AdminCreatives'
import AdminCampaigns from './features/admin/pages/AdminCampaigns'
import AdminCampaignEdit from './features/admin/pages/AdminCampaignEdit'

// Création de boutique : servie uniquement sur store.afrignity.online
function RedirectToStore() {
  useEffect(() => {
    window.location.replace(buildStoreUrl('/vendeur/creer'))
  }, [])
  return null
}

function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Toaster
        position="top-right"
        richColors
        closeButton
        toastOptions={{
          style: {
            fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Inter, sans-serif',
            borderRadius: '10px',
          },
        }}
      />
      <CommunityPopup />
      <AuthProvider>
        <TenantRouter>
          <Routes>
            {/* Création de boutique → sous-domaine store */}
            <Route path="/vendeur/creer" element={<RedirectToStore />} />

            {/* Routes publiques avec layout principal */}
            <Route element={<MainLayout />}>
              <Route path="/" element={<Accueil />} />
              <Route path="/login" element={<Login />} />
              <Route path="/download/:token" element={<DownloadPage />} />
              <Route path="/register" element={<Register />} />
              <Route path="/cgu" element={<Cgu />} />
              <Route path="/policies" element={<Policies />} />
              <Route path="/logout" element={<Logout />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              
              {/* ⭐ Route de confirmation d'email */}
              <Route path="/auth/confirm" element={<ConfirmEmail />} />
              
              <Route path="/reset-password" element={<ResetPassword />} />
              <Route path="/ref/:module/:code" element={<ReferralRedirect />} />
            </Route>

            {/* Routes protégées avec layout principal */}
            <Route element={<ProtectedRoute />}>
              <Route element={<MainLayout />}>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/videos" element={<VideosPage />} />
                <Route path="/videos/:id" element={<VideoWatchPage />} />
                <Route path="/parrainage" element={<ReferralPage />} />
                <Route path="/boutique" element={<ShopPage />} />
                <Route path="/gains" element={<GainsPage />} />

                {/* ⭐ Missions */}
                <Route
                  path="/missions"
                  element={
                    <MissionsScreen />
                  }
                />

                {/* Video Rewards : liste et lecteur direct */}
                <Route path="/video-rewards" element={<VideoRewardsPage />} />
                <Route path="/video-rewards/play/:videoId" element={<VideoPlayerPage />} />

                {/* Espace vendeur */}
                <Route path="/vendeur" element={<ShopLayout />}>
                  <Route index element={<ShopDashboard />} />
                  <Route path="produits" element={<ShopProductsPage />} />
                  <Route path="produits/nouveau" element={<ShopProductEditPage />} />
                  <Route path="produits/:id" element={<ShopProductEditPage />} />
                  <Route path="parametres" element={<ShopSettingsPage />} />
                </Route>
              </Route>
            </Route>

            {/* Routes protégées sans header/footer (layout vide) */}
            <Route element={<ProtectedRoute />}>
              <Route element={<EmptyLayout />}>
                <Route path="/produit/:id" element={<ProductPage />} />
                <Route path="/search" element={<SearchPage />} />
                <Route path="/panier" element={<CartPageMobile />} />
                <Route path="/checkout/:orderId" element={<CheckoutPage />} />
                <Route path="/commandes" element={<OrdersListScreen />} />
                <Route path="/commandes/:id" element={<OrderDetailScreen />} />
                <Route path="/support" element={<SupportPage />} />
                <Route path="/support/nouveau" element={<NewTicketPage />} />
                <Route path="/support/ticket/:id" element={<TicketPage />} />

                {/* Routes pour la vérification d'âge */}
                <Route path="/complete-profile" element={<CompleteProfile />} />
                <Route path="/age-restricted" element={<AgeRestricted />} />

                {/* ⭐ Ressources marketing par produit */}
                <Route path="/marketing" element={<MarketingHub />} />
                <Route path="/produit/:productId/ressources-marketing" element={<ProductMarketingPage />} />
              </Route>
            </Route>

            {/* ⭐ Routes admin — layout dédié, sans MainLayout */}
            <Route
              path="/admin"
              element={
                <AdminGuard>
                  <AdminLayout />
                </AdminGuard>
              }
            >
              <Route index element={<AdminDashboard />} />
              <Route path="videos" element={<AdminVideos />} />
              <Route path="products" element={<AdminProducts />} />
              <Route path="settings" element={<AdminSettings />} />
              <Route path="sequence" element={<AdminSequence />} />
              <Route path="ambassadors" element={<AdminAmbassadors />} />
              <Route path="users" element={<AdminUsers />} />
              
              {/* ⭐ NOUVELLES ROUTES PUBLICITÉS */}
              <Route path="ads/advertisers" element={<AdminAdvertisers />} />
              <Route path="ads/creatives" element={<AdminCreatives />} />
              <Route path="ads/campaigns" element={<AdminCampaigns />} />
              <Route path="ads/campaigns/new" element={<AdminCampaignEdit />} />
              <Route path="ads/campaigns/:id" element={<AdminCampaignEdit />} />
            </Route>
          </Routes>
        </TenantRouter>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App