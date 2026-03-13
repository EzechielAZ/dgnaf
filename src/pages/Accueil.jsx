// ========== ACCUEIL PAGE — LUXURY EDITORIAL DARK ==========
// Palette: Violet #6C3FC8 · Bleu #2B6FE8 · Orange #F97316
// Typo: Cormorant Garamond (display) + Jost (body)

import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuthContext } from '../shared/contexts/AuthContext'

export default function Accueil() {
  const { isAuthenticated } = useAuthContext()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setTimeout(() => setMounted(true), 50)
  }, [])

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,600&family=Jost:wght@300;400;500;600&display=swap');

        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        :root {
          --violet: #6C3FC8;
          --blue: #2B6FE8;
          --orange: #F97316;
          --bg: #080612;
          --surface: rgba(255,255,255,0.032);
          --border: rgba(255,255,255,0.07);
          --text: #F0EDF8;
          --muted: rgba(240,237,248,0.38);
          --dimmed: rgba(240,237,248,0.18);
        }

        .ac {
          font-family: 'Jost', sans-serif;
          background: var(--bg);
          color: var(--text);
          min-height: 100svh;
          overflow-x: hidden;
          position: relative;
        }

        /* ── Noise grain ── */
        .ac::before {
          content: '';
          position: fixed;
          inset: 0;
          background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.04'/%3E%3C/svg%3E");
          background-size: 160px;
          pointer-events: none;
          z-index: 0;
          opacity: 0.55;
        }

        /* ── Glows ── */
        .glow-a {
          position: fixed; top: -200px; left: -120px;
          width: 600px; height: 600px;
          background: radial-gradient(ellipse, rgba(108,63,200,0.12) 0%, transparent 68%);
          pointer-events: none; z-index: 0;
        }
        .glow-b {
          position: fixed; bottom: -160px; right: -100px;
          width: 500px; height: 500px;
          background: radial-gradient(ellipse, rgba(249,115,22,0.07) 0%, transparent 68%);
          pointer-events: none; z-index: 0;
        }
        .glow-c {
          position: fixed; top: 40%; left: 55%;
          width: 400px; height: 400px;
          background: radial-gradient(ellipse, rgba(43,111,232,0.05) 0%, transparent 68%);
          pointer-events: none; z-index: 0;
        }

        /* ── Page wrapper ── */
        .ac-inner { position: relative; z-index: 1; }

        /* ══════════════════════════════
           NAV
        ══════════════════════════════ */
        .ac-nav {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 22px 56px;
          border-bottom: 1px solid var(--border);
        }

        .nav-logo {
          font-family: 'Cormorant Garamond', serif;
          font-size: 22px;
          font-weight: 600;
          letter-spacing: 0.06em;
          color: var(--text);
          text-decoration: none;
        }

        .nav-logo span {
          background: linear-gradient(125deg, #C084FC 0%, #F97316 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .nav-links {
          display: flex;
          gap: 28px;
          align-items: center;
        }

        .nav-link {
          font-size: 12px;
          font-weight: 500;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          color: var(--dimmed);
          text-decoration: none;
          transition: color 0.2s;
        }

        .nav-link:hover { color: var(--text); }

        .nav-cta {
          padding: 9px 22px;
          border: 1px solid rgba(108,63,200,0.4);
          border-radius: 7px;
          font-size: 12px;
          font-weight: 600;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: rgba(167,139,250,0.9);
          background: rgba(108,63,200,0.08);
          text-decoration: none;
          transition: all 0.2s;
        }

        .nav-cta:hover {
          background: rgba(108,63,200,0.18);
          border-color: rgba(108,63,200,0.7);
        }

        /* ══════════════════════════════
           HERO
        ══════════════════════════════ */
        .hero {
          display: grid;
          grid-template-columns: 1fr 420px;
          gap: 60px;
          align-items: center;
          padding: 90px 56px 80px;
          max-width: 1200px;
          margin: 0 auto;
        }

        .hero-eyebrow {
          font-size: 10.5px;
          font-weight: 600;
          letter-spacing: 0.22em;
          text-transform: uppercase;
          color: var(--dimmed);
          margin-bottom: 28px;
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .blink {
          width: 5px; height: 5px;
          background: var(--orange);
          border-radius: 50%;
          animation: blink 2.5s ease-in-out infinite;
          flex-shrink: 0;
        }

        @keyframes blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.3; }
        }

        .hero h1 {
          font-family: 'Cormorant Garamond', serif;
          font-size: clamp(48px, 5.5vw, 76px);
          font-weight: 500;
          line-height: 1.03;
          letter-spacing: -0.015em;
          color: var(--text);
          margin-bottom: 24px;
        }

        .hero h1 em {
          font-style: italic;
          background: linear-gradient(125deg, #C084FC 0%, #F97316 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .hero-rule {
          width: 36px; height: 1px;
          background: rgba(108,63,200,0.5);
          margin-bottom: 24px;
        }

        .hero-desc {
          font-size: 15px;
          font-weight: 300;
          color: var(--muted);
          line-height: 1.75;
          max-width: 460px;
          margin-bottom: 40px;
        }

        .hero-actions {
          display: flex;
          gap: 14px;
          flex-wrap: wrap;
        }

        /* ── Buttons ── */
        .btn-primary {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 14px 30px;
          background: linear-gradient(130deg, #6C3FC8 0%, #F97316 100%);
          border: none;
          border-radius: 10px;
          font-family: 'Jost', sans-serif;
          font-size: 13px;
          font-weight: 600;
          letter-spacing: 0.04em;
          color: #fff;
          cursor: pointer;
          text-decoration: none;
          position: relative;
          overflow: hidden;
          transition: transform 0.2s, box-shadow 0.3s;
        }

        .btn-primary::after {
          content: '';
          position: absolute; inset: 0;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.1), transparent);
          transform: translateX(-100%);
          transition: transform 0.6s ease;
        }
        .btn-primary:hover::after { transform: translateX(100%); }
        .btn-primary:hover {
          transform: translateY(-1px);
          box-shadow: 0 12px 36px rgba(108,63,200,0.35);
        }

        .btn-secondary {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 14px 28px;
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: 10px;
          font-family: 'Jost', sans-serif;
          font-size: 13px;
          font-weight: 500;
          color: var(--muted);
          cursor: pointer;
          text-decoration: none;
          transition: all 0.2s;
        }

        .btn-secondary:hover {
          background: rgba(255,255,255,0.06);
          border-color: rgba(255,255,255,0.12);
          color: var(--text);
        }

        /* ── Hero stats ── */
        .hero-stats {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .stat-card {
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: 14px;
          padding: 22px 24px;
          position: relative;
          overflow: hidden;
          transition: border-color 0.25s, transform 0.25s;
        }

        .stat-card::before {
          content: '';
          position: absolute;
          top: 0; left: 0; right: 0;
          height: 1px;
          background: linear-gradient(90deg, transparent, rgba(108,63,200,0.4), transparent);
        }

        .stat-card:hover {
          border-color: rgba(108,63,200,0.25);
          transform: translateX(4px);
        }

        .stat-n {
          font-family: 'Cormorant Garamond', serif;
          font-size: 38px;
          font-weight: 600;
          line-height: 1;
          margin-bottom: 4px;
          background: linear-gradient(125deg, #C084FC, #F97316);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .stat-l {
          font-size: 11.5px;
          font-weight: 300;
          color: var(--dimmed);
          letter-spacing: 0.04em;
        }

        .stat-accent {
          position: absolute;
          right: 20px; top: 50%;
          transform: translateY(-50%);
          opacity: 0.04;
          font-size: 64px;
          pointer-events: none;
        }

        /* ══════════════════════════════
           FEATURES
        ══════════════════════════════ */
        .features {
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 56px 100px;
        }

        .divider {
          width: 100%; height: 1px;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.06), transparent);
          margin-bottom: 80px;
        }

        .feat-header {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          margin-bottom: 48px;
        }

        .feat-eyebrow {
          font-size: 10.5px;
          font-weight: 600;
          letter-spacing: 0.22em;
          text-transform: uppercase;
          color: var(--dimmed);
          margin-bottom: 10px;
        }

        .feat-title {
          font-family: 'Cormorant Garamond', serif;
          font-size: 38px;
          font-weight: 500;
          color: var(--text);
          line-height: 1.1;
        }

        .feat-title em {
          font-style: italic;
          color: rgba(167,139,250,0.85);
        }

        .feat-vr {
          width: 1px; height: 56px;
          background: linear-gradient(to bottom, transparent, rgba(255,255,255,0.12), transparent);
        }

        .feat-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 20px;
        }

        .feat-card {
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: 16px;
          padding: 32px 28px;
          position: relative;
          overflow: hidden;
          transition: all 0.3s;
        }

        .feat-card::after {
          content: '';
          position: absolute;
          bottom: 0; left: 0; right: 0;
          height: 2px;
          opacity: 0;
          transition: opacity 0.3s;
        }

        .feat-card-violet::after { background: linear-gradient(90deg, #6C3FC8, #A78BFA); }
        .feat-card-blue::after   { background: linear-gradient(90deg, #2B6FE8, #60A5FA); }
        .feat-card-orange::after { background: linear-gradient(90deg, #F97316, #FDBA74); }

        .feat-card:hover {
          border-color: rgba(255,255,255,0.1);
          transform: translateY(-4px);
        }

        .feat-card:hover::after { opacity: 1; }

        .feat-icon {
          width: 48px; height: 48px;
          border-radius: 12px;
          display: grid;
          place-items: center;
          margin-bottom: 22px;
          font-size: 20px;
        }

        .feat-icon-violet { background: rgba(108,63,200,0.12); border: 1px solid rgba(108,63,200,0.2); }
        .feat-icon-blue   { background: rgba(43,111,232,0.12);  border: 1px solid rgba(43,111,232,0.2); }
        .feat-icon-orange { background: rgba(249,115,22,0.12);  border: 1px solid rgba(249,115,22,0.2); }

        .feat-num {
          position: absolute;
          top: 20px; right: 22px;
          font-family: 'Cormorant Garamond', serif;
          font-size: 52px;
          font-weight: 600;
          color: rgba(255,255,255,0.025);
          line-height: 1;
          pointer-events: none;
        }

        .feat-name {
          font-family: 'Cormorant Garamond', serif;
          font-size: 22px;
          font-weight: 600;
          color: var(--text);
          margin-bottom: 10px;
        }

        .feat-desc {
          font-size: 13px;
          font-weight: 300;
          color: var(--muted);
          line-height: 1.7;
        }

        .feat-tag {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          margin-top: 20px;
          padding: 5px 12px;
          border-radius: 100px;
          font-size: 10.5px;
          font-weight: 500;
          letter-spacing: 0.06em;
        }

        .feat-tag-violet { background: rgba(108,63,200,0.1); color: rgba(167,139,250,0.8); border: 1px solid rgba(108,63,200,0.18); }
        .feat-tag-blue   { background: rgba(43,111,232,0.1);  color: rgba(147,197,253,0.8); border: 1px solid rgba(43,111,232,0.18); }
        .feat-tag-orange { background: rgba(249,115,22,0.1);  color: rgba(253,186,116,0.8); border: 1px solid rgba(249,115,22,0.18); }

        /* Corner accents */
        .ca { position: absolute; width: 24px; height: 24px; opacity: 0.15; }
        .ca-tl { top: 16px; left: 16px; border-top: 1px solid var(--orange); border-left: 1px solid var(--orange); }
        .ca-br { bottom: 16px; right: 16px; border-bottom: 1px solid var(--violet); border-right: 1px solid var(--violet); }

        /* ── Footer ── */
        .ac-footer {
          border-top: 1px solid var(--border);
          padding: 28px 56px;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .foot-logo {
          font-family: 'Cormorant Garamond', serif;
          font-size: 16px;
          font-weight: 600;
          color: var(--dimmed);
        }

        .foot-legal {
          font-size: 11px;
          font-weight: 300;
          color: var(--dimmed);
          letter-spacing: 0.02em;
        }

        /* ── Fade-in ── */
        .fade-in {
          opacity: 0;
          transform: translateY(18px);
          transition: opacity 0.6s ease, transform 0.6s ease;
        }

        .fade-in.visible { opacity: 1; transform: translateY(0); }
        .d1 { transition-delay: 0.05s; }
        .d2 { transition-delay: 0.15s; }
        .d3 { transition-delay: 0.25s; }
        .d4 { transition-delay: 0.35s; }
        .d5 { transition-delay: 0.45s; }
        .d6 { transition-delay: 0.55s; }

        /* ══════════════════════════════
           MOBILE
        ══════════════════════════════ */
        @media (max-width: 900px) {
          .ac-nav { padding: 18px 24px; }
          .nav-links { display: none; }

          .hero {
            grid-template-columns: 1fr;
            padding: 48px 24px 40px;
            gap: 40px;
          }

          .hero-stats {
            flex-direction: row;
            flex-wrap: wrap;
          }

          .stat-card { flex: 1 1 140px; }

          .features { padding: 0 24px 60px; }
          .feat-grid { grid-template-columns: 1fr; }
          .feat-header { flex-direction: column; align-items: flex-start; gap: 16px; }
          .feat-vr { display: none; }

          .ac-footer { padding: 20px 24px; flex-direction: column; gap: 8px; text-align: center; }
        }
      `}</style>

      <div className="ac">
        <div className="glow-a" />
        <div className="glow-b" />
        <div className="glow-c" />

        <div className="ac-inner">

          {/* ── Nav ── */}
          <nav className={`ac-nav fade-in d1 ${mounted ? 'visible' : ''}`}>
            <Link to="/" className="nav-logo">DGN<span>AF</span></Link>
            <div className="nav-links">
              <a href="#" className="nav-link">Vidéos</a>
              <a href="#" className="nav-link">Parrainage</a>
              <a href="#" className="nav-link">Boutique</a>
              {isAuthenticated
                ? <Link to="/dashboard" className="nav-cta">Tableau de bord</Link>
                : <Link to="/login" className="nav-cta">Se connecter</Link>
              }
            </div>
          </nav>

          {/* ── Hero ── */}
          <section className="hero">
            <div className={`fade-in d2 ${mounted ? 'visible' : ''}`}>
              <div className="hero-eyebrow">
                <div className="blink" />
                <span>01 / La plateforme de récompenses</span>
              </div>
              <h1>
                Gagnez.<br />
                Parrainez.<br />
                <em>Prospérez.</em>
              </h1>
              <div className="hero-rule" />
              <p className="hero-desc">
                Rejoignez des milliers de membres actifs qui monétisent leur temps, développent leur réseau et découvrent des produits exclusifs.
              </p>
              <div className="hero-actions">
                {!isAuthenticated ? (
                  <>
                    <Link to="/register" className="btn-primary">
                      Rejoindre gratuitement
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M5 12h14M12 5l7 7-7 7"/>
                      </svg>
                    </Link>
                    <Link to="/login" className="btn-secondary">
                      Se connecter
                    </Link>
                  </>
                ) : (
                  <Link to="/dashboard" className="btn-primary">
                    Aller au tableau de bord
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M5 12h14M12 5l7 7-7 7"/>
                    </svg>
                  </Link>
                )}
              </div>
            </div>

            <div className={`hero-stats fade-in d3 ${mounted ? 'visible' : ''}`}>
              <div className="stat-card">
                <div className="stat-n">12 k+</div>
                <div className="stat-l">Membres actifs</div>
                <div className="stat-accent">◈</div>
              </div>
              <div className="stat-card">
                <div className="stat-n">3 M pts</div>
                <div className="stat-l">Points distribués</div>
                <div className="stat-accent">◈</div>
              </div>
              <div className="stat-card">
                <div className="stat-n">2 niv.</div>
                <div className="stat-l">De parrainage</div>
                <div className="stat-accent">◈</div>
              </div>
            </div>
          </section>

          {/* ── Divider ── */}
          <div className="divider" />

          {/* ── Features ── */}
          <section className="features">
            <div className={`feat-header fade-in d4 ${mounted ? 'visible' : ''}`}>
              <div>
                <div className="feat-eyebrow">02 / Ce que vous gagnez</div>
                <h2 className="feat-title">Trois façons de <em>prospérer</em></h2>
              </div>
              <div className="feat-vr" />
            </div>

            <div className="feat-grid">
              <div className={`feat-card feat-card-violet fade-in d4 ${mounted ? 'visible' : ''}`}>
                <div className="ca ca-tl" />
                <div className="feat-num">01</div>
                <div className="feat-icon feat-icon-violet">🎥</div>
                <h3 className="feat-name">Regardez des vidéos</h3>
                <p className="feat-desc">Accédez à notre catalogue de vidéos hebdomadaires et permanentes. Chaque visionnage vous rapporte des points convertibles.</p>
                <span className="feat-tag feat-tag-violet">Points instantanés</span>
              </div>

              <div className={`feat-card feat-card-blue fade-in d5 ${mounted ? 'visible' : ''}`}>
                <div className="ca ca-tl" />
                <div className="feat-num">02</div>
                <div className="feat-icon feat-icon-blue">👥</div>
                <h3 className="feat-name">Parrainez vos amis</h3>
                <p className="feat-desc">Invitez votre réseau et percevez des commissions sur deux niveaux. Plus votre communauté grandit, plus vos revenus augmentent.</p>
                <span className="feat-tag feat-tag-blue">2 niveaux actifs</span>
              </div>

              <div className={`feat-card feat-card-orange fade-in d6 ${mounted ? 'visible' : ''}`}>
                <div className="ca ca-br" />
                <div className="feat-num">03</div>
                <div className="feat-icon feat-icon-orange">🛒</div>
                <h3 className="feat-name">Achetez nos produits</h3>
                <p className="feat-desc">Explorez notre boutique exclusive et générez des commissions à chaque achat. Qualité premium, revenus récurrents.</p>
                <span className="feat-tag feat-tag-orange">Commissions directes</span>
              </div>
            </div>
          </section>

          {/* ── Footer ── */}
          <footer className="ac-footer">
            <div className="foot-logo">DGNAF — 2026</div>
            <div className="foot-legal">Tous droits réservés · Programme de récompenses</div>
          </footer>

        </div>
      </div>
    </>
  )
}