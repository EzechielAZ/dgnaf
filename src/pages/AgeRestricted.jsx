import { Link } from 'react-router-dom'

export default function AgeRestricted() {
  return (
    <div className="age-restricted">
      <div className="card">
        <div className="icon">🔞</div>
        <h1>Contenu réservé aux 18+</h1>
        <p>Vous devez avoir au moins 18 ans pour accéder à cette vidéo.</p>
        <Link to="/dashboard">Retour au dashboard</Link>
      </div>
      <style>{`
        .age-restricted {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #080610;
        }
        .card {
          text-align: center;
          background: #0f0d1a;
          padding: 40px;
          border-radius: 20px;
          border: 1px solid rgba(255,255,255,0.08);
        }
        .icon { font-size: 48px; margin-bottom: 16px; }
        h1 { margin-bottom: 8px; }
        p { color: rgba(255,255,255,0.5); margin-bottom: 24px; }
        a { color: #DE6936; text-decoration: none; }
      `}</style>
    </div>
    )
}