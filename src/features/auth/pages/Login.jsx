// ========== BLOC 1 — LOGIN PAGE ==========
// Charte: Violet #6C3FC8 · Bleu #2B6FE8 · Orange #F97316 · Blanc #FFFFFF
// Style: Moderne, Épuré, Ultra-Professionnel

import { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuthContext } from '../../../shared/contexts/AuthContext'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [formError, setFormError] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [focusedField, setFocusedField] = useState(null)

  const { login, loading, isAuthenticated } = useAuthContext()
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    if (isAuthenticated) navigate('/dashboard')
  }, [isAuthenticated, navigate])

  const registered = new URLSearchParams(location.search).get('registered')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFormError('')
    if (!email || !password) {
      setFormError('Veuillez remplir tous les champs')
      return
    }
    const result = await login({ email, password })
    if (!result.success) {
      setFormError(result.error?.message || 'Identifiants incorrects')
    }
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=DM+Sans:wght@300;400;500&display=swap');

        .login-root {
          font-family: 'DM Sans', sans-serif;
          min-height: 100vh;
          display: flex;
          background: #0D0A1A;
          position: relative;
          overflow: hidden;
        }

        /* Geometric background */
        .login-root::before {
          content: '';
          position: absolute;
          top: -30%;
          right: -10%;
          width: 700px;
          height: 700px;
          background: radial-gradient(ellipse at center, rgba(108, 63, 200, 0.18) 0%, transparent 70%);
          pointer-events: none;
        }
        .login-root::after {
          content: '';
          position: absolute;
          bottom: -20%;
          left: -5%;
          width: 500px;
          height: 500px;
          background: radial-gradient(ellipse at center, rgba(43, 111, 232, 0.12) 0%, transparent 70%);
          pointer-events: none;
        }

        /* Left panel — brand */
        .login-brand {
          flex: 1;
          display: flex;
          flex-direction: column;
          justify-content: center;
          padding: 80px 72px;
          position: relative;
          z-index: 1;
        }

        .brand-badge {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          background: rgba(108, 63, 200, 0.15);
          border: 1px solid rgba(108, 63, 200, 0.3);
          border-radius: 100px;
          padding: 6px 16px;
          width: fit-content;
          margin-bottom: 48px;
        }

        .brand-badge-dot {
          width: 6px;
          height: 6px;
          background: #F97316;
          border-radius: 50%;
          animation: pulse-dot 2s ease-in-out infinite;
        }

        @keyframes pulse-dot {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.6; transform: scale(0.8); }
        }

        .brand-badge span {
          font-size: 12px;
          font-weight: 500;
          color: rgba(255,255,255,0.7);
          letter-spacing: 0.08em;
          text-transform: uppercase;
        }

        .brand-title {
          font-family: 'Syne', sans-serif;
          font-size: 52px;
          font-weight: 800;
          line-height: 1.05;
          color: #fff;
          margin-bottom: 24px;
        }

        .brand-title .accent {
          background: linear-gradient(135deg, #6C3FC8 0%, #2B6FE8 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .brand-desc {
          font-size: 16px;
          font-weight: 300;
          color: rgba(255,255,255,0.45);
          line-height: 1.7;
          max-width: 360px;
          margin-bottom: 64px;
        }

        .brand-stats {
          display: flex;
          gap: 40px;
        }

        .stat-item {}
        .stat-value {
          font-family: 'Syne', sans-serif;
          font-size: 28px;
          font-weight: 700;
          color: #fff;
        }
        .stat-value .stat-accent { color: #F97316; }
        .stat-label {
          font-size: 12px;
          font-weight: 400;
          color: rgba(255,255,255,0.35);
          letter-spacing: 0.04em;
          margin-top: 2px;
        }

        /* Divider */
        .login-divider {
          width: 1px;
          background: linear-gradient(to bottom, transparent, rgba(255,255,255,0.08) 20%, rgba(255,255,255,0.08) 80%, transparent);
          margin: 40px 0;
          flex-shrink: 0;
        }

        /* Right panel — form */
        .login-form-panel {
          width: 480px;
          flex-shrink: 0;
          display: flex;
          flex-direction: column;
          justify-content: center;
          padding: 80px 56px;
          position: relative;
          z-index: 1;
        }

        .form-header {
          margin-bottom: 40px;
        }

        .form-eyebrow {
          font-size: 11px;
          font-weight: 600;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          color: #6C3FC8;
          margin-bottom: 12px;
        }

        .form-title {
          font-family: 'Syne', sans-serif;
          font-size: 30px;
          font-weight: 700;
          color: #fff;
          margin-bottom: 8px;
        }

        .form-subtitle {
          font-size: 14px;
          color: rgba(255,255,255,0.35);
        }

        .form-subtitle a {
          color: #6C3FC8;
          text-decoration: none;
          font-weight: 500;
          transition: color 0.2s;
        }

        .form-subtitle a:hover { color: #8B5CF6; }

        /* Success banner */
        .success-banner {
          display: flex;
          align-items: center;
          gap: 10px;
          background: rgba(34, 197, 94, 0.1);
          border: 1px solid rgba(34, 197, 94, 0.25);
          border-radius: 10px;
          padding: 12px 16px;
          margin-bottom: 24px;
          animation: slide-in 0.4s ease;
        }

        @keyframes slide-in {
          from { opacity: 0; transform: translateY(-8px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .success-icon {
          width: 18px;
          height: 18px;
          background: rgba(34, 197, 94, 0.2);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          font-size: 10px;
        }

        .success-text {
          font-size: 13px;
          color: rgba(34, 197, 94, 0.9);
          font-weight: 400;
        }

        /* Form fields */
        .field-group {
          display: flex;
          flex-direction: column;
          gap: 16px;
          margin-bottom: 8px;
        }

        .field-wrap {
          position: relative;
        }

        .field-label {
          display: block;
          font-size: 11px;
          font-weight: 600;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: rgba(255,255,255,0.4);
          margin-bottom: 8px;
          transition: color 0.2s;
        }

        .field-wrap.focused .field-label {
          color: #6C3FC8;
        }

        .field-input-wrap {
          position: relative;
        }

        .field-input {
          width: 100%;
          height: 48px;
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 10px;
          padding: 0 44px 0 16px;
          font-family: 'DM Sans', sans-serif;
          font-size: 14px;
          color: #fff;
          outline: none;
          transition: all 0.2s;
          box-sizing: border-box;
        }

        .field-input::placeholder {
          color: rgba(255,255,255,0.2);
        }

        .field-input:focus {
          background: rgba(108, 63, 200, 0.08);
          border-color: rgba(108, 63, 200, 0.5);
          box-shadow: 0 0 0 3px rgba(108, 63, 200, 0.1);
        }

        .field-input:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .field-icon {
          position: absolute;
          right: 14px;
          top: 50%;
          transform: translateY(-50%);
          color: rgba(255,255,255,0.2);
          cursor: pointer;
          transition: color 0.2s;
          background: none;
          border: none;
          padding: 0;
          display: flex;
          align-items: center;
        }

        .field-icon:hover { color: rgba(255,255,255,0.5); }

        /* Error state */
        .error-banner {
          display: flex;
          align-items: center;
          gap: 10px;
          background: rgba(239, 68, 68, 0.08);
          border: 1px solid rgba(239, 68, 68, 0.2);
          border-radius: 10px;
          padding: 12px 16px;
          margin-top: 8px;
          animation: shake 0.3s ease;
        }

        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-4px); }
          75% { transform: translateX(4px); }
        }

        .error-text {
          font-size: 13px;
          color: rgba(239, 68, 68, 0.9);
        }

        /* Forgot password */
        .forgot-row {
          display: flex;
          justify-content: flex-end;
          margin-top: 8px;
          margin-bottom: 28px;
        }

        .forgot-link {
          font-size: 12px;
          color: rgba(255,255,255,0.3);
          text-decoration: none;
          transition: color 0.2s;
        }

        .forgot-link:hover { color: #6C3FC8; }

        /* Submit button */
        .submit-btn {
          width: 100%;
          height: 52px;
          background: linear-gradient(135deg, #6C3FC8 0%, #2B6FE8 100%);
          border: none;
          border-radius: 12px;
          font-family: 'Syne', sans-serif;
          font-size: 15px;
          font-weight: 600;
          color: #fff;
          cursor: pointer;
          position: relative;
          overflow: hidden;
          transition: all 0.3s;
          letter-spacing: 0.02em;
        }

        .submit-btn::before {
          content: '';
          position: absolute;
          top: 0; left: -100%;
          width: 100%; height: 100%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.08), transparent);
          transition: left 0.5s;
        }

        .submit-btn:hover::before { left: 100%; }

        .submit-btn:hover {
          transform: translateY(-1px);
          box-shadow: 0 12px 40px rgba(108, 63, 200, 0.4);
        }

        .submit-btn:active { transform: translateY(0); }

        .submit-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
          transform: none;
          box-shadow: none;
        }

        .btn-inner {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
        }

        .btn-loader {
          width: 16px;
          height: 16px;
          border: 2px solid rgba(255,255,255,0.3);
          border-top-color: #fff;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }

        @keyframes spin { to { transform: rotate(360deg); } }

        /* Decorative corner lines */
        .corner-tl, .corner-br {
          position: absolute;
          width: 40px;
          height: 40px;
          opacity: 0.15;
        }
        .corner-tl { top: 32px; left: 32px; border-top: 1px solid #6C3FC8; border-left: 1px solid #6C3FC8; }
        .corner-br { bottom: 32px; right: 32px; border-bottom: 1px solid #F97316; border-right: 1px solid #F97316; }

        @media (max-width: 900px) {
          .login-brand { display: none; }
          .login-divider { display: none; }
          .login-form-panel { width: 100%; padding: 48px 32px; }
        }
      `}</style>

      <div className="login-root">
        {/* Brand Panel */}
        <div className="login-brand">
          <div className="brand-badge">
            <div className="brand-badge-dot" />
            <span>Plateforme active</span>
          </div>

          <h1 className="brand-title">
            Votre espace<br />
            <span className="accent">personnel</span><br />
            vous attend.
          </h1>

          <p className="brand-desc">
            Accédez à vos vidéos, points de fidélité et liens d'affiliation depuis un seul tableau de bord.
          </p>

          <div className="brand-stats">
            <div className="stat-item">
              <div className="stat-value">12<span className="stat-accent">K+</span></div>
              <div className="stat-label">Membres actifs</div>
            </div>
            <div className="stat-item">
              <div className="stat-value">98<span className="stat-accent">%</span></div>
              <div className="stat-label">Satisfaction</div>
            </div>
            <div className="stat-item">
              <div className="stat-value">4<span className="stat-accent">×</span></div>
              <div className="stat-label">ROI moyen</div>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="login-divider" />

        {/* Form Panel */}
        <div className="login-form-panel">
          <div className="corner-tl" />
          <div className="corner-br" />

          <div className="form-header">
            <div className="form-eyebrow">Connexion</div>
            <h2 className="form-title">Bon retour</h2>
            <p className="form-subtitle">
              Pas encore membre ?{' '}
              <Link to="/register">Créer un compte</Link>
            </p>
          </div>

          {registered && (
            <div className="success-banner">
              <div className="success-icon">✓</div>
              <span className="success-text">Inscription réussie — vous pouvez vous connecter.</span>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="field-group">
              <div className={`field-wrap ${focusedField === 'email' ? 'focused' : ''}`}>
                <label className="field-label" htmlFor="email">Adresse email</label>
                <div className="field-input-wrap">
                  <input
                    id="email"
                    type="email"
                    className="field-input"
                    placeholder="vous@exemple.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    onFocus={() => setFocusedField('email')}
                    onBlur={() => setFocusedField(null)}
                    disabled={loading}
                    autoComplete="email"
                    required
                  />
                  <span className="field-icon">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <path d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
                    </svg>
                  </span>
                </div>
              </div>

              <div className={`field-wrap ${focusedField === 'password' ? 'focused' : ''}`}>
                <label className="field-label" htmlFor="password">Mot de passe</label>
                <div className="field-input-wrap">
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    className="field-input"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onFocus={() => setFocusedField('password')}
                    onBlur={() => setFocusedField(null)}
                    disabled={loading}
                    autoComplete="current-password"
                    required
                  />
                  <button
                    type="button"
                    className="field-icon"
                    onClick={() => setShowPassword(!showPassword)}
                    tabIndex={-1}
                  >
                    {showPassword ? (
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                        <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24"/>
                        <line x1="1" y1="1" x2="23" y2="23"/>
                      </svg>
                    ) : (
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                        <circle cx="12" cy="12" r="3"/>
                      </svg>
                    )}
                  </button>
                </div>
              </div>
            </div>

            {formError && (
              <div className="error-banner">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#EF4444" strokeWidth="2">
                  <circle cx="12" cy="12" r="10"/>
                  <line x1="12" y1="8" x2="12" y2="12"/>
                  <line x1="12" y1="16" x2="12.01" y2="16"/>
                </svg>
                <span className="error-text">{formError}</span>
              </div>
            )}

            <div className="forgot-row">
              <a href="/forgot-password" className="forgot-link">Mot de passe oublié ?</a>
            </div>

            <button type="submit" className="submit-btn" disabled={loading}>
              <div className="btn-inner">
                {loading ? (
                  <>
                    <div className="btn-loader" />
                    Connexion en cours…
                  </>
                ) : (
                  <>
                    Se connecter
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M5 12h14M12 5l7 7-7 7"/>
                    </svg>
                  </>
                )}
              </div>
            </button>
          </form>
        </div>
      </div>
    </>
  )
}