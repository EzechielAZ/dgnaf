// ========== FORGOT PASSWORD PAGE — LUXURY EDITORIAL DARK ==========
// Palette: Violet #6C3FC8 · Bleu #2B6FE8 · Orange #F97316 · Blanc #FFFFFF
// Typo: Cormorant Garamond (display) + Jost (body)

import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../../../shared/lib/supabase'

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [focusedField, setFocusedField] = useState(null)
  const [loading, setLoading] = useState(false)
  const [formError, setFormError] = useState('')
  const [sent, setSent] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setTimeout(() => setMounted(true), 50)
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFormError('')

    if (!email) {
      setFormError('Veuillez saisir votre adresse email.')
      return
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      setFormError('Adresse email invalide.')
      return
    }

    setLoading(true)
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      })

      if (error) {
        setFormError(error.message || 'Une erreur est survenue. Réessayez.')
        setLoading(false)
        return
      }

      setSent(true)
    } catch (err) {
      setFormError('Une erreur inattendue est survenue.')
    } finally {
      setLoading(false)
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

        .fp {
          font-family: 'Jost', sans-serif;
          min-height: 100svh;
          display: grid;
          grid-template-columns: 1fr 420px;
          background: var(--bg);
          position: relative;
          overflow: hidden;
        }

        /* Grain */
        .fp::before {
          content: '';
          position: fixed;
          inset: 0;
          background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.04'/%3E%3C/svg%3E");
          background-size: 160px;
          pointer-events: none;
          z-index: 0;
          opacity: 0.6;
        }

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

        /* ══ LEFT — BRAND PANEL ══ */
        .fp-brand {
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

        .brand-steps {
          display: flex;
          flex-direction: column;
          gap: 18px;
          padding-top: 32px;
          border-top: 1px solid var(--border);
        }

        .step {
          display: flex;
          align-items: flex-start;
          gap: 14px;
        }

        .step-num {
          font-family: 'Cormorant Garamond', serif;
          font-size: 11px;
          font-weight: 600;
          letter-spacing: 0.1em;
          color: var(--orange);
          opacity: 0.7;
          min-width: 18px;
          padding-top: 1px;
        }

        .step-text {
          font-size: 12.5px;
          font-weight: 300;
          color: var(--muted);
          line-height: 1.55;
        }

        /* ══ RIGHT — FORM PANEL ══ */
        .fp-form {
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

        .fp-form.visible {
          opacity: 1;
          transform: translateY(0);
        }

        .ca {
          position: absolute;
          width: 28px; height: 28px;
          opacity: 0.22;
        }
        .ca-tl { top: 24px; left: 24px; border-top: 1px solid var(--violet); border-left: 1px solid var(--violet); }
        .ca-br { bottom: 24px; right: 24px; border-bottom: 1px solid var(--orange); border-right: 1px solid var(--orange); }

        /* Header */
        .fh { margin-bottom: 36px; }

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
          line-height: 1.6;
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

        /* Field */
        .field { position: relative; }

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

        .field.is-focus .field-lbl { color: rgba(108,63,200,0.8); }

        .field-row { position: relative; }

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

        .field-inp::placeholder { color: var(--dimmed); font-weight: 300; }

        .field-inp:focus {
          background: rgba(108,63,200,0.07);
          border-color: var(--border-focus);
          box-shadow: 0 0 0 3px rgba(108,63,200,0.09);
        }

        .field-inp:disabled { opacity: 0.45; cursor: not-allowed; }

        .field-icon {
          position: absolute;
          right: 13px; top: 50%;
          transform: translateY(-50%);
          color: var(--dimmed);
          display: flex;
          align-items: center;
          pointer-events: none;
        }

        /* Error */
        .alert-err {
          display: flex;
          align-items: center;
          gap: 9px;
          padding: 10px 13px;
          border: 1px solid rgba(239,68,68,0.2);
          border-radius: 8px;
          background: rgba(239,68,68,0.06);
          margin-top: 12px;
          animation: shake 0.28s ease;
        }

        @keyframes shake {
          0%,100% { transform:translateX(0); }
          30% { transform:translateX(-5px); }
          70% { transform:translateX(5px); }
        }

        .alert-err span { font-size: 12.5px; color: rgba(239,68,68,0.85); }

        /* Hint */
        .field-hint {
          font-size: 11.5px;
          font-weight: 300;
          color: var(--dimmed);
          margin-top: 8px;
          line-height: 1.5;
        }

        /* Submit */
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
          margin-top: 24px;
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

        /* Back to login */
        .back-row {
          display: flex;
          justify-content: center;
          margin-top: 20px;
        }

        .back-link {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-size: 12px;
          font-weight: 400;
          color: var(--dimmed);
          text-decoration: none;
          transition: color 0.18s;
          letter-spacing: 0.01em;
        }

        .back-link:hover { color: rgba(108,63,200,0.85); }

        /* ══ SUCCESS STATE ══ */
        .success-wrap {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          animation: fadeUp 0.5s ease both;
        }

        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(14px); }
          to   { opacity: 1; transform: translateY(0); }
        }

        .success-icon-wrap {
          width: 52px; height: 52px;
          border-radius: 50%;
          background: rgba(34,197,94,0.08);
          border: 1px solid rgba(34,197,94,0.2);
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 28px;
          animation: popIn 0.45s cubic-bezier(0.34,1.56,0.64,1) both;
        }

        @keyframes popIn {
          from { opacity: 0; transform: scale(0.6); }
          to   { opacity: 1; transform: scale(1); }
        }

        .success-icon-wrap svg {
          animation: drawCheck 0.4s ease 0.2s both;
        }

        @keyframes drawCheck {
          from { opacity: 0; transform: scale(0.5); }
          to   { opacity: 1; transform: scale(1); }
        }

        .success-label {
          font-size: 10.5px;
          font-weight: 600;
          letter-spacing: 0.16em;
          text-transform: uppercase;
          color: rgba(34,197,94,0.7);
          margin-bottom: 14px;
        }

        .success-title {
          font-family: 'Cormorant Garamond', serif;
          font-size: 32px;
          font-weight: 600;
          color: var(--text);
          line-height: 1.15;
          margin-bottom: 14px;
          letter-spacing: -0.01em;
        }

        .success-desc {
          font-size: 13.5px;
          font-weight: 300;
          color: var(--muted);
          line-height: 1.7;
          margin-bottom: 10px;
          max-width: 320px;
        }

        .success-email {
          display: inline-block;
          font-weight: 500;
          color: rgba(108,63,200,0.9);
          background: rgba(108,63,200,0.07);
          border: 1px solid rgba(108,63,200,0.15);
          border-radius: 6px;
          padding: 3px 10px;
          font-size: 13px;
          margin-bottom: 28px;
          word-break: break-all;
        }

        .success-rule {
          width: 100%;
          height: 1px;
          background: var(--border);
          margin-bottom: 22px;
        }

        .success-note {
          font-size: 12px;
          font-weight: 300;
          color: var(--dimmed);
          line-height: 1.6;
          margin-bottom: 24px;
        }

        .success-note strong {
          color: rgba(240,237,248,0.45);
          font-weight: 500;
        }

        .btn-outline {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          height: 42px;
          padding: 0 20px;
          background: transparent;
          border: 1px solid var(--border);
          border-radius: 8px;
          font-family: 'Jost', sans-serif;
          font-size: 12.5px;
          font-weight: 500;
          color: var(--muted);
          cursor: pointer;
          text-decoration: none;
          transition: border-color 0.18s, color 0.18s, background 0.18s;
        }

        .btn-outline:hover {
          border-color: rgba(255,255,255,0.15);
          color: var(--text);
          background: rgba(255,255,255,0.04);
        }

        /* ══ MOBILE ══ */
        @media (max-width: 860px) {
          .fp {
            grid-template-columns: 1fr;
            grid-template-rows: auto 1fr;
          }

          .fp-brand {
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

          .brand-steps { padding-top: 20px; }

          .fp-form { padding: 28px 24px 36px; }

          .fh { margin-bottom: 24px; }
          .fh-title { font-size: 28px; }
          .ca { display: none; }

          .field-inp { height: 44px; }

          .btn-submit { height: 48px; }

          .success-title { font-size: 26px; }
        }
      `}</style>

      <div className="fp">
        <div className="glow-a" />
        <div className="glow-b" />

        {/* ── Brand Panel ── */}
        <div className="fp-brand">
          <div className="brand-number">02 / Récupération</div>

          <h1 className="brand-headline">
            Un nouveau<br />
            <em>départ</em><br />
            en un clic.
          </h1>

          <div className="brand-rule" />

          <p className="brand-desc">
            Renseignez l'adresse email associée à votre compte. Nous vous enverrons un lien sécurisé pour réinitialiser votre mot de passe.
          </p>

          <div className="brand-steps">
            <div className="step">
              <span className="step-num">01</span>
              <span className="step-text">Saisissez votre email ci-contre</span>
            </div>
            <div className="step">
              <span className="step-num">02</span>
              <span className="step-text">Consultez votre boîte de réception (et les spams)</span>
            </div>
            <div className="step">
              <span className="step-num">03</span>
              <span className="step-text">Cliquez sur le lien et choisissez un nouveau mot de passe</span>
            </div>
          </div>
        </div>

        {/* ── Form Panel ── */}
        <div className={`fp-form ${mounted ? 'visible' : ''}`}>
          <div className="ca ca-tl" />
          <div className="ca ca-br" />

          {!sent ? (
            <>
              <div className="fh">
                <div className="fh-eyebrow">
                  <div className="fh-dot" />
                  <span>Mot de passe oublié</span>
                </div>
                <h2 className="fh-title">Réinitialisation</h2>
                <p className="fh-sub">
                  Vous vous souvenez ?{' '}
                  <Link to="/login">Retour à la connexion</Link>
                </p>
              </div>

              <form onSubmit={handleSubmit} noValidate>
                <div className={`field ${focusedField === 'email' ? 'is-focus' : ''}`}>
                  <label className="field-lbl" htmlFor="email">Adresse email</label>
                  <div className="field-row">
                    <input
                      id="email"
                      type="email"
                      className="field-inp"
                      placeholder="vous@exemple.com"
                      value={email}
                      onChange={e => { setEmail(e.target.value); setFormError('') }}
                      onFocus={() => setFocusedField('email')}
                      onBlur={() => setFocusedField(null)}
                      disabled={loading}
                      autoComplete="email"
                      required
                    />
                    <span className="field-icon">
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                        <path d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
                      </svg>
                    </span>
                  </div>
                  <p className="field-hint">
                    Le lien de réinitialisation est valable 60 minutes.
                  </p>
                </div>

                {formError && (
                  <div className="alert-err">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#EF4444" strokeWidth="2" style={{flexShrink:0}}>
                      <circle cx="12" cy="12" r="10"/>
                      <line x1="12" y1="8" x2="12" y2="12"/>
                      <line x1="12" y1="16" x2="12.01" y2="16"/>
                    </svg>
                    <span>{formError}</span>
                  </div>
                )}

                <button type="submit" className="btn-submit" disabled={loading}>
                  <div className="btn-inner">
                    {loading ? (
                      <>
                        <div className="loader" />
                        Envoi en cours…
                      </>
                    ) : (
                      <>
                        Envoyer le lien
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M5 12h14M12 5l7 7-7 7"/>
                        </svg>
                      </>
                    )}
                  </div>
                </button>
              </form>

              <div className="back-row">
                <Link to="/login" className="back-link">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M19 12H5M12 19l-7-7 7-7"/>
                  </svg>
                  Retour à la connexion
                </Link>
              </div>
            </>
          ) : (
            <div className="success-wrap">
              <div className="success-icon-wrap">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#22C55E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20,6 9,17 4,12"/>
                </svg>
              </div>

              <div className="success-label">Lien envoyé</div>

              <h2 className="success-title">
                Consultez<br />votre messagerie.
              </h2>

              <p className="success-desc">
                Un email de réinitialisation a été envoyé à :
              </p>

              <span className="success-email">{email}</span>

              <div className="success-rule" />

              <p className="success-note">
                Vous ne trouvez pas l'email ? Vérifiez votre dossier <strong>Spams</strong> ou <strong>Promotions</strong>. Le lien expire dans <strong>60 minutes</strong>.
              </p>

              <Link to="/login" className="btn-outline">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M19 12H5M12 19l-7-7 7-7"/>
                </svg>
                Retour à la connexion
              </Link>
            </div>
          )}
        </div>
      </div>
    </>
  )
}