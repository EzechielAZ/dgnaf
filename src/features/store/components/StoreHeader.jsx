import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { buildMainUrl } from '../lib/urls'
import theme from '../styles/theme.module.css'
import styles from '../styles/StoreHeader.module.css'

const NAV_LINKS = [
  { to: '/boutiques', label: 'Boutiques' },
  { to: '/produits', label: 'Produits' },
]

const SCROLL_THRESHOLD = 8

export default function StoreHeader() {
  const [scrolled, setScrolled] = useState(false)
  const [isOpen, setIsOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const searchInputRef = useRef(null)
  const navigate = useNavigate()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > SCROLL_THRESHOLD)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (searchOpen) searchInputRef.current?.focus()
  }, [searchOpen])

  const closeMenu = () => setIsOpen(false)

  const toggleMenu = () => {
    setSearchOpen(false)
    setIsOpen((open) => !open)
  }

  const toggleSearch = () => {
    setIsOpen(false)
    setSearchOpen((open) => !open)
  }

  const handleSearchSubmit = (event) => {
    event.preventDefault()
    const query = new FormData(event.currentTarget).get('q')?.toString().trim()
    setSearchOpen(false)
    navigate(query ? `/produits?q=${encodeURIComponent(query)}` : '/produits')
  }

  return (
    <header
      className={`${theme.storeTheme} ${styles.header} ${scrolled ? styles.headerScrolled : ''}`}
    >
      <div className={styles.bar}>
        <Link to="/" className={styles.logo} onClick={closeMenu}>
          AFRIGNITY <span className={styles.logoAccent}>Market</span>
        </Link>

        <div className={styles.actions}>
          <div className={styles.search}>
            <div
              className={`${styles.searchInputWrap} ${
                searchOpen ? styles.searchInputWrapOpen : ''
              }`}
            >
              <form role="search" onSubmit={handleSearchSubmit}>
                <input
                  ref={searchInputRef}
                  type="search"
                  name="q"
                  className={styles.searchInput}
                  placeholder="Rechercher un produit…"
                  aria-label="Rechercher un produit"
                  tabIndex={searchOpen ? 0 : -1}
                  onKeyDown={(event) => {
                    if (event.key === 'Escape') setSearchOpen(false)
                  }}
                />
              </form>
            </div>

            <button
              type="button"
              className={styles.searchToggle}
              aria-label={searchOpen ? 'Fermer la recherche' : 'Rechercher'}
              aria-expanded={searchOpen}
              onClick={toggleSearch}
            >
              {searchOpen ? (
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
                  <path
                    d="M4 4L14 14M14 4L4 14"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                </svg>
              ) : (
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                  <circle cx="9" cy="9" r="6" stroke="currentColor" strokeWidth="1.6" />
                  <path
                    d="M17 17L13.3 13.3"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                </svg>
              )}
            </button>
          </div>

          <nav id="store-nav" className={`${styles.nav} ${isOpen ? styles.navOpen : ''}`}>
            {NAV_LINKS.map((link) => (
              <Link key={link.to} to={link.to} className={styles.navLink} onClick={closeMenu}>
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

          <button
            type="button"
            className={styles.menuToggle}
            aria-expanded={isOpen}
            aria-controls="store-nav"
            aria-label={isOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            onClick={toggleMenu}
          >
            <span
              className={`${styles.menuIcon} ${isOpen ? styles.menuIconOpen : ''}`}
              aria-hidden="true"
            />
          </button>
        </div>
      </div>
    </header>
  )
}