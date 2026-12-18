import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { buildMainUrl } from '../lib/urls'
import theme from '../styles/theme.module.css'
import styles from '../styles/StoreHeader.module.css'

// ─── ICÔNES ──────────────────────────────────────────────────────────────────
const svgProps = {
  width: 16,
  height: 16,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.9,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
}

const IconHome = () => (
  <svg {...svgProps}>
    <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
    <polyline points="9 22 9 12 15 12 15 22" />
  </svg>
)
const IconStore = () => (
  <svg {...svgProps}>
    <path d="M3 9l1.5-5h15L21 9" />
    <path d="M3 9a3 3 0 006 0 3 3 0 006 0 3 3 0 006 0" />
    <path d="M5 12.5V21h14v-8.5" />
    <path d="M10 21v-5h4v5" />
  </svg>
)
const IconBag = () => (
  <svg {...svgProps}>
    <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4zM3 6h18" />
    <path d="M16 10a4 4 0 01-8 0" />
  </svg>
)
const IconSeller = () => (
  <svg {...svgProps}>
    <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </svg>
)
const IconArrowUpRight = () => (
  <svg {...svgProps} width="15" height="15" strokeWidth="2">
    <path d="M7 7h10v10" />
    <path d="M7 17L17 7" />
  </svg>
)
const IconBack = () => (
  <svg {...svgProps} width="14" height="14" strokeWidth="2">
    <path d="M19 12H5M11 18l-6-6 6-6" />
  </svg>
)
const IconSearch = () => (
  <svg {...svgProps} width="19" height="19" strokeWidth="1.8">
    <circle cx="11" cy="11" r="7" />
    <path d="M20 20l-3.6-3.6" />
  </svg>
)
const IconClose = () => (
  <svg {...svgProps} width="17" height="17" strokeWidth="2">
    <path d="M5 5l14 14M19 5L5 19" />
  </svg>
)
const HamburgerIcon = ({ open }) => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 18 18"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    aria-hidden="true"
  >
    {open ? (
      <>
        <line x1="3.5" y1="3.5" x2="14.5" y2="14.5" />
        <line x1="14.5" y1="3.5" x2="3.5" y2="14.5" />
      </>
    ) : (
      <>
        <line x1="2" y1="5" x2="16" y2="5" />
        <line x1="7" y1="9" x2="16" y2="9" stroke="#F98A05" />
        <line x1="2" y1="13" x2="16" y2="13" />
      </>
    )}
  </svg>
)

// ─── NAVIGATION ──────────────────────────────────────────────────────────────
const NAV_LINKS = [
  { to: '/boutiques', label: 'Boutiques', desc: 'Découvrez les vendeurs', icon: <IconStore /> },
  { to: '/produits', label: 'Produits', desc: 'Parcourez tout le catalogue', icon: <IconBag /> },
]

const MENU_LINKS = [
  { to: '/', label: 'Accueil', desc: 'Retour à la vitrine', icon: <IconHome /> },
  ...NAV_LINKS,
]

const SCROLL_RANGE = 72

