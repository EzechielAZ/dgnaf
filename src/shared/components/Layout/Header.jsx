import { useState, useEffect, useRef } from 'react'
import { useNavigate, useLocation, Link } from 'react-router-dom'
import { useAuthContext } from '../../contexts/AuthContext'
import { createPortal } from 'react-dom'
import logo from '../../../assets/logo.svg'

// ─── NAV LINKS (desktop + menu) ───────────────────────────────────────────────
const NAV_LINKS = [
  {
    to: '/', label: 'Accueil',
    icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" /><polyline points="9 22 9 12 15 12 15 22" /></svg>,
  },
  {
    to: '/dashboard', label: 'Dashboard',
    icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9"><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></svg>,
  },
  {
    to: '/videos', label: 'Vidéos',
    icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9"><polygon points="5 3 19 12 5 21 5 3" /></svg>,
  },
  {
    to: '/boutique', label: 'Boutique',
    icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4zM3 6h18" /><path d="M16 10a4 4 0 01-8 0" /></svg>,
  },
  {
    to: '/parrainage', label: 'Parrainage',
    icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" /></svg>,
  },
  {
    to: '/commissions', label: 'Commissions',
    icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9"><line x1="12" y1="1" x2="12" y2="23" /><path d="M17 5H9.5a3.5 3.5 0 100 7h5a3.5 3.5 0 110 7H6" /></svg>,
  },
  {
    to: '/marketing', label: 'Ressources',
    icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9"><path d="M4 19.5A2.5 2.5 0 016.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z" /></svg>,
  },
]

// ─── MENU EXTRAS (menu dropdown uniquement) ───────────────────────────────────
const MENU_EXTRAS = [
  {
    to: '/panier', label: 'Panier',
    icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9"><circle cx="9" cy="21" r="1" /><circle cx="20" cy="21" r="1" /><path d="M1 1h4l2.68 13.39a2 2 0 002 1.61h9.72a2 2 0 002-1.61L23 6H6" /></svg>,
    badge: null,
  },
  {
    to: '/commandes', label: 'Commandes',
    icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9"><circle cx="9" cy="21" r="1" /><circle cx="20" cy="21" r="1" /><path d="M1 1h4l2.68 13.39a2 2 0 002 1.61h9.72a2 2 0 002-1.61L23 6H6" /></svg>,
    badge: null,
  },
  {
    to: '/chatbot', label: 'Assistant IA',
    icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9"><rect x="3" y="3" width="18" height="13" rx="3" /><path d="M8 16v3l4-3" /><circle cx="8.5" cy="9.5" r="1" fill="currentColor" stroke="none" /><circle cx="12" cy="9.5" r="1" fill="currentColor" stroke="none" /><circle cx="15.5" cy="9.5" r="1" fill="currentColor" stroke="none" /></svg>,
    accent: 'violet',
  },
  {
    to: '/support', label: 'Support',
    icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9"><circle cx="12" cy="12" r="10" /><path d="M9.09 9a3 3 0 015.83 1c0 2-3 3-3 3" /><line x1="12" y1="17" x2="12.01" y2="17" /></svg>,
  },
  {
    to: '/parametres', label: 'Paramètres',
    icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9"><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" /></svg>,
  },
]

// ─── ICONS ────────────────────────────────────────────────────────────────────
const IconBell = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9" />
    <path d="M13.73 21a2 2 0 01-3.46 0" />
  </svg>
)
const IconLogout = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
    <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9" />
  </svg>
)
const HamburgerIcon = ({ open }) => (
  <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
    {open ? (
      <>
        <line x1="2" y1="2" x2="14" y2="14" />
        <line x1="14" y1="2" x2="2" y2="14" />
      </>
    ) : (
      <>
        <line x1="2" y1="4" x2="14" y2="4" />
        <line x1="2" y1="8" x2="10" y2="8" />
        <line x1="2" y1="12" x2="14" y2="12" />
      </>
    )}
  </svg>
)

