// ========== REGISTER PAGE — LUXURY EDITORIAL DARK ==========
// Palette: Violet #6C3FC8 · Bleu #2B6FE8 · Orange #F97316
// Typo: Cormorant Garamond (display) + Jost (body)

import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthContext } from '../../../shared/contexts/AuthContext'
import { referralService } from '../../referral/services/referralService'
import { triggerWhatsAppPrompt } from '../hooks/useWhatsAppPrompt'
import { translateAuthError } from '../../../shared/utils/authErrors'   // <-- IMPORT AJOUTÉ

export default function Register() {
  const [formData, setFormData] = useState({
    nom: '', email: '', telephone: '', password: '', confirmPassword: ''
  })
  const [formError, setFormError] = useState('')
  const [referralInfo, setReferralInfo] = useState(null)
  const [focusedField, setFocusedField] = useState(null)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [currentStep, setCurrentStep] = useState(1)
  const [mounted, setMounted] = useState(false)

  const { register, loading, isAuthenticated } = useAuthContext()
  const navigate = useNavigate()

  useEffect(() => {
    const pendingReferral = sessionStorage.getItem('pendingReferral')
    if (pendingReferral) setReferralInfo(JSON.parse(pendingReferral))
    setTimeout(() => setMounted(true), 50)
  }, [])

  useEffect(() => {
    if (isAuthenticated) navigate('/dashboard')
  }, [isAuthenticated, navigate])

  useEffect(() => {
    const filled = [formData.nom, formData.email, formData.telephone, formData.password, formData.confirmPassword]
      .filter(Boolean).length
    setCurrentStep(Math.max(1, Math.ceil(filled / 2)))
  }, [formData])

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
    setFormError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFormError('')
    if (!formData.nom || !formData.email || !formData.telephone || !formData.password) {
      setFormError('Tous les champs sont obligatoires.')
      return
    }
    if (formData.password !== formData.confirmPassword) {
      setFormError('Les mots de passe ne correspondent pas.')
      return
    }
    if (formData.password.length < 6) {
      setFormError('Le mot de passe doit contenir au moins 6 caractères.')
      return
    }
    const result = await register({
      email: formData.email,
      password: formData.password,
      nom: formData.nom,
      telephone: formData.telephone,
    })
    if (!result.success) {
      setFormError(translateAuthError(result.error))   // <-- UTILISATION DE translateAuthError
      return
    }

    // Inscription réussie : on arme le popup d'abonnement à la chaîne
    // WhatsApp, qui s'affichera une fois arrivé sur le dashboard.
    triggerWhatsAppPrompt()

    if (result.success && referralInfo && result.data?.user) {
      await referralService.processReferralSignup(referralInfo.code, result.data.user.id, referralInfo.module)
      sessionStorage.removeItem('pendingReferral')
    }
  }

  const passwordStrength = () => {
    const p = formData.password
    if (!p) return null
    if (p.length < 6) return { level: 1, label: 'Faible', color: '#EF4444' }
    if (p.length < 10) return { level: 2, label: 'Moyen', color: '#F97316' }
    return { level: 3, label: 'Fort', color: '#22C55E' }
  }
  const strength = passwordStrength()

  const STEPS = [
    { n: 1, label: 'Identité', desc: 'Nom complet et téléphone' },
    { n: 2, label: 'Accès', desc: 'Email et mot de passe' },
    { n: 3, label: 'Confirmation', desc: 'Vérification du compte' },
  ]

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

        .rr {
          font-family: 'Jost', sans-serif;
          min-height: 100svh;
          display: grid;
          grid-template-columns: 1fr 460px;
          background: var(--bg);
          position: relative;
          overflow: hidden;
        }

        /* ── Noise grain ── */
        .rr::before {
          content: '';
          position: fixed;
          inset: 0;
          background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.04'/%3E%3C/svg%3E");
          background-size: 160px;
          pointer-events: none;
          z-index: 0;
          opacity: 0.6;
        }

        /* ── Glows ── */
        .glow-a {
          position: fixed; top: -180px; left: -100px;
          width: 520px; height: 520px;
          background: radial-gradient(ellipse, rgba(108,63,200,0.13) 0%, transparent 68%);
          pointer-events: none; z-index: 0;
        }
        .glow-b {
          position: fixed; bottom: -140px; right: -80px;
          width: 400px; height: 400px;
          background: radial-gradient(ellipse, rgba(249,115,22,0.07) 0%, transparent 68%);
          pointer-events: none; z-index: 0;
        }

        /* ══════════════════════════════
           LEFT — BRAND / STEPS PANEL
        ══════════════════════════════ */
        .rr-brand {
          display: flex;
          flex-direction: column;
          justify-content: center;
          padding: 64px 72px;
          position: relative;
          z-index: 1;
          border-right: 1px solid var(--border);
        }

        .brand-eyebrow {
          font-size: 10.5px;
          font-weight: 600;
          letter-spacing: 0.2em;
          text-transform: uppercase;
          color: var(--dimmed);
          margin-bottom: 44px;
        }

        .brand-headline {
          font-family: 'Cormorant Garamond', serif;
          font-size: clamp(40px, 4.5vw, 62px);
          font-weight: 500;
          line-height: 1.05;
          color: var(--text);
          letter-spacing: -0.01em;
          margin-bottom: 20px;
        }

        .brand-headline em {
          font-style: italic;
          background: linear-gradient(125deg, #C084FC 0%, #F97316 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .brand-rule {
          width: 32px; height: 1px;
          background: var(--violet);
          opacity: 0.5;
          margin-bottom: 48px;
        }

        /* Steps */
        .steps {
          display: flex;
          flex-direction: column;
        }

        .step {
          display: flex;
          align-items: flex-start;
          gap: 18px;
          padding: 18px 0;
          position: relative;
        }

        .step:not(:last-child)::after {
          content: '';
          position: absolute;
          left: 14px; top: 50px;
          height: calc(100% - 14px);
          width: 1px;
          background: var(--border);
        }

        .step-num {
          width: 30px; height: 30px;
          border-radius: 7px;
          display: grid;
          place-items: center;
          font-family: 'Jost', sans-serif;
          font-size: 12px;
          font-weight: 600;
          flex-shrink: 0;
          margin-top: 1px;
          transition: all 0.35s ease;
        }

        .step-num.done {
          background: rgba(34,197,94,0.12);
          border: 1px solid rgba(34,197,94,0.28);
          color: #22C55E;
        }
        .step-num.active {
          background: rgba(108,63,200,0.18);
          border: 1px solid rgba(108,63,200,0.42);
          color: #A78BFA;
        }
        .step-num.pending {
          background: rgba(255,255,255,0.03);
          border: 1px solid var(--border);
          color: var(--dimmed);
        }

        .step-info {}
        .step-label {
          font-family: 'Cormorant Garamond', serif;
          font-size: 17px;
          font-weight: 600;
          color: var(--text);
          margin-bottom: 2px;
          transition: color 0.3s;
        }
        .step.pending .step-label { color: var(--muted); }
        .step-desc {
          font-size: 12px;
          font-weight: 300;
          color: var(--dimmed);
          letter-spacing: 0.01em;
        }

        /* ══════════════════════════════
           RIGHT — FORM PANEL
        ══════════════════════════════ */
        .rr-form {
          display: flex;
          flex-direction: column;
          justify-content: center;
          padding: 48px 48px 48px;
          position: relative;
          z-index: 1;
          overflow-y: auto;
          opacity: 0;
          transform: translateY(16px);
          transition: opacity 0.55s ease, transform 0.55s ease;
        }

        .rr-form.visible {
          opacity: 1;
          transform: translateY(0);
        }

        /* Corner accents */
        .ca { position: absolute; width: 26px; height: 26px; opacity: 0.2; }
        .ca-tl { top: 22px; left: 22px; border-top: 1px solid var(--orange); border-left: 1px solid var(--orange); }
        .ca-br { bottom: 22px; right: 22px; border-bottom: 1px solid var(--violet); border-right: 1px solid var(--violet); }

        /* Header */
        .fh { margin-bottom: 28px; }

        .fh-eyebrow {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 14px;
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
          color: var(--orange);
          opacity: 0.8;
        }

        .fh-title {
          font-family: 'Cormorant Garamond', serif;
          font-size: 34px;
          font-weight: 600;
          color: var(--text);
          line-height: 1.1;
          margin-bottom: 7px;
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
          color: #A78BFA;
          border-color: rgba(108,63,200,0.5);
        }

        /* ── Referral banner ── */
        .alert-ref {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px 14px;
          border: 1px solid rgba(249,115,22,0.2);
          border-radius: 9px;
          background: rgba(249,115,22,0.06);
          margin-bottom: 20px;
          animation: fadeUp 0.4s ease;
        }

        .ref-avatar {
          width: 32px; height: 32px;
          background: rgba(249,115,22,0.12);
          border: 1px solid rgba(249,115,22,0.22);
          border-radius: 8px;
          display: grid;
          place-items: center;
          font-size: 14px;
          flex-shrink: 0;
        }

        .ref-text {
          font-size: 12.5px;
          font-weight: 300;
          color: var(--muted);
          line-height: 1.5;
        }

        .ref-text strong {
          color: var(--orange);
          font-weight: 600;
        }

        /* ── Fields ── */
        .fields {
          display: flex;
          flex-direction: column;
          gap: 13px;
          margin-bottom: 6px;
        }

        .fields-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 13px;
        }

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
          height: 44px;
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: 8px;
          padding: 0 40px 0 14px;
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
          box-shadow: 0 0 0 3px rgba(108,63,200,0.08);
        }

        .field-inp:disabled { opacity: 0.45; cursor: not-allowed; }

        .field-btn {
          position: absolute;
          right: 12px; top: 50%;
          transform: translateY(-50%);
          background: none; border: none; padding: 0;
          cursor: pointer;
          color: var(--dimmed);
          display: flex;
          align-items: center;
          transition: color 0.18s;
        }
        .field-btn:hover { color: rgba(255,255,255,0.5); }

        /* ── Password strength ── */
        .pwd-strength {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-top: 7px;
        }
        .pwd-bars { display: flex; gap: 3px; flex: 1; }
        .pwd-bar {
          height: 2px; flex: 1;
          border-radius: 100px;
          background: rgba(255,255,255,0.06);
          transition: background 0.35s ease;
        }
        .pwd-lbl {
          font-size: 10.5px;
          font-weight: 500;
          letter-spacing: 0.04em;
        }

        /* ── Error ── */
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

        .alert-err span { font-size: 12.5px; color: rgba(239,68,68,0.85); }

        /* ── Submit ── */
        .btn-submit {
          width: 100%;
          height: 50px;
          background: linear-gradient(130deg, #6C3FC8 0%, #F97316 100%);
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
          margin-top: 22px;
          margin-bottom: 16px;
        }

        .btn-submit::after {
          content: '';
          position: absolute; inset: 0;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.08), transparent);
          transform: translateX(-100%);
          transition: transform 0.6s ease;
        }
        .btn-submit:hover::after { transform: translateX(100%); }
        .btn-submit:hover:not(:disabled) {
          transform: translateY(-1px);
          box-shadow: 0 10px 36px rgba(108,63,200,0.32);
        }
        .btn-submit:active:not(:disabled) { transform: translateY(0); }
        .btn-submit:disabled { opacity: 0.5; cursor: not-allowed; transform: none; box-shadow: none; }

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

        .legal {
          font-size: 11px;
          font-weight: 300;
          color: var(--dimmed);
          text-align: center;
          line-height: 1.6;
          letter-spacing: 0.01em;
        }

        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(-6px); }
          to   { opacity: 1; transform: translateY(0); }
        }

        /* ══════════════════════════════
           MOBILE
        ══════════════════════════════ */
        @media (max-width: 880px) {
          .rr {
            grid-template-columns: 1fr;
            grid-template-rows: auto 1fr;
          }

          .rr-brand {
            border-right: none;
            border-bottom: 1px solid var(--border);
            padding: 28px 24px 24px;
            justify-content: flex-start;
          }

          .brand-eyebrow { margin-bottom: 16px; }

          .brand-headline {
            font-size: clamp(28px, 7vw, 38px);
            margin-bottom: 12px;
          }

          .brand-rule { margin-bottom: 0; display: none; }

          /* Steps condensés horizontalement sur mobile */
          .steps {
            flex-direction: row;
            gap: 0;
            margin-top: 18px;
          }

          .step {
            flex: 1;
            flex-direction: column;
            align-items: center;
            text-align: center;
            padding: 0;
            gap: 8px;
          }

          .step:not(:last-child)::after {
            display: none;
          }

          .step-label {
            font-size: 13px;
          }

          .step-desc {
            display: none;
          }

          /* Connecteur horizontal entre steps */
          .step:not(:last-child) {
            position: relative;
          }

          .step:not(:last-child)::before {
            content: '';
            position: absolute;
            right: -8px; top: 15px;
            width: 16px; height: 1px;
            background: var(--border);
          }

          .rr-form {
            padding: 28px 24px 36px;
          }

          .fh { margin-bottom: 20px; }
          .fh-title { font-size: 28px; }

          .ca { display: none; }

          .fields { gap: 11px; }
          .fields-row { grid-template-columns: 1fr; gap: 11px; }
          .field-inp { height: 43px; }
          .btn-submit { height: 48px; margin-top: 18px; }
        }
      `}</style>

      <div className="rr">
        <div className="glow-a" />
        <div className="glow-b" />

        {/* ── Brand / Steps Panel ── */}
        <div className="rr-brand">
          <div className="brand-eyebrow">02 / Rejoindre la communauté</div>

          <h1 className="brand-headline">
            Rejoignez des<br />
            milliers de<br />
            membres <em>actifs.</em>
          </h1>

          <div className="brand-rule" />

          <div className="steps">
            {STEPS.map(step => {
              const status = currentStep > step.n ? 'done' : currentStep === step.n ? 'active' : 'pending'
              return (
                <div key={step.n} className={`step ${status}`}>
                  <div className={`step-num ${status}`}>
                    {status === 'done' ? (
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <path d="M20 6L9 17l-5-5"/>
                      </svg>
                    ) : step.n}
                  </div>
                  <div className="step-info">
                    <div className="step-label">{step.label}</div>
                    <div className="step-desc">{step.desc}</div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* ── Form Panel ── */}
        <div className={`rr-form ${mounted ? 'visible' : ''}`}>
          <div className="ca ca-tl" />
          <div className="ca ca-br" />

          <div className="fh">
            <div className="fh-eyebrow">
              <div className="fh-dot" />
              <span>Inscription</span>
            </div>
            <h2 className="fh-title">Créer votre compte</h2>
            <p className="fh-sub">
              Déjà membre ?{' '}
              <Link to="/login">Se connecter</Link>
            </p>
          </div>

          {referralInfo && (
            <div className="alert-ref">
              <div className="ref-avatar">🎉</div>
              <div className="ref-text">
                Vous serez parrainé par <strong>{referralInfo.sponsorName}</strong> — vos avantages s'activent dès l'inscription.
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="fields">

              {/* Nom + Téléphone */}
              <div className="fields-row">
                <div className={`field ${focusedField === 'nom' ? 'is-focus' : ''}`}>
                  <label className="field-lbl" htmlFor="nom">Nom complet</label>
                  <div className="field-row">
                    <input
                      id="nom" name="nom" type="text"
                      className="field-inp"
                      placeholder="Jean Dupont"
                      value={formData.nom}
                      onChange={handleChange}
                      onFocus={() => setFocusedField('nom')}
                      onBlur={() => setFocusedField(null)}
                      disabled={loading} required
                    />
                    <span className="field-btn" style={{ cursor: 'default' }}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                        <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2M12 11a4 4 0 100-8 4 4 0 000 8z"/>
                      </svg>
                    </span>
                  </div>
                </div>

                <div className={`field ${focusedField === 'telephone' ? 'is-focus' : ''}`}>
                  <label className="field-lbl" htmlFor="telephone">Téléphone</label>
                  <div className="field-row">
                    <input
                      id="telephone" name="telephone" type="tel"
                      className="field-inp"
                      placeholder="+229 97 00 00 00"
                      value={formData.telephone}
                      onChange={handleChange}
                      onFocus={() => setFocusedField('telephone')}
                      onBlur={() => setFocusedField(null)}
                      disabled={loading} required
                    />
                    <span className="field-btn" style={{ cursor: 'default' }}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                        <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 8.67a19.79 19.79 0 01-3.07-8.63A2 2 0 012 0h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.09 7.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 012 14.92v2z"/>
                      </svg>
                    </span>
                  </div>
                </div>
              </div>

              {/* Email */}
              <div className={`field ${focusedField === 'email' ? 'is-focus' : ''}`}>
                <label className="field-lbl" htmlFor="email">Adresse email</label>
                <div className="field-row">
                  <input
                    id="email" name="email" type="email"
                    className="field-inp"
                    placeholder="vous@exemple.com"
                    value={formData.email}
                    onChange={handleChange}
                    onFocus={() => setFocusedField('email')}
                    onBlur={() => setFocusedField(null)}
                    disabled={loading} required
                  />
                  <span className="field-btn" style={{ cursor: 'default' }}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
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
                    id="password" name="password"
                    type={showPassword ? 'text' : 'password'}
                    className="field-inp"
                    placeholder="••••••••"
                    value={formData.password}
                    onChange={handleChange}
                    onFocus={() => setFocusedField('password')}
                    onBlur={() => setFocusedField(null)}
                    disabled={loading} required
                  />
                  <button type="button" className="field-btn" onClick={() => setShowPassword(v => !v)} tabIndex={-1}>
                    {showPassword ? (
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                        <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24"/>
                        <line x1="1" y1="1" x2="23" y2="23"/>
                      </svg>
                    ) : (
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                        <circle cx="12" cy="12" r="3"/>
                      </svg>
                    )}
                  </button>
                </div>
                {strength && (
                  <div className="pwd-strength">
                    <div className="pwd-bars">
                      {[1,2,3].map(i => (
                        <div key={i} className="pwd-bar" style={{
                          background: i <= strength.level ? strength.color : undefined
                        }} />
                      ))}
                    </div>
                    <span className="pwd-lbl" style={{ color: strength.color }}>{strength.label}</span>
                  </div>
                )}
              </div>

              {/* Confirm Password */}
              <div className={`field ${focusedField === 'confirmPassword' ? 'is-focus' : ''}`}>
                <label className="field-lbl" htmlFor="confirmPassword">Confirmer le mot de passe</label>
                <div className="field-row">
                  <input
                    id="confirmPassword" name="confirmPassword"
                    type={showConfirm ? 'text' : 'password'}
                    className="field-inp"
                    placeholder="••••••••"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    onFocus={() => setFocusedField('confirmPassword')}
                    onBlur={() => setFocusedField(null)}
                    disabled={loading} required
                  />
                  <button type="button" className="field-btn" onClick={() => setShowConfirm(v => !v)} tabIndex={-1}>
                    {formData.confirmPassword && formData.confirmPassword === formData.password ? (
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#22C55E" strokeWidth="2.5">
                        <path d="M20 6L9 17l-5-5"/>
                      </svg>
                    ) : (
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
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
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#EF4444" strokeWidth="2" style={{ flexShrink: 0 }}>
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
                    Inscription en cours…
                  </>
                ) : (
                  <>
                    Créer mon compte
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M5 12h14M12 5l7 7-7 7"/>
                    </svg>
                  </>
                )}
              </div>
            </button>

            <p className="legal">
              En créant un compte, vous acceptez les conditions du programme de parrainage et autorisez votre parrain à bénéficier de vos activités.
            </p>
          </form>
        </div>
      </div>
    </>
  )
}