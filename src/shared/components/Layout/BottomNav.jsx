// ========== BOTTOM NAV — Design system Dashboard ==========

import { NavLink } from 'react-router-dom'
import { useAuth } from '../../../features/auth/hooks/useAuth'

const NAV_ITEMS = [
  {
    to: '/dashboard',
    label: 'Dashboard',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <rect x="3" y="3" width="7" height="7" rx="1.5"/>
        <rect x="14" y="3" width="7" height="7" rx="1.5"/>
        <rect x="3" y="14" width="7" height="7" rx="1.5"/>
        <rect x="14" y="14" width="7" height="7" rx="1.5"/>
      </svg>
    ),
  },
  {
  to: '/marketing',
  label: 'Ressources',
  icon: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
    </svg>
  ),
    },
  {
    to: '/boutique',
    label: 'Boutique',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4zM3 6h18"/>
        <path d="M16 10a4 4 0 01-8 0"/>
      </svg>
    ),
  },
  {
    to: '/parrainage',
    label: 'Parrainage',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/>
        <circle cx="9" cy="7" r="4"/>
        <path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/>
      </svg>
    ),
  },
  {
    to: '/commissions',
    label: 'Gains',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <line x1="12" y1="1" x2="12" y2="23"/>
        <path d="M17 5H9.5a3.5 3.5 0 100 7h5a3.5 3.5 0 110 7H6"/>
      </svg>
    ),
  },
]

export default function BottomNav() {
  const { isAuthenticated } = useAuth()
  if (!isAuthenticated) return null

  return (
    <>
      <style>{CSS}</style>
      <nav className="bn-root">
        {NAV_ITEMS.map(({ to, label, icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => `bn-item${isActive ? ' bn-active' : ''}`}
          >
            {({ isActive }) => (
              <>
                <span className="bn-icon">{icon}</span>
                <span className="bn-label">{label}</span>
                {isActive && <span className="bn-pip" />}
              </>
            )}
          </NavLink>
        ))}
      </nav>
    </>
  )
}

const CSS = `
  @keyframes bn-pulse { 0%,100%{opacity:1} 50%{opacity:.3} }

  .bn-root {
    position: fixed;
    bottom: 0; left: 0; right: 0;
    z-index: 200;
    background: rgba(8,6,16,0.97);
    backdrop-filter: blur(28px);
    -webkit-backdrop-filter: blur(28px);
    border-top: 1px solid rgba(255,255,255,0.07);
    display: flex;
    justify-content: space-around;
    align-items: center;
    padding: 8px 8px calc(8px + env(safe-area-inset-bottom));
    font-family: 'Bricolage Grotesque', sans-serif;
  }

  .bn-item {
    position: relative;
    display: flex; flex-direction: column;
    align-items: center; gap: 4px;
    flex: 1; max-width: 72px;
    padding: 6px 8px;
    border-radius: 10px;
    text-decoration: none;
    color: rgba(255,255,255,0.22);
    transition: color 0.15s, background 0.15s;
  }

  .bn-item:hover {
    color: rgba(255,255,255,0.5);
    background: rgba(255,255,255,0.04);
  }

  /* Actif */
  .bn-active {
    color: #fff;
    background: rgba(108,63,200,0.1);
  }

  .bn-active .bn-icon {
    color: #6C3FC8;
  }

  /* Icon */
  .bn-icon {
    display: flex; align-items: center; justify-content: center;
    transition: color 0.15s;
  }

  /* Label */
  .bn-label {
    font-size: 9.5px; font-weight: 600;
    font-family: 'Space Mono', monospace;
    letter-spacing: 0.04em;
    line-height: 1;
    white-space: nowrap;
  }

  /* Pip actif — même mécanique que le header */
  .bn-pip {
    position: absolute;
    top: 0; left: 50%;
    transform: translateX(-50%);
    width: 14px; height: 2px;
    background: linear-gradient(90deg, #6C3FC8, #2B6FE8);
    border-radius: 0 0 2px 2px;
  }

  /* Desktop — caché */
  @media (min-width: 769px) {
    .bn-root { display: none; }
  }

  /* Padding bottom du contenu pour ne pas être masqué */
  @media (max-width: 768px) {
    main, .main-content, .d-main, .vp-main, .cp-main {
      padding-bottom: calc(72px + env(safe-area-inset-bottom)) !important;
    }
  }
`