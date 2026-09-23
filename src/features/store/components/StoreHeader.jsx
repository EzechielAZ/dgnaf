import { useState } from 'react'
import { Link } from 'react-router-dom'
import { buildMainUrl } from '../lib/urls'
import theme from '../styles/theme.module.css'
import styles from '../styles/StoreHeader.module.css'

const NAV_LINKS = [
  { to: '/boutiques', label: 'Boutiques' },
  { to: '/produits', label: 'Produits' },
]

export default function StoreHeader() {
  const [isOpen, setIsOpen] = useState(false)

  const closeMenu = () => setIsOpen(false)

  return (
    <header className={`${theme.storeTheme} ${styles.header}`}>
      <div className={styles.bar}>
        <Link to="/" className={styles.logo} onClick={closeMenu}>
          AFRIGNITY <span className={styles.logoAccent}>Market</span>
        </Link>

        <button
          type="button"
          className={styles.menuToggle}
          aria-expanded={isOpen}
          aria-controls="store-nav"
          aria-label={isOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
          onClick={() => setIsOpen((open) => !open)}
        >
          <span
            className={`${styles.menuIcon} ${isOpen ? styles.menuIconOpen : ''}`}
            aria-hidden="true"
          />
        </button>

        <nav
          id="store-nav"
          className={`${styles.nav} ${isOpen ? styles.navOpen : ''}`}
        >
          {NAV_LINKS.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={styles.navLink}
              onClick={closeMenu}
            >
              {link.label}
            </Link>
          ))}
          <Link to="/vendeur" className={styles.navCta} onClick={closeMenu}>
            Espace vendeur
          </Link>
          <a href={buildMainUrl('/')} className={styles.navSecondary}>
            ← Site principal
          </a>
        </nav>
      </div>
    </header>
  )
}