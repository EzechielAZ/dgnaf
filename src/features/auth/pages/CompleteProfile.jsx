import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { supabase } from '../../../shared/lib/supabase'
import { useAuthContext } from '../../../shared/contexts/AuthContext'
import DatePicker from 'react-datepicker'
import 'react-datepicker/dist/react-datepicker.css'
import { fr } from 'date-fns/locale'

const AFRICAN_COUNTRIES = [
  'Afrique du Sud', 'Algérie', 'Angola', 'Bénin', 'Botswana', 'Burkina Faso', 'Burundi',
  'Cameroun', 'Cap-Vert', 'Centrafrique', 'Comores', 'Congo', 'Côte d\'Ivoire', 'Djibouti',
  'Égypte', 'Érythrée', 'Eswatini', 'Éthiopie', 'Gabon', 'Gambie', 'Ghana', 'Guinée',
  'Guinée-Bissau', 'Guinée équatoriale', 'Kenya', 'Lesotho', 'Liberia', 'Libye', 'Madagascar',
  'Malawi', 'Mali', 'Maroc', 'Maurice', 'Mauritanie', 'Mozambique', 'Namibie', 'Niger',
  'Nigéria', 'Ouganda', 'Rwanda', 'Sao Tomé-et-Principe', 'Sénégal', 'Seychelles',
  'Sierra Leone', 'Somalie', 'Soudan', 'Soudan du Sud', 'Tanzanie', 'Tchad', 'Togo',
  'Tunisie', 'Zambie', 'Zimbabwe'
].sort()

const STEPS = ['date', 'pays', 'identite']

const CalendarIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
    <line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/>
    <line x1="3" y1="10" x2="21" y2="10"/>
  </svg>
)

const MapPinIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
    <circle cx="12" cy="10" r="3"/>
  </svg>
)

const UserIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
    <circle cx="12" cy="7" r="4"/>
  </svg>
)

const ChevronRight = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="9,18 15,12 9,6"/>
  </svg>
)

const CheckIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20,6 9,17 4,12"/>
  </svg>
)

const STEP_META = [
  { id: 'date',     label: 'Naissance',  Icon: CalendarIcon },
  { id: 'pays',     label: 'Localisation', Icon: MapPinIcon },
  { id: 'identite', label: 'Identité',   Icon: UserIcon },
]