export default function StoreHeader() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [menuPos, setMenuPos] = useState({ top: 0, right: 0 })
  const headerRef = useRef(null)
  const burgerRef = useRef(null)
  const menuPortalRef = useRef(null)
  const searchInputRef = useRef(null)
  const navigate = useNavigate()
  const { pathname } = useLocation()

  const isActive = (to) => (to === '/' ? pathname === '/' : pathname.startsWith(to))

  // Progression du scroll → variable CSS --p (0 → 1), comme sur Afrignity
  useEffect(() => {
    const el = headerRef.current
    if (!el) return
    let raf = 0
    const update = () => {
      raf = 0
      const y = window.scrollY || document.documentElement.scrollTop || 0
      el.style.setProperty('--p', Math.min(1, Math.max(0, y / SCROLL_RANGE)).toFixed(3))
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [])

  useEffect(() => {
    if (searchOpen) searchInputRef.current?.focus()
  }, [searchOpen])

  // Fermeture au changement de page
  useEffect(() => {
    setMenuOpen(false)
    setSearchOpen(false)
  }, [pathname])

  // Clic extérieur + Échap
  useEffect(() => {
    const onDown = (e) => {
      const inBurger = burgerRef.current?.contains(e.target)
      const inMenu = menuPortalRef.current?.contains(e.target)
      if (!inBurger && !inMenu) setMenuOpen(false)
    }
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setMenuOpen(false)
        setSearchOpen(false)
      }
    }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [])

  const toggleMenu = () => {
    if (!menuOpen && burgerRef.current) {
      const rect = burgerRef.current.getBoundingClientRect()
      setMenuPos({ top: rect.bottom + 10, right: window.innerWidth - rect.right })
    }
    setSearchOpen(false)
    setMenuOpen((o) => !o)
  }

  const toggleSearch = () => {
    setMenuOpen(false)
    setSearchOpen((o) => !o)
  }

  const handleSearchSubmit = (event) => {
    event.preventDefault()
    const query = new FormData(event.currentTarget).get('q')?.toString().trim()
    setSearchOpen(false)
    navigate(query ? `/produits?q=${encodeURIComponent(query)}` : '/produits')
  }

  return (
    <>
      {menuOpen && createPortal(<div className={styles.overlay} onClick={() => setMenuOpen(false)} />, document.body)}

      <header ref={headerRef} className={`${theme.storeTheme} ${styles.header}`}>
        <div className={styles.frame}>
          <div className={styles.shell}>
            <div className={styles.bar}>
              {/* ── Logo ── */}
              <Link to="/" className={styles.logo} aria-label="AFRIGNITY Market — accueil">
                <span className={styles.logoText}>AFRIGNITY</span>
                <span className={styles.logoMarket}>Market</span>
              </Link>

              {/* ── Navigation desktop ── */}
              <nav className={styles.nav} aria-label="Navigation principale">
                {NAV_LINKS.map(({ to, label, icon }) => (
                  <Link
                    key={to}
                    to={to}
                    className={`${styles.navItem} ${isActive(to) ? styles.navItemActive : ''}`}
                  >
                    <span className={styles.navIcon}>{icon}</span>
                    {label}
                  </Link>
                ))}
              </nav>

              {/* ── Actions ── */}
              <div className={styles.actions}>
                <div className={styles.search}>
                  <form
                    role="search"
                    onSubmit={handleSearchSubmit}
                    className={`${styles.searchWrap} ${searchOpen ? styles.searchWrapOpen : ''}`}
                  >
                    <input
                      ref={searchInputRef}
                      type="search"
                      name="q"
                      className={styles.searchInput}
                      placeholder="Rechercher un produit…"
                      aria-label="Rechercher un produit"
                      tabIndex={searchOpen ? 0 : -1}
                    />
                  </form>

                  <button
                    type="button"
                    className={styles.iconBtn}
                    aria-label={searchOpen ? 'Fermer la recherche' : 'Rechercher'}
                    aria-expanded={searchOpen}
                    onClick={toggleSearch}
                  >
                    {searchOpen ? <IconClose /> : <IconSearch />}
                  </button>
                </div>

                <Link to="/vendeur" className={styles.cta}>
                  Espace vendeur
                  <span className={styles.ctaArrow} aria-hidden="true">
                    <IconArrowUpRight />
                  </span>
                </Link>

                <button
                  ref={burgerRef}
                  type="button"
                  className={`${styles.burger} ${menuOpen ? styles.burgerOpen : ''}`}
                  aria-label={menuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
                  aria-expanded={menuOpen}
                  aria-haspopup="menu"
                  onClick={toggleMenu}
                >
                  <HamburgerIcon open={menuOpen} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* ── Menu hamburger (portail : le backdrop-filter du header piégerait un `fixed`) ── */}
      {menuOpen &&
        createPortal(
          <div
            ref={menuPortalRef}
            className={styles.menu}
            role="menu"
            style={{ top: menuPos.top, right: menuPos.right }}
          >
            <div className={styles.menuSection}>
              <span className={styles.menuLabel}>Explorer</span>
              <div className={styles.menuList}>
                {MENU_LINKS.map(({ to, label, desc, icon }, i) => {
                  const active = isActive(to)
                  return (
                    <Link
                      key={to}
                      to={to}
                      role="menuitem"
                      className={`${styles.menuLink} ${active ? styles.menuLinkActive : ''}`}
                      style={{ animationDelay: `${60 + i * 45}ms` }}
                    >
                      <span className={styles.menuLinkIcon}>{icon}</span>
                      <span className={styles.menuLinkText}>
                        <span className={styles.menuLinkTitle}>{label}</span>
                        <span className={styles.menuLinkDesc}>{desc}</span>
                      </span>
                      {active && <span className={styles.menuDot} />}
                    </Link>
                  )
                })}
              </div>
            </div>

            <div className={styles.menuSep} />

            <div className={styles.menuSection}>
              <span className={styles.menuLabel}>Vendre</span>
              <Link
                to="/vendeur"
                role="menuitem"
                className={styles.menuCta}
                style={{ animationDelay: '210ms' }}
              >
                <span className={styles.menuCtaIcon}>
                  <IconSeller />
                </span>
                <span className={styles.menuLinkText}>
                  <span className={styles.menuCtaTitle}>Espace vendeur</span>
                  <span className={styles.menuCtaDesc}>Ouvrez et gérez votre boutique</span>
                </span>
                <span className={styles.menuCtaArrow} aria-hidden="true">
                  <IconArrowUpRight />
                </span>
              </Link>
            </div>

            <div className={styles.menuSep} />

            <div className={styles.menuFooter}>
              <a href={buildMainUrl('/')} role="menuitem" className={styles.menuBack}>
                <IconBack />
                <span>Site principal</span>
              </a> 
            </div>
          </div>,
          document.body,
        )}
    </>
  )
}