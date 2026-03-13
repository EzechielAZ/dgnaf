import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './shared/contexts/AuthContext'

// Layout principal
import MainLayout from './shared/components/Layout/MainLayout'
import ProtectedRoute from './shared/components/ProtectedRoute'
import ScrollToTop from './shared/components/ScrollToTop'

// Imports directs
import { Login, Register, Logout } from './features/auth'
import { Dashboard } from './features/dashboard'
import { VideosPage, VideoWatchPage } from './features/videos'
import { ReferralPage } from './features/referral'
import { ShopPage, ProductPage, CommissionsPage } from './features/ecommerce'
import CartPageMobile from './features/ecommerce/pages/CartPage'
import { SupportPage, NewTicketPage, TicketPage } from './features/support'
import { MarketingHub} from './features/marketing'
import Accueil from './pages/Accueil'
import ReferralRedirect from './pages/ReferralRedirect'

function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <AuthProvider>
        <Routes>
          <Route element={<MainLayout />}>
            <Route path="/" element={<Accueil />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/logout" element={<Logout />} />
            <Route path="/ref/:module/:code" element={<ReferralRedirect />} />

            <Route element={<ProtectedRoute />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/videos" element={<VideosPage />} />
              <Route path="/videos/:id" element={<VideoWatchPage />} />
              <Route path="/parrainage" element={<ReferralPage />} />
              <Route path="/marketing" element={<MarketingHub />} />
              <Route path="/boutique" element={<ShopPage />} />
              <Route path="/panier" element={<CartPageMobile />} />
              <Route path="/produit/:id" element={<ProductPage />} />
              <Route path="/commissions" element={<CommissionsPage />} />
              <Route path="/support" element={<SupportPage />} />
              <Route path="/support/nouveau" element={<NewTicketPage />} />
              <Route path="/support/ticket/:id" element={<TicketPage />} />
            </Route>

            <Route element={<ProtectedRoute requiredRole="admin" />}>
              {/* Futures routes admin ici */}
            </Route>
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App