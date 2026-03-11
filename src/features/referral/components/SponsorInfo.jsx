import React from 'react'

export default function SponsorInfo({ sponsor }) {
  const initials = sponsor?.nom_complet
    ? sponsor.nom_complet.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
    : '?'

  return (
    <>
      <style>{SPONSOR_INFO_CSS}</style>
      
      {!sponsor ? (
        <div className="sponsor-card sponsor-empty">
          <div className="sponsor-empty-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/>
            </svg>
          </div>
          <h3 className="sponsor-empty-title">Aucun parrain</h3>
          <p className="sponsor-empty-text">
            Utilisez un lien de parrainage lors de votre inscription pour en avoir un.
          </p>
          <div className="sponsor-empty-tip">
            <span className="sponsor-empty-tip-icon">💡</span>
            <span>Les filleuls rapportent des points à leur parrain !</span>
          </div>
        </div>
      ) : (
        <div className="sponsor-card">
          {/* Glow effect header */}
          <div className="sponsor-glow" />
          
          <div className="sponsor-header">
            <span className="sponsor-badge">Parrain</span>
            <span className="sponsor-live" />
          </div>

          <div className="sponsor-content">
            {/* Avatar with gradient */}
            <div className="sponsor-avatar-wrapper">
              <div className="sponsor-avatar">
                {initials}
              </div>
              <div className="sponsor-online" />
            </div>

            {/* Info */}
            <div className="sponsor-info">
              <h3 className="sponsor-name">{sponsor.nom_complet}</h3>
              <p className="sponsor-email">{sponsor.email}</p>
              <div className="sponsor-meta">
                <span className="sponsor-meta-icon">🎯</span>
                <span>Parrain depuis le {new Date(sponsor.date_inscription || Date.now()).toLocaleDateString('fr-FR')}</span>
              </div>
            </div>
          </div>

          {/* Tip card */}
          <div className="sponsor-tip">
            <div className="sponsor-tip-icon">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>
              </svg>
            </div>
            <p className="sponsor-tip-text">
              Chaque point que vous gagnez génère aussi des points pour <strong>{sponsor.nom_complet?.split(' ')[0]}</strong>
            </p>
          </div>
        </div>
      )}
    </>
  )
}

const SPONSOR_INFO_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=Bricolage+Grotesque:opsz,wght@12..96,400;500;600;700;800&display=swap');

  @keyframes sponsor-glow {
    0% { opacity: 0.3; transform: scale(1); }
    50% { opacity: 0.6; transform: scale(1.02); }
    100% { opacity: 0.3; transform: scale(1); }
  }

  @keyframes sponsor-pulse {
    0%, 100% { opacity: 1; transform: scale(1); }
    50% { opacity: 0.4; transform: scale(0.8); }
  }

  .sponsor-card {
    font-family: 'Bricolage Grotesque', sans-serif;
    background: #0C0918;
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 16px;
    padding: 24px;
    position: relative;
    overflow: hidden;
    transition: border-color 0.2s;
  }

  .sponsor-card:hover {
    border-color: rgba(108,63,200,0.3);
  }

  .sponsor-glow {
    position: absolute;
    top: -50%;
    right: -50%;
    width: 200px;
    height: 200px;
    background: radial-gradient(circle, rgba(108,63,200,0.15) 0%, transparent 70%);
    animation: sponsor-glow 4s ease-in-out infinite;
    pointer-events: none;
  }

  .sponsor-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 20px;
  }

  .sponsor-badge {
    font-size: 10px;
    font-weight: 700;
    font-family: 'Space Mono', monospace;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: rgba(108,63,200,0.9);
    background: rgba(108,63,200,0.12);
    border: 1px solid rgba(108,63,200,0.2);
    border-radius: 100px;
    padding: 4px 12px;
  }

  .sponsor-live {
    width: 6px;
    height: 6px;
    background: #22C55E;
    border-radius: 50%;
    box-shadow: 0 0 8px rgba(34,197,94,0.6);
    animation: sponsor-pulse 2s ease infinite;
  }

  .sponsor-content {
    display: flex;
    align-items: center;
    gap: 18px;
    margin-bottom: 20px;
  }

  .sponsor-avatar-wrapper {
    position: relative;
    flex-shrink: 0;
  }

  .sponsor-avatar {
    width: 64px;
    height: 64px;
    background: linear-gradient(135deg, #6C3FC8, #2B6FE8);
    border-radius: 16px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-family: 'Bricolage Grotesque', sans-serif;
    font-size: 20px;
    font-weight: 800;
    color: #fff;
    box-shadow: 0 8px 20px rgba(108,63,200,0.3);
  }

  .sponsor-online {
    position: absolute;
    bottom: -2px;
    right: -2px;
    width: 14px;
    height: 14px;
    background: #22C55E;
    border-radius: 50%;
    border: 2px solid #0C0918;
    box-shadow: 0 0 8px rgba(34,197,94,0.6);
  }

  .sponsor-info {
    flex: 1;
  }

  .sponsor-name {
    font-size: 18px;
    font-weight: 700;
    color: #fff;
    letter-spacing: -0.02em;
    margin-bottom: 4px;
  }

  .sponsor-email {
    font-size: 12px;
    color: rgba(255,255,255,0.4);
    font-family: 'Space Mono', monospace;
    margin-bottom: 8px;
  }

  .sponsor-meta {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 11px;
    color: rgba(255,255,255,0.3);
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(255,255,255,0.05);
    border-radius: 6px;
    padding: 4px 10px;
    width: fit-content;
  }

  .sponsor-meta-icon {
    font-size: 12px;
  }

  .sponsor-tip {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    background: rgba(108,63,200,0.08);
    border: 1px solid rgba(108,63,200,0.15);
    border-radius: 12px;
    padding: 14px 16px;
    margin-top: 8px;
  }

  .sponsor-tip-icon {
    width: 28px;
    height: 28px;
    background: rgba(108,63,200,0.15);
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #A78BFA;
    flex-shrink: 0;
  }

  .sponsor-tip-text {
    font-size: 12px;
    color: rgba(255,255,255,0.5);
    line-height: 1.5;
    flex: 1;
  }

  .sponsor-tip-text strong {
    color: #A78BFA;
    font-weight: 600;
  }

  /* Empty state */
  .sponsor-empty {
    text-align: center;
    padding: 32px 24px;
    background: #0C0918;
  }

  .sponsor-empty-icon {
    width: 64px;
    height: 64px;
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(255,255,255,0.06);
    border-radius: 16px;
    display: flex;
    align-items: center;
    justify-content: center;
    margin: 0 auto 16px;
    color: rgba(255,255,255,0.2);
  }

  .sponsor-empty-title {
    font-size: 16px;
    font-weight: 700;
    color: rgba(255,255,255,0.4);
    margin-bottom: 8px;
    letter-spacing: -0.01em;
  }

  .sponsor-empty-text {
    font-size: 12px;
    color: rgba(255,255,255,0.25);
    max-width: 260px;
    margin: 0 auto 20px;
    line-height: 1.6;
  }

  .sponsor-empty-tip {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    background: rgba(43,111,232,0.08);
    border: 1px solid rgba(43,111,232,0.15);
    border-radius: 100px;
    padding: 8px 16px;
    font-size: 11px;
    color: rgba(255,255,255,0.4);
  }

  .sponsor-empty-tip-icon {
    font-size: 14px;
  }
`