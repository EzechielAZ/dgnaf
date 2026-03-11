// ========== HEADER — Design system Dashboard ==========
// Hiérarchie : Logo ←→ Nav (centre) ←→ [Notif · Status · Logout]
// Dépendances : react-router-dom · useAuthContext

import { useState } from 'react'
import { useNavigate, useLocation, Link } from 'react-router-dom'
import { useAuthContext } from '../../contexts/AuthContext'

const NAV_LINKS = [
  {
    to: '/dashboard',
    label: 'Dashboard',
    icon: (
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
        <rect x="3" y="3" width="7" height="7" rx="1.5"/>
        <rect x="14" y="3" width="7" height="7" rx="1.5"/>
        <rect x="3" y="14" width="7" height="7" rx="1.5"/>
        <rect x="14" y="14" width="7" height="7" rx="1.5"/>
      </svg>
    ),
  },
  {
    to: '/videos',
    label: 'Vidéos',
    icon: (
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
        <polygon points="5 3 19 12 5 21 5 3"/>
      </svg>
    ),
  },
  {
    to: '/boutique',
    label: 'Boutique',
    icon: (
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
        <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4zM3 6h18"/>
        <path d="M16 10a4 4 0 01-8 0"/>
      </svg>
    ),
  },
  {
    to: '/parrainage',
    label: 'Parrainage',
    icon: (
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
        <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/>
        <circle cx="9" cy="7" r="4"/>
        <path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/>
      </svg>
    ),
  },
  {
    to: '/commissions',
    label: 'Commissions',
    icon: (
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
        <line x1="12" y1="1" x2="12" y2="23"/>
        <path d="M17 5H9.5a3.5 3.5 0 100 7h5a3.5 3.5 0 110 7H6"/>
      </svg>
    ),
  },
]

