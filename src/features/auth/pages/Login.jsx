// ========== LOGIN PAGE — LUXURY EDITORIAL DARK ==========
// Palette: Violet #6C3FC8 · Bleu #2B6FE8 · Orange #F97316 · Blanc #FFFFFF
// Typo: Cormorant Garamond (display) + Jost (body)

import { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuthContext } from '../../../shared/contexts/AuthContext'
import { translateAuthError } from '../../../shared/utils/authErrors'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [formError, setFormError] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [focusedField, setFocusedField] = useState(null)
  const [mounted, setMounted] = useState(false)

  const { login, loading, isAuthenticated } = useAuthContext()
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    if (isAuthenticated) navigate('/dashboard')
    setTimeout(() => setMounted(true), 50)
  }, [isAuthenticated, navigate])

  const registered = new URLSearchParams(location.search).get('registered')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFormError('')
    if (!email || !password) {
      setFormError('Veuillez remplir tous les champs.')
      return
    }
    const result = await login({ email, password })
    if (!result.success) {
      setFormError(translateAuthError(result.error))
    }
  }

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
          --border-focus: rgba(108,63,200,0.55);
          --text: #F0EDF8;
          --muted: rgba(240,237,248,0.35);
          --dimmed: rgba(240,237,248,0.18);
        }

        .lr {
          font-family: 'Jost', sans-serif;
          min-height: 100svh;
          display: grid;
          grid-template-columns: 1fr 420px;
          background: var(--bg);
          position: relative;
          overflow: hidden;
        }

        /* ── Noise grain overlay ── */
        .lr::before {
          content: '';
          position: fixed;
          inset: 0;
          background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.04'/%3E%3C/svg%3E");
          background-size: 160px;
          pointer-events: none;
          z-index: 0;
          opacity: 0.6;
        }

        /* ── Atmospheric glows ── */
        .glow-a {
          position: fixed;
          top: -180px; right: -120px;
          width: 560px; height: 560px;
          background: radial-gradient(ellipse, rgba(108,63,200,0.14) 0%, transparent 68%);
          pointer-events: none; z-index: 0;
        }
        .glow-b {
          position: fixed;
          bottom: -160px; left: -80px;
          width: 420px; height: 420px;
          background: radial-gradient(ellipse, rgba(43,111,232,0.09) 0%, transparent 68%);
          pointer-events: none; z-index: 0;
        }

        /* ══════════════════════════════
           LEFT — BRAND PANEL
        ══════════════════════════════ */
        .lr-brand {
          display: flex;
          flex-direction: column;
          justify-content: flex-end;
          padding: 56px 64px;
          position: relative;
          z-index: 1;
          border-right: 1px solid var(--border);
        }

        .brand-number {
          font-family: 'Cormorant Garamond', serif;
          font-size: 11px;
          font-weight: 500;
          letter-spacing: 0.22em;
          text-transform: uppercase;
          color: var(--dimmed);
          margin-bottom: 48px;
        }

        .brand-headline {
          font-family: 'Cormorant Garamond', serif;
          font-size: clamp(48px, 5.5vw, 76px);
          font-weight: 500;
          line-height: 1.0;
          color: var(--text);
          letter-spacing: -0.01em;
          margin-bottom: 28px;
        }

        .brand-headline em {
          font-style: italic;
          background: linear-gradient(125deg, #9B6EF0 0%, #4A90E8 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .brand-rule {
          width: 32px;
          height: 1px;
          background: var(--orange);
          margin-bottom: 24px;
          opacity: 0.7;
        }

        .brand-desc {
          font-size: 13.5px;
          font-weight: 300;
          color: var(--muted);
          line-height: 1.75;
          max-width: 340px;
          margin-bottom: 56px;
        }

        .brand-metrics {
          display: flex;
          gap: 36px;
          padding-top: 32px;
          border-top: 1px solid var(--border);
        }

        .metric {}

        .metric-val {
          font-family: 'Cormorant Garamond', serif;
          font-size: 30px;
          font-weight: 600;
          color: var(--text);
          line-height: 1;
          margin-bottom: 4px;
        }

        .metric-val sup {
          font-size: 14px;
          color: var(--orange);
          vertical-align: super;
          line-height: 0;
        }

        .metric-lbl {
          font-size: 11px;
          font-weight: 400;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: var(--dimmed);
        }

        /* ══════════════════════════════
           RIGHT — FORM PANEL
        ══════════════════════════════ */
        .lr-form {
          display: flex;
          flex-direction: column;
          justify-content: center;
          padding: 56px 48px;
          position: relative;
          z-index: 1;
          opacity: 0;
          transform: translateY(16px);
          transition: opacity 0.55s ease, transform 0.55s ease;
        }

        .lr-form.visible {
          opacity: 1;
          transform: translateY(0);
        }

        /* Corner accents */
        .ca {
          position: absolute;
          width: 28px; height: 28px;
          opacity: 0.22;
        }
        .ca-tl { top: 24px; left: 24px; border-top: 1px solid var(--violet); border-left: 1px solid var(--violet); }
        .ca-br { bottom: 24px; right: 24px; border-bottom: 1px solid var(--orange); border-right: 1px solid var(--orange); }

        /* Header */
        .fh {
          margin-bottom: 36px;
        }

        .fh-eyebrow {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 16px;
        }

        .fh-dot {
          width: 5px; height: 5px;
          background: var(--orange);
          border-radius: 50%;
          animation: blink 2.5s ease-in-out infinite;
        }

        @keyframes blink {
          0%,100% { opacity:1; }
          50% { opacity:0.35; }
        }

        .fh-eyebrow span {
          font-size: 10.5px;
          font-weight: 600;
          letter-spacing: 0.16em;
          text-transform: uppercase;
          color: var(--violet);
        }

        .fh-title {
          font-family: 'Cormorant Garamond', serif;
          font-size: 36px;
          font-weight: 600;
          color: var(--text);
          line-height: 1.1;
          margin-bottom: 8px;
        }

        .fh-sub {
          font-size: 13px;
          font-weight: 300;
          color: var(--muted);
        }

        .fh-sub a {
          color: rgba(108,63,200,0.9);
          text-decoration: none;
          font-weight: 500;
          border-bottom: 1px solid rgba(108,63,200,0.25);
          padding-bottom: 1px;
          transition: color 0.18s, border-color 0.18s;
        }

        .fh-sub a:hover {
          color: #9B6EF0;
          border-color: rgba(108,63,200,0.5);
        }

        /* ── Success banner ── */
        .alert-ok {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 11px 14px;
          border: 1px solid rgba(34,197,94,0.2);
          border-radius: 8px;
          background: rgba(34,197,94,0.06);
          margin-bottom: 20px;
          animation: fadeUp 0.4s ease;
        }

        .alert-ok-icon {
          width: 16px; height: 16px;
          border-radius: 50%;
          background: rgba(34,197,94,0.15);
          display: grid;
          place-items: center;
          flex-shrink: 0;
          font-size: 9px;
          color: #22C55E;
        }

        .alert-ok span {
          font-size: 12.5px;
          font-weight: 400;
          color: rgba(34,197,94,0.85);
        }

        /* ── Form fields ── */
        .fields {
          display: flex;
          flex-direction: column;
          gap: 14px;
          margin-bottom: 6px;
        }

        .field {
          position: relative;
        }

        .field-lbl {
          display: block;
          font-size: 10px;
          font-weight: 600;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: var(--dimmed);
          margin-bottom: 7px;
          transition: color 0.2s;
        }

        .field.is-focus .field-lbl {
          color: rgba(108,63,200,0.8);
        }

        .field-row {
          position: relative;
        }

        .field-inp {
          width: 100%;
          height: 46px;
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: 9px;
          padding: 0 42px 0 15px;
          font-family: 'Jost', sans-serif;
          font-size: 13.5px;
          font-weight: 400;
          color: var(--text);
          outline: none;
          transition: background 0.2s, border-color 0.2s, box-shadow 0.2s;
        }

        .field-inp::placeholder {
          color: var(--dimmed);
          font-weight: 300;
        }

        .field-inp:focus {
          background: rgba(108,63,200,0.07);
          border-color: var(--border-focus);
          box-shadow: 0 0 0 3px rgba(108,63,200,0.09);
        }

        .field-inp:disabled {
          opacity: 0.45;
          cursor: not-allowed;
        }

        .field-btn {
          position: absolute;
          right: 13px;
          top: 50%;
          transform: translateY(-50%);
          background: none;
          border: none;
          padding: 0;
          cursor: pointer;
          color: var(--dimmed);
          display: flex;
          align-items: center;
          transition: color 0.18s;
        }

        .field-btn:hover { color: rgba(255,255,255,0.55); }

        /* ── Error banner ── */
        .alert-err {
          display: flex;
          align-items: center;
          gap: 9px;
          padding: 10px 13px;
          border: 1px solid rgba(239,68,68,0.2);
          border-radius: 8px;
          background: rgba(239,68,68,0.06);
          margin-top: 6px;
          animation: shake 0.28s ease;
        }

        @keyframes shake {
          0%,100% { transform:translateX(0); }
          30% { transform:translateX(-5px); }
          70% { transform:translateX(5px); }
        }

        .alert-err span {
          font-size: 12.5px;
          color: rgba(239,68,68,0.85);
        }

        /* ── Forgot row ── */
        .row-forgot {
          display: flex;
          justify-content: flex-end;
          margin-top: 10px;
          margin-bottom: 24px;
        }

        .link-forgot {
          font-size: 11.5px;
          font-weight: 400;
          color: var(--dimmed);
          text-decoration: none;
          transition: color 0.18s;
          letter-spacing: 0.01em;
        }

        .link-forgot:hover { color: rgba(108,63,200,0.85); }

        /* ── Submit ── */
        .btn-submit {
          width: 100%;
          height: 50px;
          background: linear-gradient(130deg, #6C3FC8 0%, #2B6FE8 100%);
          border: none;
          border-radius: 10px;
          font-family: 'Jost', sans-serif;
          font-size: 13.5px;
          font-weight: 600;
          letter-spacing: 0.04em;
          color: #fff;
          cursor: pointer;
          position: relative;
          overflow: hidden;
          transition: opacity 0.2s, transform 0.2s, box-shadow 0.3s;
        }

        .btn-submit::after {
          content: '';
          position: absolute;
          inset: 0;
          background: linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.07) 50%, transparent 100%);
          transform: translateX(-100%);
          transition: transform 0.6s ease;
        }

        .btn-submit:hover::after { transform: translateX(100%); }

        .btn-submit:hover:not(:disabled) {
          transform: translateY(-1px);
          box-shadow: 0 10px 36px rgba(108,63,200,0.38);
        }

        .btn-submit:active:not(:disabled) { transform: translateY(0); }

        .btn-submit:disabled {
          opacity: 0.5;
          cursor: not-allowed;
          transform: none;
          box-shadow: none;
        }

        .btn-inner {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
        }

        .loader {
          width: 15px; height: 15px;
          border: 1.5px solid rgba(255,255,255,0.25);
          border-top-color: #fff;
          border-radius: 50%;
          animation: spin 0.75s linear infinite;
        }

        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes fadeUp {
          from { opacity:0; transform:translateY(-6px); }
          to   { opacity:1; transform:translateY(0); }
        }

        /* ══════════════════════════════
           MOBILE
        ══════════════════════════════ */
        @media (max-width: 860px) {
          .lr {
            grid-template-columns: 1fr;
            grid-template-rows: auto 1fr;
          }

          .lr-brand {
            border-right: none;
            border-bottom: 1px solid var(--border);
            padding: 32px 24px 28px;
            justify-content: flex-start;
          }

          .brand-number { margin-bottom: 20px; }

          .brand-headline {
            font-size: clamp(32px, 8vw, 44px);
            margin-bottom: 14px;
          }

          .brand-rule { margin-bottom: 14px; }

          .brand-desc {
            font-size: 13px;
            margin-bottom: 24px;
            max-width: 100%;
          }

          .brand-metrics {
            gap: 28px;
            padding-top: 20px;
          }

          .metric-val { font-size: 24px; }

          .lr-form {
            padding: 28px 24px 36px;
          }

          .fh { margin-bottom: 24px; }

          .fh-title { font-size: 28px; }

          .ca { display: none; }

          .fields { gap: 12px; }

          .field-inp { height: 44px; }

          .btn-submit { height: 48px; }

          .row-forgot { margin-top: 8px; margin-bottom: 20px; }
        }
      `}</style>

      <div className="lr">
        <div className="glow-a" />
        <div className="glow-b" />

        {/* ── Brand Panel ── */}
        <div className="lr-brand">
          <div className="brand-number">01 / Espace membre</div>

          <h1 className="brand-headline">
            Votre espace<br />
            <em>personnel</em><br />
            vous attend.
          </h1>

          <div className="brand-rule" />

          <p className="brand-desc">
            Accédez à vos vidéos, points de fidélité et liens d'affiliation depuis un seul tableau de bord unifié.
          </p>

          <div className="brand-metrics">
            <div className="metric">
              <div className="metric-val">12<sup>K+</sup></div>
              <div className="metric-lbl">Membres actifs</div>
            </div>
            <div className="metric">
              <div className="metric-val">98<sup>%</sup></div>
              <div className="metric-lbl">Satisfaction</div>
            </div>
            <div className="metric">
              <div className="metric-val">4<sup>×</sup></div>
              <div className="metric-lbl">ROI moyen</div>
            </div>
          </div>
        </div>

        {/* ── Form Panel ── */}
        <div className={`lr-form ${mounted ? 'visible' : ''}`}>
          <div className="ca ca-tl" />
          <div className="ca ca-br" />

          <div className="fh">
            <div className="fh-eyebrow">
              <div className="fh-dot" />
              <span>Connexion</span>
            </div>
            <h2 className="fh-title">Bon retour</h2>
            <p className="fh-sub">
              Pas encore membre ?{' '}
              <Link to="/register">Créer un compte</Link>
            </p>
          </div>

          {registered && (
            <div className="alert-ok">
              <div className="alert-ok-icon">✓</div>
              <span>Inscription réussie — vous pouvez vous connecter.</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="fields">
              {/* Email */}
              <div className={`field ${focusedField === 'email' ? 'is-focus' : ''}`}>
                <label className="field-lbl" htmlFor="email">Adresse email</label>
                <div className="field-row">
                  <input
                    id="email"
                    type="email"
                    className="field-inp"
                    placeholder="vous@exemple.com"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    onFocus={() => setFocusedField('email')}
                    onBlur={() => setFocusedField(null)}
                    disabled={loading}
                    autoComplete="email"
                    required
                  />
                  <span className="field-btn" style={{ cursor: 'default' }}>
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <path d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
                    </svg>
                  </span>
                </div>
              </div>

              {/* Password */}
              <div className={`field ${focusedField === 'password' ? 'is-focus' : ''}`}>
                <label className="field-lbl" htmlFor="password">Mot de passe</label>
                <div className="field-row">
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    className="field-inp"
                    placeholder="••••••••"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    onFocus={() => setFocusedField('password')}
                    onBlur={() => setFocusedField(null)}
                    disabled={loading}
                    autoComplete="current-password"
                    required
                  />
                  <button
                    type="button"
                    className="field-btn"
                    onClick={() => setShowPassword(v => !v)}
                    tabIndex={-1}
                  >
                    {showPassword ? (
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                        <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24"/>
                        <line x1="1" y1="1" x2="23" y2="23"/>
                      </svg>
                    ) : (
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                        <circle cx="12" cy="12" r="3"/>
                      </svg>
                    )}
                  </button>
                </div>
              </div>
            </div>

            {formError && (
              <div className="alert-err">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#EF4444" strokeWidth="2" flexShrink="0">
                  <circle cx="12" cy="12" r="10"/>
                  <line x1="12" y1="8" x2="12" y2="12"/>
                  <line x1="12" y1="16" x2="12.01" y2="16"/>
                </svg>
                <span>{formError}</span>
              </div>
            )}

            <div className="row-forgot">
              <a href="/forgot-password" className="link-forgot">Mot de passe oublié ?</a>
            </div>

            <button type="submit" className="btn-submit" disabled={loading}>
              <div className="btn-inner">
                {loading ? (
                  <>
                    <div className="loader" />
                    Connexion en cours…
                  </>
                ) : (
                  <>
                    Se connecter
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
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