export default function CompleteProfile() {
  const { user, refreshProfile } = useAuthContext()
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from?.pathname || '/dashboard'

  const [step, setStep] = useState(0)
  const [formData, setFormData] = useState({ date_naissance: null, pays: '', ville: '', genre: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleChange = (e) => {
    setError('')
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleDateChange = (date) => {
    setError('')
    setFormData(prev => ({ ...prev, date_naissance: date }))
  }

  const nextStep = () => {
    if (step === 0 && !formData.date_naissance) {
      setError('Veuillez renseigner votre date de naissance')
      return
    }
    if (step === 1 && !formData.pays) {
      setError('Veuillez indiquer votre pays')
      return
    }
    setError('')
    setStep(s => Math.min(s + 1, STEPS.length - 1))
  }

  const handleSubmit = async () => {
    setLoading(true)
    const { error: updateError } = await supabase
      .from('users')
      .update({
        date_naissance: formData.date_naissance.toISOString().split('T')[0],
        pays: formData.pays,
        ville: formData.ville || null,
        genre: formData.genre || null,
      })
      .eq('id', user.id)

    if (updateError) {
      setError(updateError.message)
      setLoading(false)
    } else {
      await refreshProfile()
      navigate(from, { replace: true })
    }
  }

  const isLastStep = step === STEPS.length - 1

  return (
    <div className="cp-root">
      {/* Background orbs */}
      <div className="cp-orb cp-orb-1" />
      <div className="cp-orb cp-orb-2" />

      <div className="cp-card">

        {/* Top: stepper */}
        <div className="cp-stepper">
          {STEP_META.map((s, i) => (
            <div key={s.id} className={`cp-step-item ${i <= step ? 'cp-step-item--done' : ''} ${i === step ? 'cp-step-item--active' : ''}`}>
              <div className="cp-step-dot">
                {i < step
                  ? <CheckIcon />
                  : <s.Icon />
                }
              </div>
              <span className="cp-step-label">{s.label}</span>
              {i < STEP_META.length - 1 && (
                <div className={`cp-step-line ${i < step ? 'cp-step-line--done' : ''}`} />
              )}
            </div>
          ))}
        </div>

        {/* Header */}
        <div className="cp-header">
          <span className="cp-header-eyebrow">Étape {step + 1} sur {STEPS.length}</span>
          <h1 className="cp-header-title">
            {step === 0 && 'Votre date de naissance'}
            {step === 1 && 'Votre localisation'}
            {step === 2 && 'Votre identité'}
          </h1>
          <p className="cp-header-sub">
            {step === 0 && 'Pour accéder aux contenus adaptés à votre profil'}
            {step === 1 && 'Pour personnaliser votre expérience selon votre marché'}
            {step === 2 && 'Optionnel — vous pouvez passer cette étape'}
          </p>
        </div>

        {/* Step 0 — Date de naissance */}
        {step === 0 && (
          <div className="cp-fields" key="step0">
            <div className="cp-field-group">
              <label className="cp-label">
                Date de naissance <span className="cp-required">*</span>
              </label>
              <div className="cp-datepicker-wrap">
                <DatePicker
                  selected={formData.date_naissance}
                  onChange={handleDateChange}
                  dateFormat="dd/MM/yyyy"
                  locale={fr}
                  maxDate={new Date()}
                  showYearDropdown
                  scrollableYearDropdown
                  yearDropdownItemNumber={100}
                  placeholderText="JJ / MM / AAAA"
                  className="cp-input"
                  wrapperClassName="cp-datepicker-wrapper"
                />
                <div className="cp-field-icon"><CalendarIcon /></div>
              </div>
            </div>
          </div>
        )}

        {/* Step 1 — Localisation */}
        {step === 1 && (
          <div className="cp-fields" key="step1">
            <div className="cp-field-group">
              <label className="cp-label">
                Pays <span className="cp-required">*</span>
              </label>
              <div className="cp-select-wrap">
                <select
                  name="pays"
                  value={formData.pays}
                  onChange={handleChange}
                  className="cp-select"
                >
                  <option value="">Sélectionnez votre pays</option>
                  {AFRICAN_COUNTRIES.map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                <div className="cp-field-icon"><MapPinIcon /></div>
              </div>
            </div>
            <div className="cp-field-group">
              <label className="cp-label">Ville <span className="cp-optional">optionnel</span></label>
              <div className="cp-input-wrap">
                <input
                  type="text"
                  name="ville"
                  value={formData.ville}
                  onChange={handleChange}
                  placeholder="Ex: Cotonou, Dakar, Abidjan…"
                  className="cp-input"
                />
              </div>
            </div>
          </div>
        )}

        {/* Step 2 — Identité */}
        {step === 2 && (
          <div className="cp-fields" key="step2">
            <div className="cp-field-group">
              <label className="cp-label">Genre <span className="cp-optional">optionnel</span></label>
              <div className="cp-genre-grid">
                {[
                  { val: 'homme', label: 'Homme', emoji: '♂' },
                  { val: 'femme', label: 'Femme', emoji: '♀' },
                  { val: 'autre', label: 'Autre',  emoji: '·' },
                  { val: '',      label: 'Non précisé', emoji: '—' },
                ].map(g => (
                  <button
                    key={g.val}
                    type="button"
                    className={`cp-genre-btn ${formData.genre === g.val ? 'cp-genre-btn--active' : ''}`}
                    onClick={() => { setError(''); setFormData(p => ({ ...p, genre: g.val })) }}
                  >
                    <span className="cp-genre-emoji">{g.emoji}</span>
                    <span>{g.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="cp-error">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{flexShrink:0}}><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
            {error}
          </div>
        )}

        {/* Actions */}
        <div className="cp-actions">
          {step > 0 && (
            <button
              type="button"
              className="cp-btn-back"
              onClick={() => { setError(''); setStep(s => s - 1) }}
            >
              Retour
            </button>
          )}

          <button
            type="button"
            className="cp-btn-next"
            disabled={loading}
            onClick={isLastStep ? handleSubmit : nextStep}
            style={{ marginLeft: step > 0 ? '0' : 'auto', flex: step > 0 ? 1 : 'unset' }}
          >
            {loading
              ? <span className="cp-spinner" />
              : isLastStep
                ? 'Terminer'
                : (<>Continuer <ChevronRight /></>)
            }
          </button>
        </div>

        {/* Legal */}
        <p className="cp-legal">
          Vos données sont confidentielles et protégées.
        </p>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700&family=DM+Mono:wght@400;500&display=swap');

        .cp-root {
          position: fixed;
          inset: 0;
          background: #06050C;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow-y: auto;
          font-family: 'Syne', sans-serif;
        }

        /* Background orbs */
        .cp-orb {
          position: fixed;
          border-radius: 50%;
          pointer-events: none;
          filter: blur(80px);
          opacity: 0.18;
        }
        .cp-orb-1 {
          width: 420px; height: 420px;
          background: #F59E0B;
          top: -120px; left: -80px;
        }
        .cp-orb-2 {
          width: 320px; height: 320px;
          background: #C084FC;
          bottom: -100px; right: -60px;
        }

        /* Card */
        .cp-card {
          position: relative;
          width: 100%;
          max-width: 420px;
          margin: auto;
          padding: 36px 24px 32px;
          background: rgba(255,255,255,0.028);
          border: 1px solid rgba(255,255,255,0.07);
          border-radius: 28px;
          backdrop-filter: blur(12px);
          animation: cp-fadein 0.4s ease both;
        }
        @keyframes cp-fadein {
          from { opacity: 0; transform: translateY(16px); }
          to   { opacity: 1; transform: translateY(0); }
        }

        /* Stepper */
        .cp-stepper {
          display: flex;
          align-items: center;
          margin-bottom: 32px;
        }
        .cp-step-item {
          display: flex;
          flex-direction: column;
          align-items: center;
          position: relative;
          flex: 1;
          gap: 6px;
        }
        .cp-step-dot {
          width: 36px; height: 36px;
          border-radius: 50%;
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.1);
          display: flex; align-items: center; justify-content: center;
          color: rgba(255,255,255,0.25);
          transition: all 0.25s ease;
        }
        .cp-step-item--active .cp-step-dot {
          background: rgba(245,158,11,0.12);
          border-color: rgba(245,158,11,0.4);
          color: #F59E0B;
        }
        .cp-step-item--done .cp-step-dot {
          background: rgba(52,211,153,0.1);
          border-color: rgba(52,211,153,0.35);
          color: #34D399;
        }
        .cp-step-label {
          font-size: 10px;
          font-weight: 600;
          letter-spacing: 0.06em;
          color: rgba(255,255,255,0.2);
          text-transform: uppercase;
          white-space: nowrap;
          transition: color 0.25s;
        }
        .cp-step-item--active .cp-step-label { color: #F59E0B; }
        .cp-step-item--done .cp-step-label   { color: rgba(52,211,153,0.6); }
        .cp-step-line {
          position: absolute;
          top: 18px;
          left: calc(50% + 22px);
          right: calc(-50% + 22px);
          height: 1px;
          background: rgba(255,255,255,0.08);
          transition: background 0.3s;
        }
        .cp-step-line--done {
          background: rgba(52,211,153,0.3);
        }

        /* Header */
        .cp-header {
          margin-bottom: 28px;
        }
        .cp-header-eyebrow {
          display: block;
          font-size: 10px;
          font-weight: 600;
          letter-spacing: 0.16em;
          text-transform: uppercase;
          color: rgba(245,158,11,0.65);
          margin-bottom: 8px;
          font-family: 'DM Mono', monospace;
        }
        .cp-header-title {
          font-size: 24px;
          font-weight: 700;
          color: #FFFDF7;
          margin: 0 0 8px;
          letter-spacing: -0.02em;
          line-height: 1.15;
        }
        .cp-header-sub {
          font-size: 13px;
          color: rgba(255,255,255,0.38);
          margin: 0;
          line-height: 1.5;
        }

        /* Fields */
        .cp-fields {
          display: flex;
          flex-direction: column;
          gap: 18px;
          margin-bottom: 24px;
          animation: cp-slidein 0.25s ease both;
        }
        @keyframes cp-slidein {
          from { opacity: 0; transform: translateX(12px); }
          to   { opacity: 1; transform: translateX(0); }
        }
        .cp-field-group {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .cp-label {
          font-size: 12px;
          font-weight: 600;
          color: rgba(255,255,255,0.55);
          letter-spacing: 0.05em;
          text-transform: uppercase;
        }
        .cp-required { color: #F59E0B; }
        .cp-optional {
          font-size: 10px;
          font-weight: 500;
          color: rgba(255,255,255,0.2);
          text-transform: none;
          letter-spacing: 0;
          margin-left: 6px;
        }

        /* Inputs */
        .cp-input-wrap,
        .cp-select-wrap,
        .cp-datepicker-wrap {
          position: relative;
        }
        .cp-input,
        .cp-select,
        .cp-datepicker-wrapper input,
        .react-datepicker-wrapper input {
          width: 100%;
          padding: 14px 44px 14px 16px;
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.09);
          border-radius: 14px;
          color: #FFFDF7;
          font-size: 15px;
          font-family: 'Syne', sans-serif;
          transition: border-color 0.2s, background 0.2s;
          outline: none;
          -webkit-appearance: none;
        }
        .cp-input:focus,
        .cp-select:focus,
        .react-datepicker-wrapper input:focus {
          border-color: rgba(245,158,11,0.4);
          background: rgba(245,158,11,0.04);
        }
        .cp-input::placeholder,
        .react-datepicker-wrapper input::placeholder { color: rgba(255,255,255,0.2); }
        .cp-select option { background: #1a1825; color: #fff; }
        .cp-datepicker-wrapper { width: 100%; }
        .react-datepicker-wrapper { width: 100%; }
        .cp-field-icon {
          position: absolute;
          right: 14px; top: 50%;
          transform: translateY(-50%);
          color: rgba(255,255,255,0.2);
          pointer-events: none;
          display: flex; align-items: center;
        }

        /* DatePicker popup */
        .react-datepicker {
          background: #13111F !important;
          border: 1px solid rgba(255,255,255,0.1) !important;
          border-radius: 16px !important;
          font-family: 'Syne', sans-serif !important;
        }
        .react-datepicker__header {
          background: #1d1a2e !important;
          border-bottom: 1px solid rgba(255,255,255,0.07) !important;
          border-radius: 16px 16px 0 0 !important;
        }
        .react-datepicker__current-month,
        .react-datepicker__day-name,
        .react-datepicker-time__header { color: rgba(255,255,255,0.7) !important; }
        .react-datepicker__day { color: rgba(255,255,255,0.7) !important; }
        .react-datepicker__day:hover { background: rgba(245,158,11,0.2) !important; border-radius: 8px !important; }
        .react-datepicker__day--selected { background: #F59E0B !important; color: #000 !important; border-radius: 8px !important; }
        .react-datepicker__day--keyboard-selected { background: rgba(245,158,11,0.3) !important; border-radius: 8px !important; }
        .react-datepicker__navigation-icon::before { border-color: rgba(255,255,255,0.4) !important; }
        .react-datepicker__year-dropdown,
        .react-datepicker__month-dropdown { background: #1d1a2e !important; border: 1px solid rgba(255,255,255,0.1) !important; }
        .react-datepicker__year-option,
        .react-datepicker__month-option { color: rgba(255,255,255,0.7) !important; }
        .react-datepicker__year-option:hover,
        .react-datepicker__month-option:hover { background: rgba(245,158,11,0.2) !important; }
        .react-datepicker-popper { z-index: 10; }

        /* Genre buttons */
        .cp-genre-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px;
        }
        .cp-genre-btn {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 6px;
          padding: 16px 12px;
          background: rgba(255,255,255,0.03);
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 14px;
          color: rgba(255,255,255,0.45);
          font-family: 'Syne', sans-serif;
          font-size: 13px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.18s ease;
        }
        .cp-genre-btn:hover {
          background: rgba(255,255,255,0.06);
          border-color: rgba(255,255,255,0.14);
          color: rgba(255,255,255,0.7);
        }
        .cp-genre-btn--active {
          background: rgba(245,158,11,0.08);
          border-color: rgba(245,158,11,0.35);
          color: #F59E0B;
        }
        .cp-genre-emoji {
          font-size: 22px;
          line-height: 1;
          opacity: 0.7;
        }
        .cp-genre-btn--active .cp-genre-emoji { opacity: 1; }

        /* Error */
        .cp-error {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 12px 14px;
          background: rgba(248,113,113,0.07);
          border: 1px solid rgba(248,113,113,0.2);
          border-radius: 12px;
          font-size: 13px;
          color: #F87171;
          margin-bottom: 16px;
        }

        /* Actions */
        .cp-actions {
          display: flex;
          gap: 10px;
          align-items: center;
        }
        .cp-btn-back {
          padding: 14px 20px;
          background: transparent;
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 40px;
          color: rgba(255,255,255,0.45);
          font-family: 'Syne', sans-serif;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.18s;
          white-space: nowrap;
        }
        .cp-btn-back:hover {
          border-color: rgba(255,255,255,0.2);
          color: rgba(255,255,255,0.7);
        }
        .cp-btn-next {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          padding: 15px 24px;
          background: linear-gradient(135deg, #F59E0B 0%, #F97316 100%);
          border: none;
          border-radius: 40px;
          color: #08070D;
          font-family: 'Syne', sans-serif;
          font-size: 15px;
          font-weight: 700;
          cursor: pointer;
          transition: opacity 0.18s, transform 0.15s;
          letter-spacing: 0.01em;
        }
        .cp-btn-next:hover:not(:disabled) { opacity: 0.9; }
        .cp-btn-next:active:not(:disabled) { transform: scale(0.98); }
        .cp-btn-next:disabled { opacity: 0.5; cursor: not-allowed; }

        .cp-spinner {
          width: 18px; height: 18px;
          border: 2px solid rgba(0,0,0,0.2);
          border-top-color: #08070D;
          border-radius: 50%;
          animation: cp-spin 0.7s linear infinite;
          display: inline-block;
        }
        @keyframes cp-spin { to { transform: rotate(360deg); } }

        .cp-legal {
          text-align: center;
          font-size: 11px;
          color: rgba(255,255,255,0.18);
          margin-top: 20px;
          font-family: 'DM Mono', monospace;
        }

        @media (max-width: 480px) {
          .cp-card { padding: 28px 18px 28px; border-radius: 0; min-height: 100dvh; }
          .cp-root { align-items: flex-start; }
        }
      `}</style>
    </div>
  )
}