// ─── HEADER ───────────────────────────────────────────────────────────────────
export default function Header() {
  const { isAuthenticated, user, logout, profile } = useAuthContext()
  const navigate = useNavigate()
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [menuPos, setMenuPos] = useState({ top: 0, right: 0 })
  const menuRef = useRef(null)
  const menuPortalRef = useRef(null)
  const notifRef = useRef(null)

  const handleLogout = async () => {
    setMenuOpen(false)
    await logout()
    navigate('/')
  }

  const isActive = (path) => location.pathname === path

  const displayName = profile?.nom_complet?.split(' ')[0] || user?.email?.split('@')[0] || 'User'
  const fullName = profile?.nom_complet || displayName
  const initiale = displayName.charAt(0).toUpperCase()

  // ── Calcule la position du menu au moment de l'ouverture ──────────────────
  const handleBurgerClick = () => {
    if (!menuOpen && menuRef.current) {
      const rect = menuRef.current.getBoundingClientRect()
      setMenuPos({
        top: rect.bottom + 8,
        right: window.innerWidth - rect.right,
      })
    }
    setMenuOpen(o => !o)
  }

  // ── Fermer au clic extérieur (menu portalé inclus) ────────────────────────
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

  // ── Fermer au changement de route ─────────────────────────────────────────
  useEffect(() => { setMenuOpen(false); setNotifOpen(false) }, [location.pathname])


  return (
    <>
      <style>{CSS}</style>
      {menuOpen && <div className="hdr-overlay" onClick={() => setMenuOpen(false)} />}

      <header className="hdr">
        <div className="hdr-in">

          {/* ══ LOGO ══ */}
          <Link to="/" className="hdr-logo">
            <img src={logo} alt="AfrignityMarket" className="hdr-logo-img" />
            <span className="hdr-logo-text">AfrignityMarket<span className="hdr-logo-dot">.</span></span>
          </Link>

          {/* ══ NAV DESKTOP ══ */}
          {isAuthenticated && (
            <nav className="hdr-nav" role="navigation">
              {NAV_LINKS.map(({ to, label, icon }) => {
                const active = isActive(to)
                return (
                  <Link key={to} to={to} className={`hdr-nav-item ${active ? 'is-active' : ''}`}>
                    <span className="hdr-nav-icon">{icon}</span>
                    <span className="hdr-nav-label">{label}</span>
                    {active && <span className="hdr-nav-pip" />}
                  </Link>
                )
              })}
            </nav>
          )}

          {/* ══ ACTIONS ══ */}
          <div className="hdr-actions">
            {isAuthenticated ? (
              <>
                {/* Notif */}
                <div className="hdr-notif-wrap" ref={notifRef}>
                  <button className="hdr-icon-btn" onClick={() => setNotifOpen(o => !o)} title="Notifications">
                    <IconBell />
                    <span className="hdr-notif-dot" />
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

                <div className="hdr-sep" />

                {/* ── BURGER ── */}
                <div className="hdr-menu-wrap" ref={menuRef}>
                  <button
                    className={`hdr-burger ${menuOpen ? 'hdr-burger-open' : ''}`}
                    onClick={handleBurgerClick}
                    aria-label="Menu"
                    aria-expanded={menuOpen}
                  >
                    <div className="hdr-burger-avatar">{initiale}</div>
                    <HamburgerIcon open={menuOpen} />
                  </button>

                  {/* ── DROPDOWN (portalé dans body, positionné en fixed) ── */}
                  {menuOpen && createPortal(
                    <div
                      className="hdr-menu"
                      ref={menuPortalRef}
                      style={{ top: menuPos.top, right: menuPos.right }}
                    >

                      {/* User card */}
                      <div className="hdr-menu-user">
                        <div className="hdr-menu-avatar">{initiale}</div>
                        <div className="hdr-menu-user-info">
                          <span className="hdr-menu-name">{fullName}</span>
                          <span className="hdr-menu-status">
                            <span className="hdr-status-dot" />
                            En ligne
                          </span>
                        </div>
                      </div>

                      <div className="hdr-menu-sep" />

                      {/* ── Section Navigation ── */}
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

                      {/* ── Section Outils ── */}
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
                                {accent === 'violet' && !active && (
                                  <span className="hdr-menu-link-tag">IA</span>
                                )}
                                {active && <span className="hdr-menu-active-dot" />}
                              </Link>
                            )
                          })}
                        </div>
                      </div>

                      <div className="hdr-menu-sep" />

                      {/* ── Déconnexion ── */}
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
              <>
                <Link to="/login" className="hdr-link-plain">Connexion</Link>
                <Link to="/register" className="hdr-cta">Inscription</Link>
              </>
            )}
          </div>

        </div>
        <div className="hdr-line" />
      </header>
    </>
  )
}

