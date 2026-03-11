// ========== BLOC 3 — REGISTER PAGE ==========
// Charte: Violet #6C3FC8 · Bleu #2B6FE8 · Orange #F97316 · Blanc #FFFFFF
// Style: Chirurgicalement épuré, Ultra-professionnel

import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthContext } from '../../../shared/contexts/AuthContext'
import { referralService } from '../../referral/services/referralService'

const Field = ({ id, label, type = 'text', placeholder, value, onChange, disabled, focusedField, setFocusedField, icon }) => (
  <div className={`field-wrap ${focusedField === id ? 'focused' : ''}`}>
    <label className="field-label" htmlFor={id}>{label}</label>
    <div className="field-input-wrap">
      <input
        id={id}
        name={id}
        type={type}
        className="field-input"
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        onFocus={() => setFocusedField(id)}
        onBlur={() => setFocusedField(null)}
        disabled={disabled}
        required
      />
      {icon && (
        <span className="field-icon">{icon}</span>
      )}
    </div>
  </div>
)

const StepDot = ({ step, currentStep }) => (
  <div style={{
    width: 8, height: 8,
    borderRadius: '50%',
    background: step <= currentStep ? '#6C3FC8' : 'rgba(255,255,255,0.1)',
    transition: 'background 0.3s',
  }} />
)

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

  const { register, loading, isAuthenticated } = useAuthContext()
  const navigate = useNavigate()

  useEffect(() => {
    const pendingReferral = sessionStorage.getItem('pendingReferral')
    if (pendingReferral) setReferralInfo(JSON.parse(pendingReferral))
  }, [])

  useEffect(() => {
    if (isAuthenticated) navigate('/dashboard')
  }, [isAuthenticated, navigate])

  // Track form progress for step indicator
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
      setFormError('Tous les champs sont obligatoires')
      return
    }
    if (formData.password !== formData.confirmPassword) {
      setFormError('Les mots de passe ne correspondent pas')
      return
    }
    if (formData.password.length < 6) {
      setFormError('Le mot de passe doit contenir au moins 6 caractères')
      return
    }

    const result = await register({
      email: formData.email,
      password: formData.password,
      nom: formData.nom,
      telephone: formData.telephone,
    })

    if (!result.success) {
      setFormError(result.error?.message || "Erreur lors de l'inscription")
      return
    }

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

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:wght@300;400;500&display=swap');

        .register-root {
          font-family: 'DM Sans', sans-serif;
          min-height: 100vh;
          display: flex;
          background: #0D0A1A;
          position: relative;
          overflow: hidden;
        }

        .register-root::before {
          content: '';
          position: absolute;
          top: -20%;
          left: -10%;
          width: 600px;
          height: 600px;
          background: radial-gradient(ellipse, rgba(108,63,200,0.14) 0%, transparent 65%);
          pointer-events: none;
        }

        .register-root::after {
          content: '';
          position: absolute;
          bottom: -20%;
          right: -10%;
          width: 500px;
          height: 500px;
          background: radial-gradient(ellipse, rgba(249,115,22,0.08) 0%, transparent 65%);
          pointer-events: none;
        }

        /* Left panel */
        .register-brand {
          flex: 1;
          display: flex;
          flex-direction: column;
          justify-content: center;
          padding: 80px 72px;
          position: relative;
          z-index: 1;
        }

        .brand-logo {
          font-family: 'Syne', sans-serif;
          font-size: 22px;
          font-weight: 800;
          color: #fff;
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 64px;
        }

        .logo-box {
          width: 38px; height: 38px;
          background: linear-gradient(135deg, #6C3FC8, #2B6FE8);
          border-radius: 10px;
          display: flex; align-items: center; justify-content: center;
          font-size: 16px;
        }

        .steps-list {
          display: flex;
          flex-direction: column;
          gap: 0;
        }

        .step-item {
          display: flex;
          align-items: flex-start;
          gap: 20px;
          padding: 20px 0;
          position: relative;
        }

        .step-item:not(:last-child)::after {
          content: '';
          position: absolute;
          left: 15px;
          top: 52px;
          height: calc(100% - 12px);
          width: 1px;
          background: rgba(255,255,255,0.06);
        }

        .step-num {
          width: 32px;
          height: 32px;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-family: 'Syne', sans-serif;
          font-size: 13px;
          font-weight: 700;
          flex-shrink: 0;
          margin-top: 2px;
          transition: all 0.3s;
        }

        .step-num.done {
          background: rgba(34,197,94,0.15);
          border: 1px solid rgba(34,197,94,0.3);
          color: #22C55E;
        }

        .step-num.active {
          background: rgba(108,63,200,0.2);
          border: 1px solid rgba(108,63,200,0.4);
          color: #6C3FC8;
        }

        .step-num.pending {
          background: rgba(255,255,255,0.03);
          border: 1px solid rgba(255,255,255,0.08);
          color: rgba(255,255,255,0.2);
        }

        .step-content {}
        .step-label {
          font-family: 'Syne', sans-serif;
          font-size: 15px;
          font-weight: 600;
          color: rgba(255,255,255,0.85);
          margin-bottom: 3px;
        }
        .step-desc {
          font-size: 13px;
          color: rgba(255,255,255,0.3);
          font-weight: 300;
        }

        /* Divider */
        .reg-divider {
          width: 1px;
          background: linear-gradient(to bottom, transparent, rgba(255,255,255,0.06) 20%, rgba(255,255,255,0.06) 80%, transparent);
          margin: 40px 0;
          flex-shrink: 0;
        }

        /* Form panel */
        .register-form-panel {
          width: 500px;
          flex-shrink: 0;
          display: flex;
          flex-direction: column;
          justify-content: center;
          padding: 60px 56px;
          position: relative;
          z-index: 1;
          overflow-y: auto;
        }

        .form-eyebrow {
          font-size: 11px;
          font-weight: 600;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          color: #F97316;
          margin-bottom: 12px;
        }

        .form-title {
          font-family: 'Syne', sans-serif;
          font-size: 28px;
          font-weight: 700;
          color: #fff;
          margin-bottom: 6px;
          line-height: 1.2;
        }

        .form-subtitle {
          font-size: 14px;
          color: rgba(255,255,255,0.3);
          margin-bottom: 32px;
        }

        .form-subtitle a {
          color: #6C3FC8;
          text-decoration: none;
          font-weight: 500;
          transition: color 0.2s;
        }

        .form-subtitle a:hover { color: #8B5CF6; }

        /* Referral banner */
        .referral-banner {
          display: flex;
          align-items: center;
          gap: 12px;
          background: rgba(249,115,22,0.08);
          border: 1px solid rgba(249,115,22,0.2);
          border-radius: 12px;
          padding: 14px 16px;
          margin-bottom: 24px;
          animation: fadeUp 0.4s ease;
        }

        .referral-avatar {
          width: 36px; height: 36px;
          background: linear-gradient(135deg, #F97316, #FCD34D);
          border-radius: 8px;
          display: flex; align-items: center; justify-content: center;
          font-size: 16px;
          flex-shrink: 0;
        }

        .referral-text {
          font-size: 13px;
          color: rgba(255,255,255,0.7);
        }

        .referral-text strong {
          color: #F97316;
          font-weight: 600;
        }

        /* Fields */
        .field-group {
          display: flex;
          flex-direction: column;
          gap: 14px;
          margin-bottom: 8px;
        }

        .fields-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 14px;
        }

        .field-wrap {}

        .field-label {
          display: block;
          font-size: 11px;
          font-weight: 600;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: rgba(255,255,255,0.35);
          margin-bottom: 7px;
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
          height: 46px;
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.07);
          border-radius: 10px;
          padding: 0 40px 0 14px;
          font-family: 'DM Sans', sans-serif;
          font-size: 14px;
          color: #fff;
          outline: none;
          transition: all 0.2s;
          box-sizing: border-box;
        }

        .field-input::placeholder { color: rgba(255,255,255,0.18); }
        .field-input:focus {
          background: rgba(108,63,200,0.07);
          border-color: rgba(108,63,200,0.45);
          box-shadow: 0 0 0 3px rgba(108,63,200,0.1);
        }
        .field-input:disabled { opacity: 0.5; cursor: not-allowed; }

        .field-icon {
          position: absolute;
          right: 13px;
          top: 50%;
          transform: translateY(-50%);
          color: rgba(255,255,255,0.18);
          cursor: pointer;
          background: none;
          border: none;
          padding: 0;
          display: flex;
          align-items: center;
          transition: color 0.2s;
        }
        .field-icon:hover { color: rgba(255,255,255,0.45); }

        /* Password strength */
        .pwd-strength {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-top: 6px;
        }

        .pwd-bars {
          display: flex;
          gap: 3px;
          flex: 1;
        }

        .pwd-bar {
          height: 3px;
          flex: 1;
          border-radius: 100px;
          background: rgba(255,255,255,0.06);
          transition: background 0.3s;
        }

        .pwd-label {
          font-size: 11px;
          font-weight: 500;
        }

        /* Error */
        .error-banner {
          display: flex;
          align-items: center;
          gap: 10px;
          background: rgba(239,68,68,0.08);
          border: 1px solid rgba(239,68,68,0.18);
          border-radius: 10px;
          padding: 12px 16px;
          margin-top: 4px;
          animation: shake 0.3s ease;
        }
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-4px); }
          75% { transform: translateX(4px); }
        }
        .error-text { font-size: 13px; color: rgba(239,68,68,0.9); }

        /* Submit */
        .submit-btn {
          width: 100%;
          height: 52px;
          background: linear-gradient(135deg, #6C3FC8 0%, #F97316 100%);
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
          margin-top: 24px;
          margin-bottom: 16px;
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
          box-shadow: 0 12px 40px rgba(108,63,200,0.35);
        }
        .submit-btn:active { transform: translateY(0); }
        .submit-btn:disabled { opacity: 0.6; cursor: not-allowed; transform: none; box-shadow: none; }

        .btn-inner {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
        }

        .btn-loader {
          width: 16px; height: 16px;
          border: 2px solid rgba(255,255,255,0.3);
          border-top-color: #fff;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }
        @keyframes spin { to { transform: rotate(360deg); } }

        .legal-text {
          font-size: 11px;
          color: rgba(255,255,255,0.2);
          text-align: center;
          line-height: 1.5;
        }

        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @media (max-width: 900px) {
          .register-brand { display: none; }
          .reg-divider { display: none; }
          .register-form-panel { width: 100%; padding: 48px 32px; }
        }

        @media (max-width: 480px) {
          .fields-row { grid-template-columns: 1fr; }
          .register-form-panel { padding: 40px 20px; }
        }
      `}</style>

      <div className="register-root">
        {/* Brand / Steps Panel */}
        <div className="register-brand">
          <div className="brand-logo">
            <div className="logo-box">◆</div>
            <span>Fond<span style={{ color: '#F97316' }}>.</span></span>
          </div>

          <div className="steps-list">
            {[
              { n: 1, label: 'Identité', desc: 'Nom complet et téléphone' },
              { n: 2, label: 'Accès', desc: 'Email et mot de passe' },
              { n: 3, label: 'Confirmation', desc: 'Vérification du compte' },
            ].map(step => {
              const status = currentStep > step.n ? 'done' : currentStep === step.n ? 'active' : 'pending'
              return (
                <div key={step.n} className="step-item">
                  <div className={`step-num ${status}`}>
                    {status === 'done' ? '✓' : step.n}
                  </div>
                  <div className="step-content">
                    <div className="step-label">{step.label}</div>
                    <div className="step-desc">{step.desc}</div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Divider */}
        <div className="reg-divider" />

        {/* Form Panel */}
        <div className="register-form-panel">
          <div className="form-eyebrow">Inscription</div>
          <h2 className="form-title">Créer votre compte</h2>
          <p className="form-subtitle">
            Déjà membre ?{' '}
            <Link to="/login">Se connecter</Link>
          </p>

          {referralInfo && (
            <div className="referral-banner">
              <div className="referral-avatar">🎉</div>
              <div className="referral-text">
                Vous serez parrainé par <strong>{referralInfo.sponsorName}</strong> — profitez de vos avantages dès l'inscription.
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="field-group">
              <div className="fields-row">
                <div className={`field-wrap ${focusedField === 'nom' ? 'focused' : ''}`}>
                  <label className="field-label" htmlFor="nom">Nom complet</label>
                  <div className="field-input-wrap">
                    <input
                      id="nom" name="nom" type="text"
                      className="field-input"
                      placeholder="Jean Dupont"
                      value={formData.nom}
                      onChange={handleChange}
                      onFocus={() => setFocusedField('nom')}
                      onBlur={() => setFocusedField(null)}
                      disabled={loading} required
                    />
                    <span className="field-icon">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                        <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2M12 11a4 4 0 100-8 4 4 0 000 8z"/>
                      </svg>
                    </span>
                  </div>
                </div>

                <div className={`field-wrap ${focusedField === 'telephone' ? 'focused' : ''}`}>
                  <label className="field-label" htmlFor="telephone">Téléphone</label>
                  <div className="field-input-wrap">
                    <input
                      id="telephone" name="telephone" type="tel"
                      className="field-input"
                      placeholder="+221 77 123 45 67"
                      value={formData.telephone}
                      onChange={handleChange}
                      onFocus={() => setFocusedField('telephone')}
                      onBlur={() => setFocusedField(null)}
                      disabled={loading} required
                    />
                    <span className="field-icon">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                        <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 8.67a19.79 19.79 0 01-3.07-8.63A2 2 0 012 0h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.09 7.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 14.92v2z"/>
                      </svg>
                    </span>
                  </div>
                </div>
              </div>

              <div className={`field-wrap ${focusedField === 'email' ? 'focused' : ''}`}>
                <label className="field-label" htmlFor="email">Adresse email</label>
                <div className="field-input-wrap">
                  <input
                    id="email" name="email" type="email"
                    className="field-input"
                    placeholder="vous@exemple.com"
                    value={formData.email}
                    onChange={handleChange}
                    onFocus={() => setFocusedField('email')}
                    onBlur={() => setFocusedField(null)}
                    disabled={loading} required
                  />
                  <span className="field-icon">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <path d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
                    </svg>
                  </span>
                </div>
              </div>

              <div className={`field-wrap ${focusedField === 'password' ? 'focused' : ''}`}>
                <label className="field-label" htmlFor="password">Mot de passe</label>
                <div className="field-input-wrap">
                  <input
                    id="password" name="password" type={showPassword ? 'text' : 'password'}
                    className="field-input"
                    placeholder="••••••••"
                    value={formData.password}
                    onChange={handleChange}
                    onFocus={() => setFocusedField('password')}
                    onBlur={() => setFocusedField(null)}
                    disabled={loading} required
                  />
                  <button type="button" className="field-icon" onClick={() => setShowPassword(!showPassword)} tabIndex={-1}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                      {showPassword
                        ? <><path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></>
                        : <><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></>
                      }
                    </svg>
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
                    <span className="pwd-label" style={{ color: strength.color }}>{strength.label}</span>
                  </div>
                )}
              </div>

              <div className={`field-wrap ${focusedField === 'confirmPassword' ? 'focused' : ''}`}>
                <label className="field-label" htmlFor="confirmPassword">Confirmer le mot de passe</label>
                <div className="field-input-wrap">
                  <input
                    id="confirmPassword" name="confirmPassword" type={showConfirm ? 'text' : 'password'}
                    className="field-input"
                    placeholder="••••••••"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    onFocus={() => setFocusedField('confirmPassword')}
                    onBlur={() => setFocusedField(null)}
                    disabled={loading} required
                  />
                  <button type="button" className="field-icon" onClick={() => setShowConfirm(!showConfirm)} tabIndex={-1}>
                    {formData.confirmPassword && formData.confirmPassword === formData.password ? (
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#22C55E" strokeWidth="2">
                        <path d="M20 6L9 17l-5-5"/>
                      </svg>
                    ) : (
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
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

            <button type="submit" className="submit-btn" disabled={loading}>
              <div className="btn-inner">
                {loading ? (
                  <><div className="btn-loader" /> Inscription en cours…</>
                ) : (
                  <>
                    Créer mon compte
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M5 12h14M12 5l7 7-7 7"/>
                    </svg>
                  </>
                )}
              </div>
            </button>

            <p className="legal-text">
              En créant un compte, vous acceptez de participer au programme de parrainage et permettez à votre parrain de bénéficier de vos activités.
            </p>
          </form>
        </div>
      </div>
    </>
  )
}