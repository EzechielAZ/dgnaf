const getInitials = (name) =>
  name
    ? name.split(' ').filter(Boolean).map((n) => n[0]).join('').slice(0, 2).toUpperCase()
    : '?'

// ─── SPONSOR INFO ──────────────────────────────────────────────
export default function SponsorInfo({ sponsor }) {
  const firstName = sponsor?.nom_complet?.split(' ')[0]

  return (
    <>
      <style>{CSS}</style>
      <div className="sp-root">
        {!sponsor ? (
          <div className="sp-empty">
            <span className="sp-empty-icon" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
            </span>
            <div className="sp-empty-text">
              <p className="sp-empty-title">Aucun parrain</p>
              <p className="sp-empty-desc">
                Utilisez un lien de parrainage lors de votre inscription.
              </p>
            </div>
          </div>
        ) : (
          <>
            <div className="sp-row">
              <span className="sp-avatar" aria-hidden="true">{getInitials(sponsor.nom_complet)}</span>
              <div className="sp-info">
                <p className="sp-name">{sponsor.nom_complet}</p>
                <p className="sp-email">{sponsor.email}</p>
              </div>
            </div>

            <p className="sp-note">
              Chaque point que vous gagnez génère également des points pour{' '}
              <strong>{firstName}</strong>. C’est ça le réseau.
            </p>
          </>
        )}
      </div>
    </>
  )
}

export { SponsorInfo }

const CSS = `
  .sp-root {
    --vx-ink: #0A0A0A;
    --vx-text-2: #52525B;
    --vx-line: #E4E4E7;
    --vx-fill: #F4F4F5;
    font-family: var(--font-sans, 'Bricolage Grotesque'), sans-serif;
    color: var(--vx-ink);
  }

  .sp-row { display: flex; align-items: center; gap: 14px; }

  .sp-avatar {
    flex-shrink: 0;
    width: 52px;
    height: 52px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: var(--vx-ink);
    border-radius: 50%;
    font-size: 17px;
    font-weight: 650;
    letter-spacing: -0.01em;
    color: #FFFFFF;
  }

  .sp-info { flex: 1; min-width: 0; }
  .sp-name,
  .sp-email {
    margin: 0;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .sp-name { font-size: 16px; font-weight: 650; letter-spacing: -0.015em; line-height: 1.25; }
  .sp-email { margin-top: 2px; font-size: 13px; line-height: 1.35; color: var(--vx-text-2); }

  .sp-note {
    margin: 16px 0 0;
    padding: 12px 14px;
    background: var(--vx-fill);
    border-radius: 12px;
    font-size: 13.5px;
    line-height: 1.55;
    color: var(--vx-text-2);
  }
  .sp-note strong { font-weight: 600; color: var(--vx-ink); }

  .sp-empty { display: flex; align-items: center; gap: 14px; }
  .sp-empty-icon {
    flex-shrink: 0;
    width: 44px;
    height: 44px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: var(--vx-fill);
    border: 1px solid var(--vx-line);
    border-radius: 12px;
    color: var(--vx-text-2);
  }
  .sp-empty-text { min-width: 0; }
  .sp-empty-title { margin: 0; font-size: 14.5px; font-weight: 600; letter-spacing: -0.01em; }
  .sp-empty-desc { margin: 3px 0 0; font-size: 13.5px; line-height: 1.5; color: var(--vx-text-2); }
`