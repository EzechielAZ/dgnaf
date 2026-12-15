// ========== BOTTOM NAV — Institutional Modern (Light) ==========

import { NavLink } from 'react-router-dom'
import { useAuth } from '../../../features/auth/hooks/useAuth'

const NAV_ITEMS = [
  {
    to: '/dashboard',
    label: 'Accueil',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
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
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>
        <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
      </svg>
    ),
  },
  {
    to: '/parrainage',
    label: 'Réseau',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/>
        <circle cx="9" cy="7" r="4"/>
        <path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/>
      </svg>
    ),
  },
  {
    to: '/missions',
    label: 'Missions',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="6"  y1="20" x2="6"  y2="14"/>
        <line x1="12" y1="20" x2="12" y2="8"/>
        <line x1="18" y1="20" x2="18" y2="4"/>
      </svg>
    ),
  },
  {
    to: '/gains',
    label: 'Gains',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="12" y1="1" x2="12" y2="23"/>
        <path d="M17 5H9.5a3.5 3.5 0 100 7h5a3.5 3.5 0 110 7H6"/>
      </svg>
    ),
  },
]

// ─── Label découpé en lettres animables ──────────────────────────────────────
const AnimatedLabel = ({ text }) => {
  const chars = Array.from(text)
  return (
    <span className="bn-label" aria-label={text}>
      {chars.map((char, i) => (
        <span
          key={i}
          className="bn-char"
          style={{ animationDelay: `${i * 10}ms` }}
          aria-hidden="true"
        >
          {char === ' ' ? '\u00A0' : char}
        </span>
      ))}
    </span>
  )
}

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
                <AnimatedLabel text={label} />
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
  /* ── Reveal par lettre : sweep ultra-rapide, coordonné ── */
  @keyframes bn-letter-reveal {
    from {
      opacity: 0;
      transform: translateY(2px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  .bn-root {
    position: fixed;
    bottom: 0; left: 0; right: 0;
    z-index: var(--z-nav);
    background: rgba(255, 255, 255, 0.92);
    backdrop-filter: saturate(180%) blur(20px);
    -webkit-backdrop-filter: saturate(180%) blur(20px);
    border-top: 1px solid var(--border-default);
    box-shadow: var(--shadow-top);
    display: flex;
    justify-content: space-around;
    align-items: center;
    padding: 8px 8px calc(8px + env(safe-area-inset-bottom));
    font-family: var(--font-sans);
  }

  .bn-item {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    flex: 1;
    max-width: 76px;
    padding: 8px 8px 10px;
    border-radius: var(--radius-md);
    text-decoration: none;
    color: var(--text-secondary);
    transition: color var(--duration-fast) var(--ease-out),
                background-color var(--duration-fast) var(--ease-out);
  }

  .bn-item .bn-icon {
    color: var(--text-secondary);
    transition: color var(--duration-fast) var(--ease-out);
  }

  .bn-item .bn-label {
    color: var(--text-secondary);
    transition: color var(--duration-fast) var(--ease-out);
  }

  .bn-item:hover {
    background: var(--surface-2);
  }
  .bn-item:hover,
  .bn-item:hover .bn-icon,
  .bn-item:hover .bn-label {
    color: var(--text-primary);
  }

  /* ── Item actif ── */
  .bn-active,
  .bn-active .bn-icon {
    color: var(--brand-violet);
  }
  .bn-active .bn-label {
    color: var(--text-strong);
    font-weight: var(--weight-bold);
  }
  .bn-active:hover {
    background: var(--brand-violet-soft);
  }
  .bn-active:hover .bn-label { color: var(--text-strong); }

  .bn-icon {
    display: flex;
    align-items: center;
    justify-content: center;
  }

  /* ── Label & lettres ── */
  .bn-label {
    font-size: var(--text-xs);
    font-weight: var(--weight-semibold);
    font-family: var(--font-sans);
    letter-spacing: 0.01em;
    line-height: 1;
    white-space: nowrap;
    display: inline-flex;
  }

  .bn-char {
    display: inline-block;
    will-change: opacity, transform;
    /* état par défaut : visible (inactif, ou après anim) */
    opacity: 1;
  }

  /* L'animation ne se déclenche QUE quand le parent devient actif */
  .bn-active .bn-char {
    animation: bn-letter-reveal 170ms var(--ease-out) both;
  }

  .bn-pip {
    position: absolute;
    top: 0; left: 50%;
    transform: translateX(-50%);
    width: 22px; height: 2.5px;
    background: var(--brand-violet);
    border-radius: 0 0 var(--radius-xs) var(--radius-xs);
  }

  @media (min-width: 769px) {
    .bn-root { display: none; }
  }

  @media (max-width: 768px) {
    main, .main-content, .d-main, .vp-main, .cp-main {
      padding-bottom: calc(76px + env(safe-area-inset-bottom)) !important;
    }
  }

  /* Respect de la préférence système */
  @media (prefers-reduced-motion: reduce) {
    .bn-active .bn-char { animation: none; }
  }
`