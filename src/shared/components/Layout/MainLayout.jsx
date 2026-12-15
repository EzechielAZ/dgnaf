import { Outlet, useLocation } from 'react-router-dom'
import Header from './Header'
import Footer from './Footer'
import BottomNav from './BottomNav'
import WhatsAppChannelPrompt from '../../../features/auth/components/WhatsAppChannelPrompt'

// Pages à hero sombre plein bleed → header en overlay, pas d'offset
const DARK_HERO_ROUTES = ['/dashboard']

// Pages sans header global (page autonome avec son propre titre)
const NO_HEADER_PREFIXES = ['/videos', '/missions']

export default function MainLayout() {
  const location = useLocation()

  const isHome = DARK_HERO_ROUTES.includes(location.pathname)
  const noHeader = NO_HEADER_PREFIXES.some(
    p => location.pathname === p || location.pathname.startsWith(p + '/')
  )

  // Offset uniquement si le header est présent ET non-flottant (hors dashboard)
  const needsOffset = !isHome && !noHeader

  return (
    <>
      <style>{`
        /* Réserve la hauteur du header fixed sur les pages concernées.
           Portée par le <main> → le padding prend le fond du main, pas du body. */
        .app-main { padding-top: 0; }
        .app-main--offset { padding-top: 54px; }
        @media (max-width: 640px) {
          .app-main--offset { padding-top: 50px; }
        }
      `}</style>

      <div className="flex flex-col min-h-screen">
        {!noHeader && <Header />}
        <main className={`flex-grow main-content app-main ${needsOffset ? 'app-main--offset' : ''}`}>
          <Outlet />
        </main>
        <BottomNav />
        <Footer />
        <WhatsAppChannelPrompt />
      </div>
    </>
  )
}