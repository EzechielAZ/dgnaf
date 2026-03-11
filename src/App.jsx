import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Suspense, lazy } from 'react'
import { HashLoader } from 'react-spinners'
import { AuthProvider } from './shared/contexts/AuthContext'

// Layout principal (pas lazy — chargé immédiatement)
import MainLayout from './shared/components/Layout/MainLayout'
import ProtectedRoute from './shared/components/ProtectedRoute'

// Lazy imports — conserve tes barrel exports
const Login            = lazy(() => import('./features/auth').then(m => ({ default: m.Login })))
const Register         = lazy(() => import('./features/auth').then(m => ({ default: m.Register })))
const Logout           = lazy(() => import('./features/auth').then(m => ({ default: m.Logout })))
const Dashboard        = lazy(() => import('./features/dashboard').then(m => ({ default: m.Dashboard })))
const VideosPage       = lazy(() => import('./features/videos').then(m => ({ default: m.VideosPage })))
const VideoWatchPage   = lazy(() => import('./features/videos').then(m => ({ default: m.VideoWatchPage })))
const ReferralPage     = lazy(() => import('./features/referral').then(m => ({ default: m.ReferralPage })))
const ShopPage         = lazy(() => import('./features/ecommerce').then(m => ({ default: m.ShopPage })))
const ProductPage      = lazy(() => import('./features/ecommerce').then(m => ({ default: m.ProductPage })))
const CommissionsPage  = lazy(() => import('./features/ecommerce').then(m => ({ default: m.CommissionsPage })))
const Accueil          = lazy(() => import('./pages/Accueil'))
const ReferralRedirect = lazy(() => import('./pages/ReferralRedirect'))

const LoadingSpinner = () => (
  <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'#080610' }}>
    <HashLoader color="#6C3FC8" size={45} />
  </div>
)

function App() {
  return (
    <BrowserRouter>
      <AuthProvider> {/* ✅ Dans BrowserRouter, donc useNavigate fonctionne */}
        <Suspense fallback={<LoadingSpinner />}>
          <Routes>
            {/* Routes avec layout principal */}
            <Route element={<MainLayout />}>
              {/* Routes publiques */}
              <Route path="/" element={<Accueil />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/logout" element={<Logout />} />

              {/* Route de redirection pour les liens de parrainage */}
              <Route path="/ref/:module/:code" element={<ReferralRedirect />} />

              {/* Routes protégées (utilisateur connecté) */}
              <Route element={<ProtectedRoute />}>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/videos" element={<VideosPage />} />
                <Route path="/videos/:id" element={<VideoWatchPage />} />
                <Route path="/parrainage" element={<ReferralPage />} />
                <Route path="/boutique" element={<ShopPage />} />
                <Route path="/produit/:id" element={<ProductPage />} />
                <Route path="/commissions" element={<CommissionsPage />} />
              </Route>

              {/* Routes admin (à venir) */}
              <Route element={<ProtectedRoute requiredRole="admin" />}>
              </Route>
            </Route>
          </Routes>
        </Suspense>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App