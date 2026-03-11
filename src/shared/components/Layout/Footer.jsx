import React from 'react'
import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=DM+Sans:wght@300;400;500&display=swap');

        .dg-footer {
          background: #040210;
          border-top: 1px solid rgba(124,58,237,0.1);
          font-family: 'DM Sans', sans-serif;
          position: relative;
          overflow: hidden;
        }
        .dg-footer::before {
          content: '';
          position: absolute;
          top: 0; left: 0;
          width: 100%; height: 1px;
          background: linear-gradient(90deg, transparent, rgba(124,58,237,0.4), rgba(249,115,22,0.25), transparent);
        }
        .dg-footer-inner {
          max-width: 1280px;
          margin: 0 auto;
          padding: 3.5rem 2rem 2rem;
          display: grid;
          grid-template-columns: 1.4fr 1fr 1fr;
          gap: 3rem;
        }
        .dg-footer-logo {
          display: flex;
          align-items: center;
          gap: 0.6rem;
          text-decoration: none;
          margin-bottom: 1rem;
        }
        .dg-footer-logo-mark {
          width: 32px;
          height: 32px;
          background: linear-gradient(135deg, #7c3aed, #f97316);
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 0.875rem;
          box-shadow: 0 0 16px rgba(124,58,237,0.4);
        }
        .dg-footer-logo-name {
          font-family: 'Syne', sans-serif;
          font-weight: 800;
          font-size: 1.2rem;
          letter-spacing: -0.03em;
          color: white;
        }
        .dg-footer-logo-name em {
          font-style: normal;
          background: linear-gradient(90deg, #a78bfa, #f97316);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .dg-footer-tagline {
          font-size: 0.875rem;
          color: rgba(255,255,255,0.35);
          line-height: 1.65;
          max-width: 240px;
          margin: 0;
        }
        .dg-footer-col-title {
          font-family: 'Syne', sans-serif;
          font-weight: 700;
          font-size: 0.8125rem;
          color: rgba(255,255,255,0.5);
          letter-spacing: 0.08em;
          text-transform: uppercase;
          margin: 0 0 1rem;
        }
        .dg-footer-links {
          list-style: none;
          padding: 0;
          margin: 0;
          display: flex;
          flex-direction: column;
          gap: 0.625rem;
        }
        .dg-footer-links a {
          font-size: 0.875rem;
          color: rgba(255,255,255,0.45);
          text-decoration: none;
          transition: color 0.2s;
          display: inline-flex;
          align-items: center;
          gap: 0.375rem;
        }
        .dg-footer-links a:hover { color: rgba(255,255,255,0.85); }
        .dg-footer-links a::before {
          content: '→';
          font-size: 0.75rem;
          color: rgba(124,58,237,0.5);
          transition: transform 0.2s;
        }
        .dg-footer-links a:hover::before { transform: translateX(2px); }
        .dg-footer-bottom {
          max-width: 1280px;
          margin: 0 auto;
          padding: 1.25rem 2rem;
          border-top: 1px solid rgba(255,255,255,0.05);
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 1rem;
          flex-wrap: wrap;
        }
        .dg-footer-copy {
          font-size: 0.8125rem;
          color: rgba(255,255,255,0.2);
          margin: 0;
        }
        .dg-footer-copy strong { color: rgba(255,255,255,0.35); font-weight: 600; }
        .dg-footer-pills { display: flex; gap: 0.5rem; }
        .dg-pill {
          padding: 0.25rem 0.625rem;
          border-radius: 6px;
          font-size: 0.725rem;
          font-weight: 600;
          letter-spacing: 0.03em;
        }
        .dg-pill.violet {
          background: rgba(124,58,237,0.12);
          border: 1px solid rgba(124,58,237,0.2);
          color: #a78bfa;
        }
        .dg-pill.orange {
          background: rgba(249,115,22,0.1);
          border: 1px solid rgba(249,115,22,0.2);
          color: #fb923c;
        }
        @media (max-width: 768px) {
          .dg-footer-inner { grid-template-columns: 1fr 1fr; gap: 2rem; }
          .dg-footer-brand { grid-column: 1 / -1; }
        }
        @media (max-width: 480px) {
          .dg-footer-inner { grid-template-columns: 1fr; padding: 2rem 1.25rem 1.5rem; }
          .dg-footer-bottom { padding: 1rem 1.25rem; }
        }
      `}</style>

      <footer className="dg-footer">
        <div className="dg-footer-inner">
          <div className="dg-footer-brand">
            <Link to="/" className="dg-footer-logo">
              <div className="dg-footer-logo-mark">◆</div>
              <span className="dg-footer-logo-name">DG<em>NAF</em></span>
            </Link>
            <p className="dg-footer-tagline">
              Plateforme communautaire pour gagner des points, parrainer vos proches et découvrir nos produits.
            </p>
          </div>

          <div>
            <p className="dg-footer-col-title">Navigation</p>
            <ul className="dg-footer-links">
              <li><Link to="/dashboard">Dashboard</Link></li>
              <li><Link to="/videos">Vidéos</Link></li>
              <li><Link to="/parrainage">Parrainage</Link></li>
              <li><Link to="/boutique">Boutique</Link></li>
              <li><Link to="/commissions">Commissions</Link></li>
            </ul>
          </div>

          <div>
            <p className="dg-footer-col-title">Légal</p>
            <ul className="dg-footer-links">
              <li><Link to="/mentions-legales">Mentions légales</Link></li>
              <li><Link to="/confidentialite">Confidentialité</Link></li>
              <li><Link to="/login">Connexion</Link></li>
              <li><Link to="/register">Inscription</Link></li>
            </ul>
          </div>
        </div>

        <div className="dg-footer-bottom">
          <p className="dg-footer-copy">
            © {new Date().getFullYear()} <strong>DGNAF</strong>. Tous droits réservés.
          </p>
          <div className="dg-footer-pills">
            <span className="dg-pill violet">Premium</span>
            <span className="dg-pill orange">Communauté</span>
          </div>
        </div>
      </footer>
    </>
  )
}