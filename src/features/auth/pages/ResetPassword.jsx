// ========== RESET PASSWORD PAGE — LUXURY EDITORIAL DARK ==========
// Palette: Violet #6C3FC8 · Bleu #2B6FE8 · Orange #F97316 · Blanc #FFFFFF
// Typo: Cormorant Garamond (display) + Jost (body)

import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../../../shared/lib/supabase'

// Indicateur de force du mot de passe
function getStrength(pwd) {
  if (!pwd) return { score: 0, label: '', color: 'transparent' }
  let score = 0
  if (pwd.length >= 8)  score++
  if (pwd.length >= 12) score++
  if (/[A-Z]/.test(pwd)) score++
  if (/[0-9]/.test(pwd)) score++
  if (/[^A-Za-z0-9]/.test(pwd)) score++

  if (score <= 1) return { score, label: 'Trop faible',  color: '#EF4444' }
  if (score === 2) return { score, label: 'Faible',       color: '#F97316' }
  if (score === 3) return { score, label: 'Moyen',        color: '#EAB308' }
  if (score === 4) return { score, label: 'Fort',         color: '#22C55E' }
  return              { score, label: 'Excellent',    color: '#6C3FC8' }
}

export default function ResetPassword() {
  const [password, setPassword]         = useState('')
  const [confirm, setConfirm]           = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm]   = useState(false)
  const [focusedField, setFocusedField] = useState(null)
  const [loading, setLoading]           = useState(false)
  const [formError, setFormError]       = useState('')
  const [ready, setReady]               = useState(false)   // token valide reçu
  const [invalid, setInvalid]           = useState(false)   // lien invalide/expiré
  const [done, setDone]                 = useState(false)   // succès
  const [mounted, setMounted]           = useState(false)

  const navigate = useNavigate()
  const strength = getStrength(password)

  useEffect(() => {
    setTimeout(() => setMounted(true), 50)

    // Supabase fire PASSWORD_RECOVERY quand le token dans l'URL est valide
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') {
        setReady(true)
      }
    })

    // Sécurité : si après 4s aucun event PASSWORD_RECOVERY → lien invalide ou expiré
    const timeout = setTimeout(() => {
      setInvalid(prev => {
        if (!ready) return true
        return prev
      })
    }, 4000)

    return () => {
      subscription.unsubscribe()
      clearTimeout(timeout)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Quand `ready` passe à true, annuler le flag invalid
  useEffect(() => {
    if (ready) setInvalid(false)
  }, [ready])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFormError('')

    if (password.length < 8) {
      setFormError('Le mot de passe doit contenir au moins 8 caractères.')
      return
    }
    if (strength.score < 2) {
      setFormError('Mot de passe trop faible. Ajoutez des chiffres ou des caractères spéciaux.')
      return
    }
    if (password !== confirm) {
      setFormError('Les mots de passe ne correspondent pas.')
      return
    }

    setLoading(true)
    const { error } = await supabase.auth.updateUser({ password })
    setLoading(false)

    if (error) {
      setFormError(error.message || 'Une erreur est survenue. Réessayez.')
      return
    }

    setDone(true)
    // Redirection auto vers le dashboard après 3s
    setTimeout(() => navigate('/dashboard'), 3000)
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

        .rp {
          font-family: 'Jost', sans-serif;
          min-height: 100svh;
          display: grid;
          grid-template-columns: 1fr 420px;
          background: var(--bg);
          position: relative;
          overflow: hidden;
        }

        .rp::before {
          content: '';
          position: fixed; inset: 0;
          background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.04'/%3E%3C/svg%3E");
          background-size: 160px;
          pointer-events: none; z-index: 0; opacity: 0.6;
        }

        .glow-a {
          position: fixed; top: -180px; right: -120px;
          width: 560px; height: 560px;
          background: radial-gradient(ellipse, rgba(108,63,200,0.14) 0%, transparent 68%);
          pointer-events: none; z-index: 0;
        }
        .glow-b {
          position: fixed; bottom: -160px; left: -80px;
          width: 420px; height: 420px;
          background: radial-gradient(ellipse, rgba(43,111,232,0.09) 0%, transparent 68%);
          pointer-events: none; z-index: 0;
        }

        /* ══ BRAND PANEL ══ */
        .rp-brand {
          display: flex; flex-direction: column;
          justify-content: flex-end;
          padding: 56px 64px;
          position: relative; z-index: 1;
          border-right: 1px solid var(--border);
        }

        .brand-number {
          font-family: 'Cormorant Garamond', serif;
          font-size: 11px; font-weight: 500;
          letter-spacing: 0.22em; text-transform: uppercase;
          color: var(--dimmed); margin-bottom: 48px;
        }

        .brand-headline {
          font-family: 'Cormorant Garamond', serif;
          font-size: clamp(48px, 5.5vw, 76px);
          font-weight: 500; line-height: 1.0;
          color: var(--text); letter-spacing: -0.01em;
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
          width: 32px; height: 1px;
          background: var(--orange);
          margin-bottom: 24px; opacity: 0.7;
        }

        .brand-desc {
          font-size: 13.5px; font-weight: 300;
          color: var(--muted); line-height: 1.75;
          max-width: 340px; margin-bottom: 56px;
        }

        .brand-tips {
          display: flex; flex-direction: column;
          gap: 14px; padding-top: 32px;
          border-top: 1px solid var(--border);
        }

        .tip {
          display: flex; align-items: center; gap: 12px;
        }

        .tip-dot {
          width: 4px; height: 4px;
          border-radius: 50%;
          background: var(--orange);
          opacity: 0.55; flex-shrink: 0;
        }

        .tip-text {
          font-size: 12.5px; font-weight: 300;
          color: var(--muted); line-height: 1.5;
        }

        /* ══ FORM PANEL ══ */
        .rp-form {
          display: flex; flex-direction: column;
          justify-content: center;
          padding: 56px 48px;
          position: relative; z-index: 1;
          opacity: 0; transform: translateY(16px);
          transition: opacity 0.55s ease, transform 0.55s ease;
        }

        .rp-form.visible { opacity: 1; transform: translateY(0); }

        .ca { position: absolute; width: 28px; height: 28px; opacity: 0.22; }
        .ca-tl { top: 24px; left: 24px; border-top: 1px solid var(--violet); border-left: 1px solid var(--violet); }
        .ca-br { bottom: 24px; right: 24px; border-bottom: 1px solid var(--orange); border-right: 1px solid var(--orange); }

        /* Header */
        .fh { margin-bottom: 32px; }

        .fh-eyebrow {
          display: flex; align-items: center; gap: 10px;
          margin-bottom: 16px;
        }

        .fh-dot {
          width: 5px; height: 5px;
          background: var(--orange); border-radius: 50%;
          animation: blink 2.5s ease-in-out infinite;
        }

        @keyframes blink { 0%,100%{opacity:1} 50%{opacity:0.35} }

        .fh-eyebrow span {
          font-size: 10.5px; font-weight: 600;
          letter-spacing: 0.16em; text-transform: uppercase;
          color: var(--violet);
        }

        .fh-title {
          font-family: 'Cormorant Garamond', serif;
          font-size: 36px; font-weight: 600;
          color: var(--text); line-height: 1.1;
          margin-bottom: 8px;
        }

        .fh-sub {
          font-size: 13px; font-weight: 300;
          color: var(--muted);
        }

        /* Fields */
        .fields { display: flex; flex-direction: column; gap: 18px; }

        .field { position: relative; }

        .field-lbl {
          display: block; font-size: 10px; font-weight: 600;
          letter-spacing: 0.14em; text-transform: uppercase;
          color: var(--dimmed); margin-bottom: 7px;
          transition: color 0.2s;
        }

        .field.is-focus .field-lbl { color: rgba(108,63,200,0.8); }

        .field-row { position: relative; }

        .field-inp {
          width: 100%; height: 46px;
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: 9px;
          padding: 0 42px 0 15px;
          font-family: 'Jost', sans-serif;
          font-size: 13.5px; font-weight: 400;
          color: var(--text); outline: none;
          transition: background 0.2s, border-color 0.2s, box-shadow 0.2s;
        }

        .field-inp::placeholder { color: var(--dimmed); font-weight: 300; }

        .field-inp:focus {
          background: rgba(108,63,200,0.07);
          border-color: var(--border-focus);
          box-shadow: 0 0 0 3px rgba(108,63,200,0.09);
        }

        .field-inp.match {
          border-color: rgba(34,197,94,0.35);
          box-shadow: 0 0 0 3px rgba(34,197,94,0.06);
        }

        .field-inp.mismatch {
          border-color: rgba(239,68,68,0.35);
          box-shadow: 0 0 0 3px rgba(239,68,68,0.06);
        }

        .field-inp:disabled { opacity: 0.45; cursor: not-allowed; }

        .field-btn {
          position: absolute; right: 13px; top: 50%;
          transform: translateY(-50%);
          background: none; border: none; padding: 0;
          cursor: pointer; color: var(--dimmed);
          display: flex; align-items: center;
          transition: color 0.18s;
        }
        .field-btn:hover { color: rgba(255,255,255,0.55); }

        /* Strength bar */
        .strength-wrap { margin-top: 8px; }

        .strength-bar {
          width: 100%; height: 3px;
          background: rgba(255,255,255,0.06);
          border-radius: 2px;
          overflow: hidden;
          margin-bottom: 5px;
        }

        .strength-fill {
          height: 100%; border-radius: 2px;
          transition: width 0.35s ease, background 0.35s ease;
        }

        .strength-label {
          font-size: 11px; font-weight: 400;
          letter-spacing: 0.03em;
          transition: color 0.3s;
        }

        /* Match indicator */
        .match-hint {
          display: flex; align-items: center; gap: 5px;
          margin-top: 7px; font-size: 11.5px; font-weight: 400;
        }

        /* Error */
        .alert-err {
          display: flex; align-items: center; gap: 9px;
          padding: 10px 13px;
          border: 1px solid rgba(239,68,68,0.2);
          border-radius: 8px;
          background: rgba(239,68,68,0.06);
          animation: shake 0.28s ease;
        }

        @keyframes shake {
          0%,100%{transform:translateX(0)} 30%{transform:translateX(-5px)} 70%{transform:translateX(5px)}
        }

        .alert-err span { font-size: 12.5px; color: rgba(239,68,68,0.85); }

        /* Submit */
        .btn-submit {
          width: 100%; height: 50px;
          background: linear-gradient(130deg, #6C3FC8 0%, #2B6FE8 100%);
          border: none; border-radius: 10px;
          font-family: 'Jost', sans-serif;
          font-size: 13.5px; font-weight: 600;
          letter-spacing: 0.04em; color: #fff;
          cursor: pointer; position: relative; overflow: hidden;
          transition: opacity 0.2s, transform 0.2s, box-shadow 0.3s;
        }

        .btn-submit::after {
          content: '';
          position: absolute; inset: 0;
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
        .btn-submit:disabled { opacity: 0.5; cursor: not-allowed; }

        .btn-inner {
          display: flex; align-items: center;
          justify-content: center; gap: 7px;
        }

        .loader {
          width: 15px; height: 15px;
          border: 1.5px solid rgba(255,255,255,0.25);
          border-top-color: #fff; border-radius: 50%;
          animation: spin 0.75s linear infinite;
        }

        @keyframes spin { to { transform: rotate(360deg); } }

        /* ══ LOADING STATE ══ */
        .state-loading {
          display: flex; flex-direction: column;
          align-items: flex-start; gap: 16px;
        }

        .pulse-bar {
          height: 3px; border-radius: 2px;
          background: linear-gradient(90deg, var(--violet), var(--blue));
          animation: pulse-w 1.8s ease-in-out infinite;
        }

        @keyframes pulse-w {
          0%,100% { width: 40px; opacity: 0.4; }
          50% { width: 120px; opacity: 1; }
        }

        .state-loading p {
          font-size: 13px; font-weight: 300;
          color: var(--muted);
        }

        /* ══ INVALID STATE ══ */
        .state-invalid {
          display: flex; flex-direction: column;
          align-items: flex-start;
          animation: fadeUp 0.45s ease both;
        }

        .invalid-icon {
          width: 52px; height: 52px; border-radius: 50%;
          background: rgba(239,68,68,0.08);
          border: 1px solid rgba(239,68,68,0.2);
          display: flex; align-items: center;
          justify-content: center; margin-bottom: 28px;
        }

        .invalid-label {
          font-size: 10.5px; font-weight: 600;
          letter-spacing: 0.16em; text-transform: uppercase;
          color: rgba(239,68,68,0.7); margin-bottom: 14px;
        }

        .invalid-title {
          font-family: 'Cormorant Garamond', serif;
          font-size: 32px; font-weight: 600;
          color: var(--text); line-height: 1.15;
          margin-bottom: 14px;
        }

        .invalid-desc {
          font-size: 13.5px; font-weight: 300;
          color: var(--muted); line-height: 1.7;
          margin-bottom: 28px; max-width: 300px;
        }

        /* ══ SUCCESS STATE ══ */
        .state-done {
          display: flex; flex-direction: column;
          align-items: flex-start;
          animation: fadeUp 0.5s ease both;
        }

        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(14px); }
          to   { opacity: 1; transform: translateY(0); }
        }

        .done-icon {
          width: 52px; height: 52px; border-radius: 50%;
          background: rgba(34,197,94,0.08);
          border: 1px solid rgba(34,197,94,0.2);
          display: flex; align-items: center;
          justify-content: center; margin-bottom: 28px;
          animation: popIn 0.45s cubic-bezier(0.34,1.56,0.64,1) both;
        }

        @keyframes popIn {
          from { opacity: 0; transform: scale(0.6); }
          to   { opacity: 1; transform: scale(1); }
        }

        .done-label {
          font-size: 10.5px; font-weight: 600;
          letter-spacing: 0.16em; text-transform: uppercase;
          color: rgba(34,197,94,0.7); margin-bottom: 14px;
        }

        .done-title {
          font-family: 'Cormorant Garamond', serif;
          font-size: 32px; font-weight: 600;
          color: var(--text); line-height: 1.15;
          margin-bottom: 14px; letter-spacing: -0.01em;
        }

        .done-desc {
          font-size: 13.5px; font-weight: 300;
          color: var(--muted); line-height: 1.7;
          margin-bottom: 28px; max-width: 300px;
        }

        .redirect-bar-wrap {
          width: 100%; margin-bottom: 24px;
        }

        .redirect-label {
          font-size: 11px; font-weight: 300;
          color: var(--dimmed); margin-bottom: 8px;
        }

        .redirect-track {
          width: 100%; height: 2px;
          background: rgba(255,255,255,0.06);
          border-radius: 2px; overflow: hidden;
        }

        .redirect-fill {
          height: 100%;
          background: linear-gradient(90deg, var(--violet), var(--blue));
          border-radius: 2px;
          animation: redirect-progress 3s linear forwards;
        }

        @keyframes redirect-progress {
          from { width: 0%; }
          to   { width: 100%; }
        }

        /* Shared action button */
        .btn-outline {
          display: inline-flex; align-items: center; gap: 7px;
          height: 42px; padding: 0 20px;
          background: transparent;
          border: 1px solid var(--border); border-radius: 8px;
          font-family: 'Jost', sans-serif;
          font-size: 12.5px; font-weight: 500;
          color: var(--muted); cursor: pointer;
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
          .rp {
            grid-template-columns: 1fr;
            grid-template-rows: auto 1fr;
          }
          .rp-brand {
            border-right: none; border-bottom: 1px solid var(--border);
            padding: 32px 24px 28px; justify-content: flex-start;
          }
          .brand-number { margin-bottom: 20px; }
          .brand-headline { font-size: clamp(32px, 8vw, 44px); margin-bottom: 14px; }
          .brand-rule { margin-bottom: 14px; }
          .brand-desc { font-size: 13px; margin-bottom: 24px; max-width: 100%; }
          .brand-tips { padding-top: 20px; }
          .rp-form { padding: 28px 24px 36px; }
          .fh { margin-bottom: 24px; }
          .fh-title { font-size: 28px; }
          .ca { display: none; }
          .field-inp { height: 44px; }
          .btn-submit { height: 48px; }
          .done-title, .invalid-title { font-size: 26px; }
        }
      `}</style>

      <div className="rp">
        <div className="glow-a" />
        <div className="glow-b" />

        {/* ── Brand Panel ── */}
        <div className="rp-brand">
          <div className="brand-number">03 / Nouveau mot de passe</div>

          <h1 className="brand-headline">
            Votre compte,<br />
            <em>sécurisé</em><br />
            à nouveau.
          </h1>

          <div className="brand-rule" />

          <p className="brand-desc">
            Choisissez un mot de passe robuste que vous n'utilisez pas ailleurs. Votre sécurité est notre priorité.
          </p>

          <div className="brand-tips">
            <div className="tip">
              <div className="tip-dot" />
              <span className="tip-text">Au moins 8 caractères</span>
            </div>
            <div className="tip">
              <div className="tip-dot" />
              <span className="tip-text">Mélangez majuscules, chiffres et symboles</span>
            </div>
            <div className="tip">
              <div className="tip-dot" />
              <span className="tip-text">N'utilisez pas un mot de passe déjà connu</span>
            </div>
            <div className="tip">
              <div className="tip-dot" />
              <span className="tip-text">Un gestionnaire de mots de passe est votre meilleur allié</span>
            </div>
          </div>
        </div>

        {/* ── Form Panel ── */}
        <div className={`rp-form ${mounted ? 'visible' : ''}`}>
          <div className="ca ca-tl" />
          <div className="ca ca-br" />

          {/* État 1 : attente du token */}
          {!ready && !invalid && !done && (
            <div className="state-loading">
              <div className="pulse-bar" />
              <p>Vérification du lien en cours…</p>
            </div>
          )}

          {/* État 2 : lien invalide ou expiré */}
          {invalid && !ready && !done && (
            <div className="state-invalid">
              <div className="invalid-icon">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#EF4444" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10"/>
                  <line x1="15" y1="9" x2="9" y2="15"/>
                  <line x1="9" y1="9" x2="15" y2="15"/>
                </svg>
              </div>
              <div className="invalid-label">Lien invalide</div>
              <h2 className="invalid-title">
                Ce lien a<br />expiré.
              </h2>
              <p className="invalid-desc">
                Le lien de réinitialisation est valable 60 minutes et ne peut être utilisé qu'une seule fois. Veuillez en demander un nouveau.
              </p>
              <Link to="/forgot-password" className="btn-outline">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="1,4 1,10 7,10"/><path d="M3.51 15a9 9 0 1 0 .49-3.51"/>
                </svg>
                Demander un nouveau lien
              </Link>
            </div>
          )}

          {/* État 3 : formulaire */}
          {ready && !done && (
            <>
              <div className="fh">
                <div className="fh-eyebrow">
                  <div className="fh-dot" />
                  <span>Réinitialisation</span>
                </div>
                <h2 className="fh-title">Nouveau mot<br />de passe</h2>
                <p className="fh-sub">Choisissez-en un que vous seul connaissez.</p>
              </div>

              <form onSubmit={handleSubmit} noValidate>
                <div className="fields">

                  {/* Nouveau mot de passe */}
                  <div className={`field ${focusedField === 'password' ? 'is-focus' : ''}`}>
                    <label className="field-lbl" htmlFor="password">Nouveau mot de passe</label>
                    <div className="field-row">
                      <input
                        id="password"
                        type={showPassword ? 'text' : 'password'}
                        className="field-inp"
                        placeholder="••••••••"
                        value={password}
                        onChange={e => { setPassword(e.target.value); setFormError('') }}
                        onFocus={() => setFocusedField('password')}
                        onBlur={() => setFocusedField(null)}
                        disabled={loading}
                        autoComplete="new-password"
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

                    {/* Barre de force */}
                    {password && (
                      <div className="strength-wrap">
                        <div className="strength-bar">
                          <div
                            className="strength-fill"
                            style={{
                              width: `${(strength.score / 5) * 100}%`,
                              background: strength.color,
                            }}
                          />
                        </div>
                        <span className="strength-label" style={{ color: strength.color }}>
                          {strength.label}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Confirmation */}
                  <div className={`field ${focusedField === 'confirm' ? 'is-focus' : ''}`}>
                    <label className="field-lbl" htmlFor="confirm">Confirmer le mot de passe</label>
                    <div className="field-row">
                      <input
                        id="confirm"
                        type={showConfirm ? 'text' : 'password'}
                        className={`field-inp ${
                          confirm
                            ? password === confirm ? 'match' : 'mismatch'
                            : ''
                        }`}
                        placeholder="••••••••"
                        value={confirm}
                        onChange={e => { setConfirm(e.target.value); setFormError('') }}
                        onFocus={() => setFocusedField('confirm')}
                        onBlur={() => setFocusedField(null)}
                        disabled={loading}
                        autoComplete="new-password"
                        required
                      />
                      <button
                        type="button"
                        className="field-btn"
                        onClick={() => setShowConfirm(v => !v)}
                        tabIndex={-1}
                      >
                        {showConfirm ? (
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

                    {/* Indicateur correspondance */}
                    {confirm && (
                      <div className="match-hint">
                        {password === confirm ? (
                          <>
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#22C55E" strokeWidth="2.5"><polyline points="20,6 9,17 4,12"/></svg>
                            <span style={{ color: 'rgba(34,197,94,0.75)', fontSize: '11.5px' }}>Les mots de passe correspondent</span>
                          </>
                        ) : (
                          <>
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#EF4444" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                            <span style={{ color: 'rgba(239,68,68,0.75)', fontSize: '11.5px' }}>Ne correspondent pas encore</span>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {formError && (
                  <div className="alert-err" style={{ marginTop: '16px' }}>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#EF4444" strokeWidth="2" style={{flexShrink:0}}>
                      <circle cx="12" cy="12" r="10"/>
                      <line x1="12" y1="8" x2="12" y2="12"/>
                      <line x1="12" y1="16" x2="12.01" y2="16"/>
                    </svg>
                    <span>{formError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  className="btn-submit"
                  disabled={loading || password !== confirm || !password}
                  style={{ marginTop: '24px' }}
                >
                  <div className="btn-inner">
                    {loading ? (
                      <>
                        <div className="loader" />
                        Enregistrement…
                      </>
                    ) : (
                      <>
                        Enregistrer le mot de passe
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M5 12h14M12 5l7 7-7 7"/>
                        </svg>
                      </>
                    )}
                  </div>
                </button>
              </form>
            </>
          )}

          {/* État 4 : succès */}
          {done && (
            <div className="state-done">
              <div className="done-icon">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#22C55E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20,6 9,17 4,12"/>
                </svg>
              </div>

              <div className="done-label">Mot de passe mis à jour</div>

              <h2 className="done-title">
                Tout est<br />en ordre.
              </h2>

              <p className="done-desc">
                Votre mot de passe a été réinitialisé avec succès. Vous allez être redirigé vers votre tableau de bord.
              </p>

              <div className="redirect-bar-wrap">
                <p className="redirect-label">Redirection en cours…</p>
                <div className="redirect-track">
                  <div className="redirect-fill" />
                </div>
              </div>

              <Link to="/dashboard" className="btn-outline">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M5 12h14M12 5l7 7-7 7"/>
                </svg>
                Aller au dashboard maintenant
              </Link>
            </div>
          )}
        </div>
      </div>
    </>
  )
}