// ─── CSS ──────────────────────────────────────────────────────────────────────
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@700;800&family=Space+Mono:wght@400;700&family=Bricolage+Grotesque:opsz,wght@12..96,400;500;600;700;800&display=swap');

  @keyframes hdr-pulse      { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:.25;transform:scale(.5)} }
  @keyframes hdr-menu-in    { from{opacity:0;transform:translateY(-8px) scale(.97)} to{opacity:1;transform:translateY(0) scale(1)} }
  @keyframes hdr-overlay-in { from{opacity:0} to{opacity:1} }

  /* ── Root ─────────────────────────────────────────────────── */
  .hdr {
    position: sticky; top: 0; z-index: 200;
    background: rgba(8,6,16,0.97);
    backdrop-filter: blur(28px);
    -webkit-backdrop-filter: blur(28px);
    font-family: 'Bricolage Grotesque', sans-serif;
  }
  .hdr-in {
    max-width: 1280px; margin: 0 auto;
    padding: 0 28px; height: 54px;
    display: flex; align-items: center;
  }

  /* ── Overlay ──────────────────────────────────────────────── */
  .hdr-overlay {
    position: fixed; inset: 0;
    background: rgba(8,6,16,0.45);
    backdrop-filter: blur(2px);
    z-index: 199;
    animation: hdr-overlay-in 0.18s ease both;
  }

  /* ── Logo ─────────────────────────────────────────────────── */
  .hdr-logo {
    display: flex; align-items: center; gap: 9px;
    text-decoration: none; flex-shrink: 0; margin-right: 32px;
  }
  .hdr-logo-img  { height: 28px; width: auto; display: block; flex-shrink: 0; }
  .hdr-logo-text {
    font-size: 17px; font-weight: 800;
    font-family: 'Orbitron', monospace;
    color: #fff; letter-spacing: 0.1em;
    text-transform: uppercase; white-space: nowrap;
  }
  .hdr-logo-dot { color: #F97316; }

  /* ── Nav desktop ──────────────────────────────────────────── */
  .hdr-nav {
    flex: 1; display: flex; align-items: center;
    justify-content: center; gap: 2px;
    overflow-x: auto; overflow-y: hidden;
    scrollbar-width: none;
    -ms-overflow-style: none;
  }
  .hdr-nav::-webkit-scrollbar { display: none; }
  .hdr-nav-item {
    position: relative;
    display: inline-flex; align-items: center; gap: 6px;
    padding: 5px 11px; border-radius: 7px;
    font-size: 12px; font-weight: 500;
    color: rgba(255,255,255,0.26);
    text-decoration: none; letter-spacing: 0.005em;
    transition: color 0.15s, background 0.15s; white-space: nowrap;
  }
  .hdr-nav-icon {
    display: flex; align-items: center;
    opacity: 0.6; transition: opacity 0.15s; flex-shrink: 0;
  }
  .hdr-nav-item:hover               { color: rgba(255,255,255,0.56); background: rgba(255,255,255,0.04); }
  .hdr-nav-item:hover .hdr-nav-icon { opacity: 0.85; }
  .hdr-nav-item.is-active           { color: #fff; background: rgba(108,63,200,0.1); font-weight: 600; }
  .hdr-nav-item.is-active .hdr-nav-icon { opacity: 1; color: #6C3FC8; }
  .hdr-nav-pip {
    position: absolute; bottom: -1px; left: 50%;
    transform: translateX(-50%);
    width: 16px; height: 2px;
    background: linear-gradient(90deg, #6C3FC8, #2B6FE8);
    border-radius: 2px 2px 0 0; opacity: 0.8;
  }

  /* ── Actions ──────────────────────────────────────────────── */
  .hdr-actions {
    display: flex; align-items: center;
    gap: 8px; flex-shrink: 0; margin-left: auto;
  }

  /* Icon btn */
  .hdr-icon-btn {
    position: relative;
    width: 32px; height: 32px;
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 8px;
    display: flex; align-items: center; justify-content: center;
    color: rgba(255,255,255,0.28);
    cursor: pointer; transition: all 0.15s;
  }
  .hdr-icon-btn:hover {
    background: rgba(255,255,255,0.06);
    color: rgba(255,255,255,0.6);
    border-color: rgba(255,255,255,0.12);
  }

  /* Notif */
  .hdr-notif-wrap { position: relative; }
  .hdr-notif-dot {
    position: absolute; top: 6px; right: 6px;
    width: 5px; height: 5px;
    background: #F97316; border-radius: 50%;
    box-shadow: 0 0 5px rgba(249,115,22,0.8);
    animation: hdr-pulse 2.5s ease infinite;
  }
  .hdr-notif-panel {
    position: absolute; top: calc(100% + 8px); right: 0;
    width: 240px; background: #0E0B1E;
    border: 1px solid rgba(255,255,255,0.08);
    border-radius: 12px; overflow: hidden;
    z-index: 300;
    box-shadow: 0 16px 48px rgba(0,0,0,0.55);
    animation: hdr-menu-in 0.2s ease both;
  }
  .hdr-notif-head {
    display: flex; align-items: center; justify-content: space-between;
    padding: 12px 14px;
    border-bottom: 1px solid rgba(255,255,255,0.05);
    font-size: 10px; font-weight: 700;
    font-family: 'Space Mono', monospace;
    color: rgba(255,255,255,0.35);
    letter-spacing: 0.08em; text-transform: uppercase;
  }
  .hdr-notif-count {
    font-size: 9px;
    background: rgba(255,255,255,0.05);
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 4px; padding: 2px 6px;
    color: rgba(255,255,255,0.18);
  }
  .hdr-notif-empty {
    padding: 28px 14px;
    display: flex; flex-direction: column; align-items: center; gap: 8px;
    color: rgba(255,255,255,0.12); font-size: 11px;
    font-family: 'Space Mono', monospace; letter-spacing: 0.03em;
  }

  .hdr-sep {
    width: 1px; height: 20px;
    background: rgba(255,255,255,0.07); flex-shrink: 0;
  }

  /* ── BURGER BUTTON ────────────────────────────────────────── */
  .hdr-menu-wrap { position: relative; }

  .hdr-burger {
    display: inline-flex; align-items: center; gap: 7px;
    height: 34px; padding: 0 10px 0 5px;
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(255,255,255,0.08);
    border-radius: 10px;
    cursor: pointer;
    color: rgba(255,255,255,0.4);
    transition: background 0.15s, border-color 0.15s, color 0.15s;
  }
  .hdr-burger:hover {
    background: rgba(255,255,255,0.06);
    border-color: rgba(255,255,255,0.13);
    color: rgba(255,255,255,0.72);
  }
  .hdr-burger-open {
    background: rgba(108,63,200,0.1);
    border-color: rgba(108,63,200,0.3);
    color: #A78BFA;
  }
  .hdr-burger-open:hover {
    background: rgba(108,63,200,0.15);
    border-color: rgba(108,63,200,0.42);
  }

  .hdr-burger-avatar {
    width: 22px; height: 22px;
    background: linear-gradient(135deg, rgba(108,63,200,0.5), rgba(43,111,232,0.5));
    border: 1px solid rgba(108,63,200,0.4);
    border-radius: 6px;
    display: flex; align-items: center; justify-content: center;
    font-size: 10px; font-weight: 800;
    font-family: 'Orbitron', monospace;
    color: rgba(255,255,255,0.9);
    flex-shrink: 0; line-height: 1;
  }

  /* ── DROPDOWN ─────────────────────────────────────────────── */
  .hdr-menu {
    position: fixed;
    width: 248px;
    background: #0D0A1C;
    border: 1px solid rgba(255,255,255,0.08);
    border-radius: 16px;
    z-index: 300;
    box-shadow: 0 24px 64px rgba(0,0,0,0.7), 0 0 0 1px rgba(108,63,200,0.06);
    animation: hdr-menu-in 0.22s cubic-bezier(0.16,1,0.3,1) both;
  }

  /* User card */
  .hdr-menu-user {
    display: flex; align-items: center; gap: 11px;
    padding: 16px 14px 14px;
  }
  .hdr-menu-avatar {
    width: 38px; height: 38px; flex-shrink: 0;
    background: linear-gradient(135deg, rgba(108,63,200,0.45), rgba(43,111,232,0.45));
    border: 1px solid rgba(108,63,200,0.38);
    border-radius: 10px;
    display: flex; align-items: center; justify-content: center;
    font-size: 15px; font-weight: 800;
    font-family: 'Orbitron', monospace;
    color: rgba(255,255,255,0.9);
  }
  .hdr-menu-user-info { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
  .hdr-menu-name {
    font-size: 12.5px; font-weight: 700;
    font-family: 'Bricolage Grotesque', sans-serif;
    color: rgba(255,255,255,0.85);
    letter-spacing: -0.01em; line-height: 1;
    white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
  }
  .hdr-menu-status {
    display: inline-flex; align-items: center; gap: 5px;
    font-size: 9.5px; font-family: 'Space Mono', monospace;
    color: rgba(255,255,255,0.2); letter-spacing: 0.03em; line-height: 1;
  }
  .hdr-status-dot {
    width: 5px; height: 5px;
    background: #22C55E; border-radius: 50%;
    box-shadow: 0 0 5px rgba(34,197,94,0.8); flex-shrink: 0;
  }

  /* Séparateur */
  .hdr-menu-sep { height: 1px; background: rgba(255,255,255,0.05); }

  /* Section */
  .hdr-menu-section { padding: 8px 6px 4px; }
  .hdr-menu-section-label {
    display: block;
    font-size: 9px; font-weight: 700;
    font-family: 'Space Mono', monospace;
    color: rgba(255,255,255,0.18);
    letter-spacing: 0.1em; text-transform: uppercase;
    padding: 0 6px 6px;
  }

  /* Nav links dans le menu */
  .hdr-menu-nav { display: flex; flex-direction: column; gap: 1px; }

  .hdr-menu-link {
    position: relative;
    display: flex; align-items: center; gap: 10px;
    padding: 8px 10px; border-radius: 8px;
    font-size: 12.5px; font-weight: 500;
    color: rgba(255,255,255,0.3);
    text-decoration: none;
    transition: background 0.12s, color 0.12s;
    letter-spacing: 0.005em;
  }
  .hdr-menu-link-icon {
    display: flex; align-items: center;
    opacity: 0.5; transition: opacity 0.12s; flex-shrink: 0;
  }
  .hdr-menu-link-label { flex: 1; }

  .hdr-menu-link:hover {
    background: rgba(255,255,255,0.04);
    color: rgba(255,255,255,0.65);
  }
  .hdr-menu-link:hover .hdr-menu-link-icon { opacity: 0.85; }

  .hdr-menu-link.is-active {
    background: rgba(108,63,200,0.1);
    color: #fff; font-weight: 600;
  }
  .hdr-menu-link.is-active .hdr-menu-link-icon { opacity: 1; color: #6C3FC8; }

  /* Lien IA (violet accent) */
  .hdr-menu-link-violet:not(.is-active) { color: rgba(167,139,250,0.5); }
  .hdr-menu-link-violet:not(.is-active):hover {
    background: rgba(108,63,200,0.07);
    color: #A78BFA;
  }
  .hdr-menu-link-violet:not(.is-active) .hdr-menu-link-icon { color: rgba(167,139,250,0.6); }

  /* Tag IA */
  .hdr-menu-link-tag {
    font-size: 8px; font-weight: 800;
    font-family: 'Orbitron', monospace;
    color: #A78BFA;
    background: rgba(108,63,200,0.12);
    border: 1px solid rgba(108,63,200,0.22);
    border-radius: 3px; padding: 1px 5px;
    letter-spacing: 0.08em; flex-shrink: 0;
  }

  /* Dot actif */
  .hdr-menu-active-dot {
    position: absolute; right: 10px; top: 50%;
    transform: translateY(-50%);
    width: 5px; height: 5px;
    background: #6C3FC8; border-radius: 50%;
    box-shadow: 0 0 6px rgba(108,63,200,0.8);
    flex-shrink: 0;
  }

  /* Footer logout */
  .hdr-menu-footer { padding: 4px 6px 6px; }
  .hdr-menu-logout {
    display: flex; align-items: center; gap: 10px;
    width: 100%; padding: 9px 10px;
    background: transparent; border: none;
    border-radius: 8px;
    font-size: 12.5px; font-weight: 500;
    font-family: 'Bricolage Grotesque', sans-serif;
    color: rgba(249,115,22,0.4);
    cursor: pointer; letter-spacing: 0.01em;
    transition: background 0.12s, color 0.12s;
    text-align: left;
  }
  .hdr-menu-logout:hover {
    background: rgba(249,115,22,0.05);
    color: rgba(249,115,22,0.85);
  }

  /* ── Unauthenticated ──────────────────────────────────────── */
  .hdr-link-plain {
    font-size: 12px; font-weight: 500;
    color: rgba(255,255,255,0.3);
    text-decoration: none; transition: color 0.15s;
  }
  .hdr-link-plain:hover { color: rgba(255,255,255,0.65); }
  .hdr-cta {
    padding: 5px 14px;
    background: rgba(108,63,200,0.1);
    border: 1px solid rgba(108,63,200,0.26);
    border-radius: 6px; font-size: 12px; font-weight: 600;
    color: #A78BFA; text-decoration: none; transition: all 0.15s;
  }
  .hdr-cta:hover {
    background: rgba(108,63,200,0.18);
    border-color: rgba(108,63,200,0.45); color: #C4B5FD;
  }

  /* ── Shimmer line ─────────────────────────────────────────── */
  .hdr-line { height: 1px; background: rgba(255,255,255,0.06); }

  /* ── Responsive ───────────────────────────────────────────── */
  @media (max-width: 1024px) {
    .hdr-nav { display: none; }
    .hdr-sep { display: none; }
  }
  @media (max-width: 640px) {
    .hdr-in        { padding: 0 16px; height: 50px; }
    .hdr-logo      { margin-right: 0; gap: 7px; }
    .hdr-logo-img  { height: 24px; }
    .hdr-logo-text { font-size: 14px; letter-spacing: 0.08em; }
    .hdr-actions   { gap: 6px; }

    .hdr-menu {
      top: 58px !important;
      right: 16px !important;
      left: 16px;
      width: auto;
      max-height: calc(100dvh - 74px);
      overflow-y: scroll;
      -webkit-overflow-scrolling: touch;
      overscroll-behavior: contain;
      border-radius: 16px;
    }
    .hdr-menu::-webkit-scrollbar { display: none; }
  }
`