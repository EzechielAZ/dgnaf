import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuthContext } from '../../../shared/contexts/AuthContext'
import styles from './AdminLayout.module.css'

const NAV = [
  { to: '/admin', label: "Vue d'ensemble", end: true },
  { to: '/admin/videos', label: 'Videos' },
  { to: '/admin/products', label: 'Produits' },
  { to: '/admin/settings', label: 'Parametres' },
]

export default function AdminLayout() {
  const { user } = useAuthContext()
  const navigate = useNavigate()

  return (
    <div className={styles.root}>
      <aside className={styles.sidebar}>
        <div className={styles.brand}>
          <span className={styles.brandMark}>A</span>
          <div>
            <div className={styles.brandName}>Admin</div>
            <div className={styles.brandSub}>Afrignity</div>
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
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className={styles.footer}>
          <div className={styles.userEmail} title={user?.email}>{user?.email}</div>
          <button className={styles.logout} onClick={() => navigate('/logout')}>Se deconnecter</button>
        </div>
      </aside>

      <main className={styles.main}>
        <Outlet />
      </main>
    </div>
  )
}
