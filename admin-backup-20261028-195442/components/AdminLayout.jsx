import { NavLink, Outlet, useNavigate } from 'react-router-dom'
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
    to: '/admin/videos', label: 'VidÃ©os',
    icon: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="3" />
        <path d="M10 9.5v5l4.5-2.5z" />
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
    to: '/admin/settings', label: 'RÃ©glages',
    icon: (
      <>
        <path d="M4 7h10M18 7h2M4 17h2M10 17h10" />
        <circle cx="16" cy="7" r="2" />
        <circle cx="8" cy="17" r="2" />
      </>
    ),
  },
]

export default function AdminLayout() {
  const { user } = useAuthContext()
  const navigate = useNavigate()
  const logout = () => navigate('/logout')

  return (
    <div className={styles.root}>
      {/* Mobile : barre du haut */}
      <header className={styles.topbar}>
        <div className={styles.brand}>
          <span className={styles.brandMark}>A</span>
          <span className={styles.brandName}>Afrignity</span>
        </div>
        <button className={styles.iconBtn} onClick={logout} aria-label="Se dÃ©connecter">
          <Icon>
            <path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3" />
            <path d="M10 17l5-5-5-5M15 12H4" />
          </Icon>
        </button>
      </header>

      {/* Desktop : sidebar */}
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
          <button className={styles.logout} onClick={logout}>Se dÃ©connecter</button>
        </div>
      </aside>

      <main className={styles.main}>
        <Outlet />
      </main>

      {/* Mobile : navigation en bas */}
      <nav className={styles.tabbar}>
        {NAV.map(item => (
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
    </div>
  )
}
