import { useState } from 'react'
import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Menu, X, LogOut } from 'lucide-react'
import { useAuthContext } from '../../../shared/contexts/AuthContext'
import styles from './AdminLayout.module.css'

function Icon({ children, size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
         strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  )
}

const NAV = [
  {
    to: '/admin', label: 'Accueil', end: true,
    icon: (
      <>
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
        <rect x="14" y="14" width="7" height="7" rx="1.5" />
      </>
    ),
  },
  {
    to: '/admin/videos', label: 'Vidéos',
    icon: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="3" />
        <path d="M10 9.5v5l4.5-2.5z" />
      </>
    ),
  },
  {
    to: '/admin/users', label: 'Utilisateurs',
    icon: (
      <>
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </>
    ),
  },
  {
    to: '/admin/sequence', label: 'Parcours',
    icon: (
      <>
        <path d="M4 6h16M4 12h10M4 18h7" />
        <circle cx="19" cy="12" r="2" />
        <circle cx="17" cy="18" r="2" />
      </>
    ),
  },
  {
    to: '/admin/products', label: 'Produits',
    icon: (
      <>
        <path d="M21 8l-9-5-9 5 9 5 9-5z" />
        <path d="M3 8v8l9 5 9-5V8" />
        <path d="M12 13v8" />
      </>
    ),
  },
  {
    to: '/admin/ambassadors', label: 'Ambassadeurs',
    icon: (
      <>
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </>
    ),
  },
  // ⭐ NOUVELLES ROUTES PUBLICITÉS
  {
    to: '/admin/ads/advertisers', label: 'Annonceurs',
    icon: (
      <>
        <rect x="4" y="2" width="16" height="20" rx="2" />
        <path d="M9 22v-4h6v4" />
        <path d="M8 6h.01M16 6h.01M12 6h.01M12 10h.01M12 14h.01M16 10h.01M16 14h.01M8 10h.01M8 14h.01" />
      </>
    ),
  },
  {
    to: '/admin/ads/creatives', label: 'Créations',
    icon: (
      <>
        <rect x="2" y="2" width="20" height="20" rx="2.18" ry="2.18" />
        <line x1="7" y1="2" x2="7" y2="22" />
        <line x1="17" y1="2" x2="17" y2="22" />
        <line x1="2" y1="12" x2="22" y2="12" />
        <line x1="2" y1="7" x2="7" y2="7" />
        <line x1="2" y1="17" x2="7" y2="17" />
        <line x1="17" y1="17" x2="22" y2="17" />
        <line x1="17" y1="7" x2="22" y2="7" />
      </>
    ),
  },
  {
    to: '/admin/ads/campaigns', label: 'Campagnes',
    icon: (
      <>
        <path d="M3 11l18-5v12L3 13v-2z" />
        <path d="M11.6 16.8a3 3 0 1 1-5.8-1.6" />
      </>
    ),
  },
  {
    to: '/admin/settings', label: 'Réglages',
    icon: (
      <>
        <path d="M4 7h10M18 7h2M4 17h2M10 17h10" />
        <circle cx="16" cy="7" r="2" />
        <circle cx="8" cy="17" r="2" />
      </>
    ),
  },
]

const TABBAR_PATHS = ['/admin', '/admin/videos', '/admin/products', '/admin/settings']

export default function AdminLayout() {
  const { user } = useAuthContext()
  const navigate = useNavigate()
  const location = useLocation()
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  const logout = () => {
    setIsMenuOpen(false)
    navigate('/logout')
  }

  const showTabbar = TABBAR_PATHS.includes(location.pathname)
  const tabbarNav = NAV.filter(item => TABBAR_PATHS.includes(item.to))

  // Ferme le menu lors d'un changement de page
  const handleNavClick = () => setIsMenuOpen(false)

  return (
    <div className={styles.root}>
      <header className={styles.topbar}>
        <div className={styles.brand}>
          <span className={styles.brandMark}>A</span>
          <span className={styles.brandName}>Afrignity</span>
        </div>
        
        {/* Bouton Hamburger Mobile */}
        <button 
          className={styles.burgerBtn} 
          onClick={() => setIsMenuOpen(true)}
          aria-label="Ouvrir le menu"
        >
          <Menu size={22} strokeWidth={2.2} />
        </button>
      </header>

      <aside className={styles.sidebar}>
        <div className={styles.brand}>
          <span className={styles.brandMark}>A</span>
          <div>
            <div className={styles.brandName}>Afrignity</div>
            <div className={styles.brandSub}>Administration</div>
          </div>
        </div>

        <nav className={styles.nav}>
          {NAV.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `${styles.navItem} ${isActive ? styles.navActive : ''}`}
            >
              <Icon>{item.icon}</Icon>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className={styles.footer}>
          <div className={styles.userEmail} title={user?.email}>{user?.email}</div>
          <button className={styles.logout} onClick={logout}>Se déconnecter</button>
        </div>
      </aside>

      <main className={`${styles.main} ${!showTabbar ? styles.mainNoTabbar : ''}`}>
        <Outlet />
      </main>

      {showTabbar && (
        <nav className={styles.tabbar}>
          {tabbarNav.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `${styles.tab} ${isActive ? styles.tabActive : ''}`}
            >
              <Icon size={22}>{item.icon}</Icon>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
      )}

      {/* ── Drawer Mobile (Menu Hamburger) ── */}
      <AnimatePresence>
        {isMenuOpen && (
          <>
            {/* Overlay avec flou */}
            <motion.div
              className={styles.mobileOverlay}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMenuOpen(false)}
            />

            {/* Panneau qui glisse depuis la droite */}
            <motion.div
              className={styles.mobileDrawer}
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 400, damping: 35 }}
            >
              <div className={styles.drawerHeader}>
                <span className={styles.drawerTitle}>Menu</span>
                <button 
                  className={styles.closeBtn} 
                  onClick={() => setIsMenuOpen(false)}
                  aria-label="Fermer le menu"
                >
                  <X size={20} strokeWidth={2.2} />
                </button>
              </div>

              <div className={styles.drawerUser}>
                <div className={styles.drawerAvatar}>
                  {user?.email?.charAt(0).toUpperCase() || 'A'}
                </div>
                <div className={styles.drawerUserInfo}>
                  <span className={styles.drawerUserEmail}>{user?.email}</span>
                  <span className={styles.drawerUserRole}>Administrateur</span>
                </div>
              </div>

              <div className={styles.drawerNav}>
                {NAV.map(item => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={handleNavClick}
                    className={({ isActive }) => 
                      `${styles.drawerLink} ${isActive ? styles.drawerLinkActive : ''}`
                    }
                  >
                    <Icon size={18}>{item.icon}</Icon>
                    {item.label}
                  </NavLink>
                ))}
              </div>

              <div className={styles.drawerFooter}>
                <button className={styles.drawerLogout} onClick={logout}>
                  <LogOut size={18} strokeWidth={2} />
                  Se déconnecter
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}