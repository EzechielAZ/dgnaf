import { useState, useEffect, useRef } from 'react'
import { useNavigate, useLocation, Link } from 'react-router-dom'
import { useAuthContext } from '../../contexts/AuthContext'
import { createPortal } from 'react-dom'
import logo from '../../../assets/logo.svg'

// ─── NAV LINKS (desktop + menu) ───────────────────────────────────────────────
const NAV_LINKS = [
  { to: '/', label: 'Accueil', icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" /><polyline points="9 22 9 12 15 12 15 22" /></svg> },
  { to: '/dashboard', label: 'Dashboard', icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9"><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></svg> },
  { to: '/videos', label: 'Vidéos', icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9"><polygon points="5 3 19 12 5 21 5 3" /></svg> },
  { to: '/boutique', label: 'Boutique', icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4zM3 6h18" /><path d="M16 10a4 4 0 01-8 0" /></svg> },
  { to: '/parrainage', label: 'Parrainage', icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" /></svg> },
  { to: '/commissions', label: 'Commissions', icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9"><line x1="12" y1="1" x2="12" y2="23" /><path d="M17 5H9.5a3.5 3.5 0 100 7h5a3.5 3.5 0 110 7H6" /></svg> },
  { to: '/marketing', label: 'Ressources', icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9"><path d="M4 19.5A2.5 2.5 0 016.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z" /></svg> },
]

// ─── MENU EXTRAS (menu dropdown uniquement) ───────────────────────────────────
const MENU_EXTRAS = [
  { to: '/chatbot', label: 'Assistant IA', icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9"><rect x="3" y="3" width="18" height="13" rx="3" /><path d="M8 16v3l4-3" /><circle cx="8.5" cy="9.5" r="1" fill="currentColor" stroke="none" /><circle cx="12" cy="9.5" r="1" fill="currentColor" stroke="none" /><circle cx="15.5" cy="9.5" r="1" fill="currentColor" stroke="none" /></svg>, accent: 'violet' },
  { to: '/support', label: 'Support', icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9"><circle cx="12" cy="12" r="10" /><path d="M9.09 9a3 3 0 015.83 1c0 2-3 3-3 3" /><line x1="12" y1="17" x2="12.01" y2="17" /></svg> },
  { to: '/parametres', label: 'Paramètres', icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9"><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" /></svg> },
]

// ─── ICONS ────────────────────────────────────────────────────────────────────
const IconBell = ({ size = 13 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9" />
    <path d="M13.73 21a2 2 0 01-3.46 0" />
  </svg>
)
const IconLogout = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
    <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9" />
  </svg>
)
const IconArrowUpRight = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M7 7h10v10" />
    <path d="M7 17 17 7" />
  </svg>
)
const HamburgerIcon = ({ open }) => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    {open ? (<><line x1="3.5" y1="3.5" x2="14.5" y2="14.5" /><line x1="14.5" y1="3.5" x2="3.5" y2="14.5" /></>) : (<><line x1="2" y1="5" x2="16" y2="5" /><line x1="7" y1="9" x2="16" y2="9" stroke="#F98A05" /><line x1="2" y1="13" x2="16" y2="13" /></>)}
  </svg>
)

const SCROLL_RANGE = 72
const HIDDEN_ROUTES = ['/missions']

// ─── HEADER ───────────────────────────────────────────────────────────────────
export default function Header() {
  const { isAuthenticated, logout } = useAuthContext()
  const navigate = useNavigate()
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [menuPos, setMenuPos] = useState({ top: 0, right: 0 })
  const headerRef = useRef(null)
  const menuRef = useRef(null)
  const menuPortalRef = useRef(null)
  const notifRef = useRef(null)

  const handleLogout = async () => {
    setMenuOpen(false)
    await logout()
    navigate('/')
  }

  const isActive = (path) => location.pathname === path

  const handleBurgerClick = () => {
    if (!menuOpen && menuRef.current) {
      const rect = menuRef.current.getBoundingClientRect()
      setMenuPos({ top: rect.bottom + 8, right: window.innerWidth - rect.right })
    }
    setMenuOpen(o => !o)
  }

  useEffect(() => {
    const el = headerRef.current
    if (!el) return
    let raf = 0
    const update = () => {
      raf = 0
      const y = window.scrollY || document.documentElement.scrollTop || 0
      const p = Math.min(1, Math.max(0, y / SCROLL_RANGE))
      el.style.setProperty('--p', p.toFixed(3))
    }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update) }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => { window.removeEventListener('scroll', onScroll); if (raf) cancelAnimationFrame(raf) }
  }, [location.pathname])

  useEffect(() => {
    const handler = (e) => {
      const outsideMenu = menuRef.current && !menuRef.current.contains(e.target)
      const outsidePortal = menuPortalRef.current && !menuPortalRef.current.contains(e.target)
      if (outsideMenu && outsidePortal) setMenuOpen(false)
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  useEffect(() => { setMenuOpen(false); setNotifOpen(false) }, [location.pathname])

  if (HIDDEN_ROUTES.includes(location.pathname)) return null

  return (
    <>
      <style>{CSS}</style>
      {menuOpen && <div className="hdr-overlay" onClick={() => setMenuOpen(false)} />}

      <header ref={headerRef} className="hdr">
        <div className="hdr-shell">
          <div className="hdr-in">

            <Link to="/" className="hdr-logo">
              <img src={logo} alt="Afrignity" className="hdr-logo-img" />
              <span className="hdr-logo-text">Afrignity</span>
            </Link>

            {isAuthenticated && (
              <nav className="hdr-nav" role="navigation">
                {NAV_LINKS.map(({ to, label, icon }) => {
                  const active = isActive(to)
                  return (
                    <Link key={to} to={to} className={`hdr-nav-item ${active ? 'is-active' : ''}`}>
                      <span className="hdr-nav-icon">{icon}</span>
                      <span className="hdr-nav-label">{label}</span>
                    </Link>
                  )
                })}
              </nav>
            )}

            <div className="hdr-actions">
              {isAuthenticated ? (
                <>
                  <Link to="/support" className="hdr-bell" title="Support" aria-label="Support">
                    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M3 18v-6a9 9 0 0 1 18 0v6" />
                      <path d="M21 19a2 2 0 0 1-2 2h-1v-7h3zM3 19a2 2 0 0 0 2 2h1v-7H3z" />
                      <path d="M19 21c-1 1-3 1.500-7 1.500" />
                    </svg>
                  </Link>
                  <div className="hdr-notif-wrap" ref={notifRef}>
                    <button className="hdr-bell" onClick={() => setNotifOpen(o => !o)} title="Notifications" aria-label="Notifications">
                      <IconBell size={19} />
                    </button>
                    {notifOpen && (
                      <div className="hdr-notif-panel">
                        <div className="hdr-notif-head">
                          <span>Notifications</span>
                          <span className="hdr-notif-count">0</span>
                        </div>
                        <div className="hdr-notif-empty">
                          <IconBell />
                          <p>Aucune notification</p>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="hdr-menu-wrap" ref={menuRef}>
                    <button
                      className={`hdr-burger ${menuOpen ? 'hdr-burger-open' : ''}`}
                      onClick={handleBurgerClick}
                      aria-label="Menu"
                      aria-expanded={menuOpen}
                    >
                      <HamburgerIcon open={menuOpen} />
                    </button>

                    {menuOpen && createPortal(
                      <div className="hdr-menu" ref={menuPortalRef} style={{ top: menuPos.top, right: menuPos.right }}>
                        <div className="hdr-menu-section">
                          <span className="hdr-menu-section-label">Navigation</span>
                          <div className="hdr-menu-nav">
                            {NAV_LINKS.map(({ to, label, icon }) => {
                              const active = isActive(to)
                              return (
                                <Link key={to} to={to} className={`hdr-menu-link ${active ? 'is-active' : ''}`}>
                                  <span className="hdr-menu-link-icon">{icon}</span>
                                  <span className="hdr-menu-link-label">{label}</span>
                                  {active && <span className="hdr-menu-active-dot" />}
                                </Link>
                              )
                            })}
                          </div>
                        </div>

                        <div className="hdr-menu-sep" />

                        <div className="hdr-menu-section">
                          <span className="hdr-menu-section-label">Outils</span>
                          <div className="hdr-menu-nav">
                            {MENU_EXTRAS.map(({ to, label, icon, accent }) => {
                              const active = isActive(to)
                              return (
                                <Link
                                  key={to}
                                  to={to}
                                  className={`hdr-menu-link ${active ? 'is-active' : ''} ${accent === 'violet' ? 'hdr-menu-link-violet' : ''}`}
                                >
                                  <span className="hdr-menu-link-icon">{icon}</span>
                                  <span className="hdr-menu-link-label">{label}</span>
                                  {accent === 'violet' && !active && (<span className="hdr-menu-link-tag">IA</span>)}
                                  {active && <span className="hdr-menu-active-dot" />}
                                </Link>
                              )
                            })}
                          </div>
                        </div>

                        <div className="hdr-menu-sep" />

                        <div className="hdr-menu-footer">
                          <button className="hdr-menu-logout" onClick={handleLogout}>
                            <IconLogout />
                            <span>Déconnexion</span>
                          </button>
                        </div>
                      </div>,
                      document.body
                    )}
                  </div>
                </>
              ) : (
                <Link to="/register" className="hdr-cta">
                  Créer un compte
                  <span className="hdr-cta-arrow" aria-hidden="true"><IconArrowUpRight /></span>
                </Link>
              )}
            </div>

          </div>
        </div>
      </header>
    </>
  )
}

// ─── CSS ──────────────────────────────────────────────────────────────────────
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400..800&family=Orbitron:wght@800&display=swap');

  @keyframes hdr-menu-in    { from{opacity:0;transform:translateY(-8px) scale(.97)} to{opacity:1;transform:translateY(0) scale(1)} }
  @keyframes hdr-overlay-in { from{opacity:0} to{opacity:1} }

  .hdr { --p: 0; --hdr-h: 54px; --hdr-orange: #F98A05; --ink: #17122B; --violet: #6C3FC8; --soft: #f1eff9; position: fixed; top: 0; left: 0; right: 0; z-index: 200; padding: calc(var(--p) * 10px) calc(var(--p) * 24px); pointer-events: none; color: var(--ink); font-family: 'Bricolage Grotesque', system-ui, sans-serif; }

  .hdr-shell { position: relative; isolation: isolate; pointer-events: auto; border-radius: calc(var(--p) * 99px); box-shadow: 0 calc(var(--p) * 12px) calc(var(--p) * 32px) calc(var(--p) * -14px) rgba(29,18,64, calc(var(--p) * 0.3)), 0 0 0 1px rgba(108,63,200, calc(var(--p) * 0.12)); -webkit-backdrop-filter: blur(calc(var(--p) * 18px)); backdrop-filter: blur(calc(var(--p) * 18px)); }

  .hdr-shell::after {
    content: ''; position: absolute; inset: 0; z-index: -1;
    border-radius: inherit; pointer-events: none;
    background: #fff; opacity: calc(var(--p) * 0.94);
  }

  .hdr-in {
    max-width: 1280px; margin: 0 auto;
    padding: 0 28px; height: var(--hdr-h);
    display: flex; align-items: center;
  }

  .hdr-overlay {
    position: fixed; inset: 0;
    background: rgba(15,23,42,0.28);
    backdrop-filter: blur(3px);
    -webkit-backdrop-filter: blur(3px);
    z-index: 199;
    animation: hdr-overlay-in 0.18s ease both;
  }

  .hdr-logo {
    display: flex; align-items: center; gap: 10px;
    text-decoration: none; flex-shrink: 0; margin-right: 32px;
  }
  .hdr-logo-img { height: 26px; width: auto; display: block; flex-shrink: 0; filter: brightness(0); }
  .hdr-logo-text { font-family: 'Orbitron', sans-serif; font-size: 20px; font-weight: 800; color: var(--ink); letter-spacing: 0.04em; text-transform: uppercase; white-space: nowrap; line-height: 1; }

  .hdr-nav {
    flex: 1; display: flex; align-items: center;
    justify-content: center; gap: 2px;
    overflow-x: auto; overflow-y: hidden;
    scrollbar-width: none;
    -ms-overflow-style: none;
  }
  .hdr-nav::-webkit-scrollbar { display: none; }
  .hdr-nav-item { position: relative; display: inline-flex; align-items: center; gap: 6px; padding: 8px 12px; border-radius: 99px; font-size: 13px; font-weight: 700; color: var(--ink); text-decoration: none; white-space: nowrap; transition: background 0.2s; }
  .hdr-nav-icon { display: flex; align-items: center; opacity: 0.7; transition: opacity 0.15s; flex-shrink: 0; }
  .hdr-nav-item:hover { background: var(--soft); }
  .hdr-nav-item:hover .hdr-nav-icon { opacity: 1; }
  .hdr-nav-item.is-active { color: #fff; background: var(--ink); }
  .hdr-nav-item.is-active .hdr-nav-icon { opacity: 1; color: var(--hdr-orange); }

  .hdr-actions {
    display: flex; align-items: center;
    gap: 6px; flex-shrink: 0; margin-left: auto;
  }

  .hdr-notif-wrap { position: relative; }
  .hdr-bell { position: relative; width: 38px; height: 38px; background: var(--soft); border: none; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: var(--ink); cursor: pointer; }
  .hdr-bell:hover { background: #e7e3f5; }
  a.hdr-bell { color: var(--ink, #1c1830); }

  .hdr-notif-panel {
    position: absolute; top: calc(100% + 10px); right: 0;
    width: 260px;
    background: var(--surface-0, #FFFFFF);
    border: 1px solid var(--me-border, #e9e5f4);
    border-radius: 22px;
    overflow: hidden; z-index: 300;
    box-shadow: 0 24px 64px -16px rgba(15,23,42,0.20), 0 8px 24px -8px rgba(15,23,42,0.10);
    animation: hdr-menu-in 0.2s ease both;
  }
  .hdr-notif-head {
    display: flex; align-items: center; justify-content: space-between;
    padding: 12px 14px;
    border-bottom: 1px solid var(--border-subtle, #F1F5F9);
    font-size: 10px; font-weight: 700;
    color: var(--text-secondary, #475569);
    letter-spacing: 0.08em; text-transform: uppercase;
  }
  .hdr-notif-count {
    font-size: 10px; font-weight: 700;
    background: var(--surface-2, #F1F5F9);
    border: 1px solid var(--me-border, #e9e5f4);
    border-radius: var(--radius-xs, 4px); padding: 2px 7px;
    color: var(--text-tertiary, #94A3B8);
  }
  .hdr-notif-empty {
    padding: 28px 14px;
    display: flex; flex-direction: column; align-items: center; gap: 10px;
    color: var(--text-tertiary, #94A3B8);
    font-size: 11.5px; letter-spacing: 0.01em;
  }

  .hdr-menu-wrap { position: relative; }
  .hdr-burger { display: inline-flex; align-items: center; justify-content: center; width: 38px; height: 38px; background: var(--ink); border: none; border-radius: 50%; cursor: pointer; color: #fff; }
  .hdr-burger:hover { background: #2c2350; }
  .hdr-burger-open { background: var(--violet); }

  .hdr-menu {
    position: fixed; width: 260px;
    background: var(--surface-0, #FFFFFF);
    border: 1px solid var(--me-border, #e9e5f4);
    border-radius: 28px;
    z-index: 300; padding-top: 6px;
    box-shadow:
      0 24px 64px -16px rgba(15,23,42,0.22),
      0 8px 24px -8px rgba(15,23,42,0.10),
      0 0 0 1px rgba(15,23,42,0.02);
    animation: hdr-menu-in 0.22s cubic-bezier(0.16,1,0.3,1) both;
  }

  .hdr-menu-sep { height: 1px; background: var(--border-subtle, #F1F5F9); }

  .hdr-menu-section { padding: 8px 6px 4px; }
  .hdr-menu-section-label {
    display: block;
    font-size: 10px; font-weight: 700;
    color: var(--text-tertiary, #94A3B8);
    letter-spacing: 0.08em; text-transform: uppercase;
    padding: 0 8px 6px;
  }

  .hdr-menu-nav { display: flex; flex-direction: column; gap: 1px; }

  .hdr-menu-link {
    position: relative;
    display: flex; align-items: center; gap: 10px;
    padding: 9px 10px; border-radius: 99px;
    font-size: 13px; font-weight: 500;
    color: var(--text-secondary, #475569);
    text-decoration: none;
    transition: background 0.12s, color 0.12s;
  }
  .hdr-menu-link-icon { display: flex; align-items: center; color: var(--text-tertiary, #94A3B8); transition: color 0.12s; flex-shrink: 0; }
  .hdr-menu-link-label { flex: 1; }

  .hdr-menu-link:hover { background: var(--surface-2, #F1F5F9); color: var(--text-strong, #0F172A); }
  .hdr-menu-link:hover .hdr-menu-link-icon { color: var(--text-primary, #1E293B); }

  .hdr-menu-link.is-active {
    background: var(--brand-violet-soft, #F4EFFE);
    color: var(--brand-violet-deep, #5B2FB8);
    font-weight: 600;
  }
  .hdr-menu-link.is-active .hdr-menu-link-icon { color: var(--brand-violet, #6C3FC8); }

  .hdr-menu-link-violet:not(.is-active) .hdr-menu-link-icon { color: var(--brand-violet, #6C3FC8); }
  .hdr-menu-link-violet:not(.is-active):hover {
    background: var(--brand-violet-tint, #FAF7FF);
    color: var(--brand-violet-deep, #5B2FB8);
  }

  .hdr-menu-link-tag {
    font-size: 9px; font-weight: 800;
    font-family: 'Bricolage Grotesque', sans-serif;
    color: var(--brand-violet, #6C3FC8);
    background: var(--brand-violet-soft, #F4EFFE);
    border: 1px solid rgba(108,63,200,0.22);
    border-radius: var(--radius-xs, 4px); padding: 2px 6px;
    letter-spacing: 0.06em; flex-shrink: 0;
    text-transform: uppercase;
  }

  .hdr-menu-active-dot {
    position: absolute; right: 12px; top: 50%;
    transform: translateY(-50%);
    width: 6px; height: 6px;
    background: var(--brand-violet, #6C3FC8); border-radius: 50%;
    flex-shrink: 0;
  }

  .hdr-menu-footer { padding: 4px 6px 6px; }
  .hdr-menu-logout {
    display: flex; align-items: center; gap: 10px;
    width: 100%; padding: 9px 10px;
    background: transparent; border: none;
    border-radius: 99px;
    font-size: 13px; font-weight: 500;
    font-family: 'Bricolage Grotesque', sans-serif;
    color: var(--danger, #B91C1C);
    cursor: pointer; letter-spacing: 0.005em;
    transition: background 0.12s, color 0.12s;
    text-align: left;
  }
  .hdr-menu-logout:hover { background: var(--danger-soft, #FEF2F2); color: var(--danger, #B91C1C); }

  /* ── CTA : style ah-btn--dark de l'Accueil + flèche ↗ ── */
  .hdr-cta { display: inline-flex; align-items: center; justify-content: center; gap: 8px; height: 40px; padding-inline: 18px 14px; background: #F98A05; color: #17122B; border-radius: 99px; font-size: 14px; font-weight: 700; text-decoration: none; white-space: nowrap; transition: transform .25s; }
  .hdr-cta:hover { transform: translateY(-2px); }
  .hdr-cta:active { transform: scale(.98); }

  .hdr-cta-arrow {
    display: inline-flex; align-items: center;
    transition: transform .25s cubic-bezier(0.2, 0.8, 0.2, 1);
  }
  .hdr-cta:hover .hdr-cta-arrow { transform: translate(2px, -2px); }

  @media (max-width: 1024px) {
    .hdr-nav { display: none; }
  }
  @media (max-width: 640px) {
    .hdr { --hdr-h: 50px; padding: calc(var(--p) * 8px) calc(var(--p) * 12px); }
    .hdr-in        { padding: 0 16px; }
    .hdr-logo      { margin-right: 0; gap: 9px; }
    .hdr-logo-img  { height: 26px; }
    .hdr-logo-text { font-size: 18px; }
    .hdr-shell     { border-radius: calc(var(--p) * 99px); }

    .hdr-cta { height: 36px; padding-inline: 11px 9px; font-size: 13px; border-radius: 10px; gap: 6px; border-radius: 99px; }

    .hdr-menu {
      top: 66px !important; right: 12px !important; left: 12px;
      width: auto;
      max-height: calc(100dvh - 82px);
      overflow-y: scroll; -webkit-overflow-scrolling: touch; overscroll-behavior: contain;
      border-radius: 28px;
    }
    .hdr-menu::-webkit-scrollbar { display: none; }
  }
`