export default function Header() {
  const { isAuthenticated, user, logout } = useAuthContext()
  const navigate  = useNavigate()
  const location  = useLocation()
  const [notifOpen, setNotifOpen] = useState(false)

  const handleLogout = async () => { await logout(); navigate('/') }
  const isActive = (path) => location.pathname === path

  const displayName = user?.user_metadata?.nom_complet?.split(' ')[0] || user?.email

  return (
    <>
      <style>{CSS}</style>
      <header className="hdr">
        <div className="hdr-in">

          {/* ══ ZONE 1 — Identité ══════════════════════════════ */}
          <Link to="/" className="hdr-logo">
            <div className="hdr-logo-mark">
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                <path d="M8 1L15 5V11L8 15L1 11V5L8 1Z" fill="url(#hdr-lg)"/>
                <defs>
                  <linearGradient id="hdr-lg" x1="1" y1="1" x2="15" y2="15">
                    <stop stopColor="#6C3FC8"/><stop offset="1" stopColor="#2B6FE8"/>
                  </linearGradient>
                </defs>
              </svg>
            </div>
            <span className="hdr-logo-text">DGNAF<span className="hdr-logo-dot">.</span></span>
          </Link>

          {/* ══ ZONE 2 — Navigation (authenticated) ═══════════ */}
          {isAuthenticated && (
            <nav className="hdr-nav" role="navigation">
              {NAV_LINKS.map(({ to, label, icon }) => {
                const active = isActive(to)
                return (
                  <Link key={to} to={to} className={`hdr-nav-item${active ? ' is-active' : ''}`}>
                    <span className="hdr-nav-icon">{icon}</span>
                    <span className="hdr-nav-label">{label}</span>
                    {active && <span className="hdr-nav-pip" />}
                  </Link>
                )
              })}
            </nav>
          )}

          {/* ══ ZONE 3 — Contexte utilisateur ═════════════════ */}
          <div className="hdr-actions">
            {isAuthenticated ? (
              <>
                {/* ChatBot */}
                <button className="hdr-chatbot" title="Assistant IA">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <rect x="3" y="3" width="18" height="13" rx="3"/>
                    <path d="M8 16v3l4-3"/>
                    <circle cx="8.5" cy="9.5" r="1" fill="currentColor" stroke="none"/>
                    <circle cx="12" cy="9.5" r="1" fill="currentColor" stroke="none"/>
                    <circle cx="15.5" cy="9.5" r="1" fill="currentColor" stroke="none"/>
                  </svg>
                  <span className="hdr-chatbot-label">IA</span>
                  <span className="hdr-chatbot-dot" />
                </button>

                {/* Notif */}
                <div className="hdr-notif-wrap">
                  <button
                    className="hdr-notif-btn"
                    onClick={() => setNotifOpen(o => !o)}
                    title="Notifications"
                  >
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/>
                      <path d="M13.73 21a2 2 0 01-3.46 0"/>
                    </svg>
                    <span className="hdr-notif-dot" />
                  </button>
                  {notifOpen && (
                    <div className="hdr-notif-panel">
                      <div className="hdr-notif-head">
                        <span>Notifications</span>
                        <span className="hdr-notif-count">0</span>
                      </div>
                      <div className="hdr-notif-empty">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4">
                          <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/>
                          <path d="M13.73 21a2 2 0 01-3.46 0"/>
                        </svg>
                        <p>Aucune notification</p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Divider */}
                <div className="hdr-sep" />

                {/* User info */}
                <div className="hdr-user">
                  <div className="hdr-user-meta">
                    <span className="hdr-user-name">{displayName}</span>
                    <span className="hdr-user-status">
                      <span className="hdr-status-dot" />
                      En ligne
                    </span>
                  </div>
                </div>

                {/* Logout */}
                <button className="hdr-logout" onClick={handleLogout} title="Déconnexion">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                    <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"/>
                  </svg>
                  <span className="hdr-logout-label">Sortir</span>
                </button>
              </>
            ) : (
              <>
                <Link to="/login"    className="hdr-link-plain">Connexion</Link>
                <Link to="/register" className="hdr-cta">Inscription</Link>
              </>
            )}
          </div>

        </div>

        {/* Shimmer underline */}
        <div className="hdr-line" />

        {/* Mobile nav */}
        {isAuthenticated && (
          <div className="hdr-mobile-nav">
            {NAV_LINKS.map(({ to, label, icon }) => (
              <Link key={to} to={to} className={`hdr-mobile-item${isActive(to) ? ' is-active' : ''}`}>
                {icon}
                <span>{label}</span>
              </Link>
            ))}
          </div>
        )}
      </header>
    </>
  )
}

const CSS = `

  @keyframes hdr-shimmer { from{background-position:-200% 0} to{background-position:200% 0} }
  @keyframes hdr-pulse   { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:.25;transform:scale(.5)} }

  /* ─────────────────────────────────────────────
     BASE
  ───────────────────────────────────────────── */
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
    display: grid;
    grid-template-columns: auto 1fr auto;
    align-items: center;
    gap: 0;
  }

  /* ─────────────────────────────────────────────
     ZONE 1 — LOGO
     Poids fort, ancre visuelle
  ───────────────────────────────────────────── */
  .hdr-logo {
    display: flex; align-items: center; gap: 9px;
    text-decoration: none; flex-shrink: 0;
    margin-right: 32px;
  }

  .hdr-logo-mark {
    width: 30px; height: 30px;
    background: rgba(108,63,200,0.1);
    border: 1px solid rgba(108,63,200,0.22);
    border-radius: 7px;
    display: flex; align-items: center; justify-content: center;
    transition: border-color 0.2s, box-shadow 0.2s;
  }
  .hdr-logo:hover .hdr-logo-mark {
    border-color: rgba(108,63,200,0.5);
    box-shadow: 0 0 12px rgba(108,63,200,0.12);
  }

  .hdr-logo-text {
    font-size: 18px; font-weight: 800;
    font-family: 'Orbitron', monospace;
    color: #fff; letter-spacing: 0.1em;
    text-transform: uppercase;
  }
  .hdr-logo-dot { color: #F97316; }

  /* ─────────────────────────────────────────────
     ZONE 2 — NAV
     Poids moyen, centré, discret au repos
  ───────────────────────────────────────────── */
  .hdr-nav {
    display: flex; align-items: center;
    justify-content: center;
    gap: 2px;
  }

  .hdr-nav-item {
    position: relative;
    display: inline-flex; align-items: center; gap: 6px;
    padding: 5px 11px;
    border-radius: 7px;
    font-size: 12px; font-weight: 500;
    color: rgba(255,255,255,0.26);
    text-decoration: none;
    letter-spacing: 0.005em;
    transition: color 0.15s, background 0.15s;
    white-space: nowrap;
  }

  /* Icon — encore plus atténué que le texte */
  .hdr-nav-icon {
    display: flex; align-items: center;
    opacity: 0.6;
    transition: opacity 0.15s;
    flex-shrink: 0;
  }

  .hdr-nav-item:hover {
    color: rgba(255,255,255,0.56);
    background: rgba(255,255,255,0.04);
  }
  .hdr-nav-item:hover .hdr-nav-icon { opacity: 0.85; }

  /* Actif : couleur pleine + icône allumée + background teinté */
  .hdr-nav-item.is-active {
    color: #fff;
    background: rgba(108,63,200,0.1);
    font-weight: 600;
  }
  .hdr-nav-item.is-active .hdr-nav-icon {
    opacity: 1;
    color: #6C3FC8;
  }

  /* Pip sous le label actif */
  .hdr-nav-pip {
    position: absolute;
    bottom: -1px; left: 50%;
    transform: translateX(-50%);
    width: 16px; height: 2px;
    background: linear-gradient(90deg, #6C3FC8, #2B6FE8);
    border-radius: 2px 2px 0 0;
    opacity: 0.8;
  }

  /* ─────────────────────────────────────────────
     ZONE 3 — ACTIONS
     Poids faible (contexte), à droite
  ───────────────────────────────────────────── */
  .hdr-actions {
    display: flex; align-items: center;
    gap: 8px;
    margin-left: 24px;
  }

  /* — ChatBot ————————————————————————————————— */
  .hdr-chatbot {
    position: relative;
    display: inline-flex; align-items: center; gap: 5px;
    height: 32px; padding: 0 10px;
    background: rgba(108,63,200,0.08);
    border: 1px solid rgba(108,63,200,0.2);
    border-radius: 8px;
    color: rgba(108,63,200,0.7);
    cursor: pointer;
    transition: all 0.15s;
    font-family: 'Orbitron', monospace;
    font-size: 8.5px; font-weight: 700;
    letter-spacing: 0.12em;
  }
  .hdr-chatbot:hover {
    background: rgba(108,63,200,0.14);
    border-color: rgba(108,63,200,0.38);
    color: #A78BFA;
    box-shadow: 0 0 12px rgba(108,63,200,0.1);
  }

  .hdr-chatbot-label { color: inherit; }

  /* Petit point vert pulsé — indique que le bot est actif */
  .hdr-chatbot-dot {
    position: absolute; top: 5px; right: 5px;
    width: 4px; height: 4px;
    background: #4ADE80; border-radius: 50%;
    box-shadow: 0 0 4px rgba(74,222,128,0.9);
    animation: hdr-pulse 2.5s ease infinite;
  }

  /* — Notif ——————————————————————————————————— */
  .hdr-notif-wrap { position: relative; }

  .hdr-notif-btn {
    position: relative;
    width: 32px; height: 32px;
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 8px;
    display: flex; align-items: center; justify-content: center;
    color: rgba(255,255,255,0.28);
    cursor: pointer;
    transition: all 0.15s;
  }
  .hdr-notif-btn:hover {
    background: rgba(255,255,255,0.06);
    color: rgba(255,255,255,0.6);
    border-color: rgba(255,255,255,0.12);
  }

  /* Badge rouge */
  .hdr-notif-dot {
    position: absolute; top: 6px; right: 6px;
    width: 5px; height: 5px;
    background: #F97316; border-radius: 50%;
    box-shadow: 0 0 5px rgba(249,115,22,0.8);
    animation: hdr-pulse 2s ease infinite;
  }

  /* Dropdown panel */
  .hdr-notif-panel {
    position: absolute; top: calc(100% + 8px); right: 0;
    width: 240px;
    background: #0E0B1E;
    border: 1px solid rgba(255,255,255,0.08);
    border-radius: 10px;
    overflow: hidden;
    z-index: 300;
    box-shadow: 0 12px 40px rgba(0,0,0,0.5);
  }

  .hdr-notif-head {
    display: flex; align-items: center; justify-content: space-between;
    padding: 12px 14px;
    border-bottom: 1px solid rgba(255,255,255,0.05);
    font-size: 11px; font-weight: 700;
    color: rgba(255,255,255,0.55);
    letter-spacing: 0.06em; text-transform: uppercase;
  }

  .hdr-notif-count {
    font-family: 'Space Mono', monospace;
    font-size: 9px;
    background: rgba(255,255,255,0.06);
    border: 1px solid rgba(255,255,255,0.08);
    border-radius: 4px;
    padding: 2px 6px;
    color: rgba(255,255,255,0.25);
  }

  .hdr-notif-empty {
    padding: 24px 14px;
    display: flex; flex-direction: column;
    align-items: center; gap: 8px;
    color: rgba(255,255,255,0.14);
    font-size: 11px;
  }

  /* — Séparateur vertical ————————————————————— */
  .hdr-sep {
    width: 1px; height: 20px;
    background: rgba(255,255,255,0.08);
    flex-shrink: 0;
    margin: 0 2px;
  }

  /* — Bloc utilisateur ————————————————————————
     Deux lignes : nom (fort) + statut (faible)
  ────────────────────────────────────────────── */
  .hdr-user { display: flex; align-items: center; gap: 8px; }

  .hdr-user-meta {
    display: flex; flex-direction: column;
    align-items: flex-end; gap: 1px;
  }

  .hdr-user-name {
    font-size: 10.5px; font-weight: 600;
    font-family: 'Orbitron', monospace;
    color: rgba(255,255,255,0.75);
    letter-spacing: 0.08em;
    line-height: 1;
    max-width: 110px;
    overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
    text-transform: uppercase;
  }

  .hdr-user-status {
    display: flex; align-items: center; gap: 4px;
    font-size: 9.5px; font-weight: 400;
    font-family: 'Space Mono', monospace;
    color: rgba(255,255,255,0.2);
    letter-spacing: 0.03em;
    line-height: 1;
  }

  .hdr-status-dot {
    width: 5px; height: 5px;
    background: #22C55E; border-radius: 50%;
    box-shadow: 0 0 5px rgba(34,197,94,0.8);
    animation: hdr-pulse 2.2s ease infinite;
    flex-shrink: 0;
  }

  /* — Bouton logout ——————————————————————————— */
  .hdr-logout {
    display: flex; align-items: center; gap: 5px;
    padding: 5px 10px;
    background: transparent;
    border: 1px solid rgba(249,115,22,0.15);
    border-radius: 6px;
    color: rgba(249,115,22,0.5);
    font-size: 11px; font-weight: 500;
    font-family: 'Bricolage Grotesque', sans-serif;
    cursor: pointer; letter-spacing: 0.01em;
    transition: all 0.15s;
    white-space: nowrap;
  }
  .hdr-logout:hover {
    background: rgba(249,115,22,0.07);
    border-color: rgba(249,115,22,0.3);
    color: rgba(249,115,22,0.85);
  }

  /* — Unauthenticated ————————————————————————— */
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
    border-radius: 6px;
    font-size: 12px; font-weight: 600;
    color: #A78BFA; text-decoration: none;
    transition: all 0.15s;
  }
  .hdr-cta:hover {
    background: rgba(108,63,200,0.18);
    border-color: rgba(108,63,200,0.45);
    color: #C4B5FD;
  }

  /* — Shimmer line ————————————————————————————— */
  .hdr-line {
    height: 1px;
    background: linear-gradient(
      90deg,
      transparent 0%,
      rgba(108,63,200,0.45) 25%,
      rgba(43,111,232,0.45) 50%,
      rgba(249,115,22,0.25) 78%,
      transparent 100%
    );
    background-size: 200% 100%;
    animation: hdr-shimmer 6s linear infinite;
  }

  /* ─────────────────────────────────────────────
     MOBILE NAV
  ───────────────────────────────────────────── */
  .hdr-mobile-nav {
    display: none;
    padding: 8px 12px 10px;
    gap: 5px; flex-wrap: wrap;
    border-top: 1px solid rgba(255,255,255,0.04);
  }

  .hdr-mobile-item {
    display: inline-flex; align-items: center; gap: 5px;
    padding: 5px 10px;
    border-radius: 6px;
    font-size: 11.5px; font-weight: 500;
    color: rgba(255,255,255,0.28);
    text-decoration: none;
    background: rgba(255,255,255,0.02);
    border: 1px solid rgba(255,255,255,0.05);
    transition: all 0.15s;
  }
  .hdr-mobile-item:hover { color: rgba(255,255,255,0.6); background: rgba(255,255,255,0.05); }
  .hdr-mobile-item.is-active {
    color: #fff;
    background: rgba(108,63,200,0.1);
    border-color: rgba(108,63,200,0.22);
  }

  /* ─────────────────────────────────────────────
     RESPONSIVE
  ───────────────────────────────────────────── */
  @media (max-width: 1024px) {
    .hdr-nav       { display: none; }
    .hdr-in        { grid-template-columns: auto auto; }
    .hdr-user-name { display: none; }
    .hdr-user-status { display: none; }
    .hdr-sep       { display: none; }
  }

  @media (max-width: 768px) {
    .hdr-mobile-nav { display: none; }
    .hdr-in         { padding: 0 16px; }
  }

  @media (max-width: 480px) {
    .hdr-logout-label { display: none; }
    .hdr-logout       { padding: 6px 8px; border-radius: 7px; }
  }
`