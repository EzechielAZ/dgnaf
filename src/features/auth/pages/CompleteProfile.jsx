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

const ShieldIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#F59E0B" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
  </svg>
)
const CheckIcon = () => (
  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#34D399" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20,6 9,17 4,12"/>
  </svg>
)
const InfoIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{flexShrink:0,opacity:0.7}}>
    <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
  </svg>
)
const ErrIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{flexShrink:0}}>
    <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
  </svg>
)
const CalIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/>
    <line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
  </svg>
)
const PinIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>
  </svg>
)
const DoneCheck = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#34D399" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20,6 9,17 4,12"/>
  </svg>
)

const STEP_META = [
  { id: 'date',     label: 'Naissance',    emoji: '📅' },
  { id: 'pays',     label: 'Localisation', emoji: '📍' },
  { id: 'identite', label: 'Identité',     emoji: '👤' },
]

// ─── KYC Info Modal ──────────────────────────────────────────────────────────
function KYCModal({ onStart, onSkip }) {
  return (
    <div className="kyc-modal">
      <div className="kyc-banner">
        <div className="kyc-shield"><ShieldIcon /></div>
        <div>
          <div className="kyc-banner-tag">Vérification d'identité</div>
          <div className="kyc-banner-title">Validation KYC requise</div>
        </div>
      </div>

      <div className="kyc-body">
        <p className="kyc-desc">
          Pour <strong>débloquer vos rémunérations</strong> et les transferts vers votre compte,
          la plateforme est tenue de vérifier votre identité conformément aux réglementations en vigueur.
        </p>

        <div className="kyc-checks">
          {[
            { title: 'Accès aux paiements',      text: 'Vos commissions et bonus sont versés uniquement vers des profils vérifiés.' },
            { title: 'Conformité réglementaire', text: 'Exigences UEMOA / CEMAC applicables aux plateformes de rémunération.' },
            { title: 'Données sécurisées',        text: 'Vos informations sont chiffrées et ne sont jamais transmises à des tiers.' },
          ].map((c) => (
            <div key={c.title} className="kyc-check-item">
              <div className="kyc-check-dot"><CheckIcon /></div>
              <div className="kyc-check-text">
                <strong>{c.title}</strong>
                {c.text}
              </div>
            </div>
          ))}
        </div>

        <div className="kyc-legal-stripe">
          <InfoIcon />
          <span>
            Des informations inexactes entraîneront le{' '}
            <strong style={{ color: 'rgba(245,158,11,0.85)' }}>blocage définitif</strong>{' '}
            des versements sur votre compte.
          </span>
        </div>

        <button className="kyc-cta" onClick={onStart}>
          Renseigner mes données KYC
        </button>
        <span className="kyc-skip" onClick={onSkip}>
          Me le rappeler plus tard
        </span>
      </div>
    </div>
  )
}

// ─── KYC Form (3 steps) ──────────────────────────────────────────────────────
function KYCForm({ onDone }) {
  const [step, setStep] = useState(0)
  const [formData, setFormData] = useState({ date_naissance: null, pays: '', ville: '', genre: '' })
  const [error, setError] = useState('')

  const handleChange = (e) => {
    setError('')
    setFormData(p => ({ ...p, [e.target.name]: e.target.value }))
  }

  const next = () => {
    if (step === 0 && !formData.date_naissance) { setError('Veuillez renseigner une date de naissance valide'); return }
    if (step === 1 && !formData.pays)            { setError('Veuillez sélectionner votre pays de résidence'); return }
    if (step === STEP_META.length - 1)           { onDone(formData); return }
    setError('')
    setStep(s => s + 1)
  }

  return (
    <div className="kyc-form">
      <div className="cp-stepper">
        {STEP_META.map((s, i) => (
          <div key={s.id} className={`cp-step-item ${i < step ? 'cp-step-item--done' : ''} ${i === step ? 'cp-step-item--active' : ''}`}>
            <div className="cp-step-dot">
              {i < step ? <CheckIcon /> : <span style={{ fontSize: 13 }}>{s.emoji}</span>}
            </div>
            <span className="cp-step-label">{s.label}</span>
            {i < STEP_META.length - 1 && (
              <div className={`cp-step-line ${i < step ? 'cp-step-line--done' : ''}`} />
            )}
          </div>
        ))}
      </div>

      <span className="cp-eyebrow">Étape {step + 1} sur {STEP_META.length}</span>
      <h2 className="cp-htitle">
        {step === 0 && 'Date de naissance'}
        {step === 1 && 'Localisation'}
        {step === 2 && 'Identité'}
      </h2>
      <p className="cp-hsub">
        {step === 0 && 'Renseignez votre date de naissance exacte'}
        {step === 1 && 'Indiquez votre pays et votre ville de résidence'}
        {step === 2 && 'Dernière étape — genre (optionnel)'}
      </p>

      <div className="cp-fields">
        {step === 0 && (
          <div className="cp-field-group">
            <label className="cp-label">Date de naissance <span className="cp-req">*</span></label>
            <div className="cp-iw">
              <DatePicker
                selected={formData.date_naissance}
                onChange={(d) => { setError(''); setFormData(p => ({ ...p, date_naissance: d })) }}
                dateFormat="dd/MM/yyyy"
                locale={fr}
                maxDate={new Date()}
                showYearDropdown scrollableYearDropdown yearDropdownItemNumber={100}
                placeholderText="JJ / MM / AAAA"
                className="cp-input"
                wrapperClassName="cp-datepicker-wrapper"
              />
              <div className="cp-ficon"><CalIcon /></div>
            </div>
          </div>
        )}

        {step === 1 && (
          <>
            <div className="cp-field-group">
              <label className="cp-label">Pays <span className="cp-req">*</span></label>
              <div className="cp-iw">
                <select name="pays" value={formData.pays} onChange={handleChange} className="cp-select">
                  <option value="">— Sélectionnez —</option>
                  {AFRICAN_COUNTRIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
                <div className="cp-ficon"><PinIcon /></div>
              </div>
            </div>
            <div className="cp-field-group">
              <label className="cp-label">Ville <span className="cp-opt">optionnel</span></label>
              <input type="text" name="ville" value={formData.ville} onChange={handleChange}
                placeholder="Ex: Cotonou, Dakar, Abidjan…" className="cp-input" />
            </div>
          </>
        )}

        {step === 2 && (
          <div className="cp-field-group">
            <label className="cp-label">Genre <span className="cp-opt">optionnel</span></label>
            <div className="cp-genre-grid">
              {[
                { val: 'homme', label: 'Homme', emoji: '♂' },
                { val: 'femme', label: 'Femme', emoji: '♀' },
                { val: 'autre', label: 'Autre',  emoji: '·' },
                { val: '',      label: 'Non précisé', emoji: '—' },
              ].map(g => (
                <button key={g.val} type="button"
                  className={`cp-genre-btn ${formData.genre === g.val ? 'cp-genre-btn--active' : ''}`}
                  onClick={() => { setError(''); setFormData(p => ({ ...p, genre: g.val })) }}>
                  <span className="cp-genre-emoji">{g.emoji}</span>
                  <span>{g.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {error && (
        <div className="cp-error"><ErrIcon /> {error}</div>
      )}

      <div className="cp-actions">
        {step > 0 && (
          <button type="button" className="cp-btn-back" onClick={() => { setError(''); setStep(s => s - 1) }}>
            Retour
          </button>
        )}
        <button type="button" className="cp-btn-next" onClick={next}>
          {step === STEP_META.length - 1 ? 'Soumettre' : 'Continuer →'}
        </button>
      </div>
    </div>
  )
}

// ─── Success screen ──────────────────────────────────────────────────────────
function KYCSuccess() {
  return (
    <div className="kyc-success">
      <div className="kyc-success-icon"><DoneCheck /></div>
      <div className="kyc-success-title">KYC soumis avec succès</div>
      <p className="kyc-success-sub">
        Votre dossier est en cours de vérification.<br />
        Vos rémunérations seront débloquées sous 24h.
      </p>
      <span className="kyc-success-status">STATUT · EN ATTENTE DE VALIDATION</span>
    </div>
  )
}

// ─── Root ────────────────────────────────────────────────────────────────────
export default function CompleteProfile() {
  const { user, refreshProfile } = useAuthContext()
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from?.pathname || '/dashboard'

  // 'modal' | 'form' | 'done'
  const [view, setView] = useState('modal')

  const handleDone = async (formData) => {
    const { error } = await supabase.from('users').update({
      date_naissance: formData.date_naissance.toISOString().split('T')[0],
      pays: formData.pays,
      ville: formData.ville || null,
      genre: formData.genre || null,
    }).eq('id', user.id)

    if (!error) {
      await refreshProfile()
      setView('done')
      setTimeout(() => navigate(from, { replace: true }), 2800)
    }
  }

  return (
    <div className="cp-root">
      <div className="cp-orb cp-orb-1" />
      <div className="cp-orb cp-orb-2" />

      <div className="cp-card">
        {view === 'modal' && (
          <KYCModal
            onStart={() => setView('form')}
            onSkip={() => navigate(from, { replace: true })}
          />
        )}
        {view === 'form' && <KYCForm onDone={handleDone} />}
        {view === 'done' && <KYCSuccess />}
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700&family=DM+Mono:wght@400;500&display=swap');

        .cp-root {
          position: fixed; inset: 0; background: #06050C;
          display: flex; align-items: center; justify-content: center;
          overflow-y: auto; font-family: 'Syne', sans-serif;
        }
        .cp-orb { position: fixed; border-radius: 50%; pointer-events: none; filter: blur(80px); opacity: 0.13; }
        .cp-orb-1 { width: 380px; height: 380px; background: #F59E0B; top: -140px; left: -90px; }
        .cp-orb-2 { width: 280px; height: 280px; background: #C084FC; bottom: -90px; right: -60px; }

        .cp-card {
          position: relative; z-index: 1;
          width: 100%; max-width: 420px; margin: auto;
          background: #0D0B17; border: 1px solid rgba(255,255,255,0.075); border-radius: 24px;
          overflow: hidden; animation: cp-up 0.4s cubic-bezier(.22,.68,0,1.15) both;
        }
        @keyframes cp-up { from { opacity:0; transform:translateY(20px) scale(0.97); } to { opacity:1; transform:none; } }

        /* KYC Modal */
        .kyc-banner {
          display: flex; align-items: flex-start; gap: 14px;
          padding: 24px 22px 20px;
          background: linear-gradient(135deg, rgba(245,158,11,0.1), rgba(192,132,252,0.07));
          border-bottom: 1px solid rgba(255,255,255,0.06);
        }
        .kyc-shield {
          width: 46px; height: 46px; border-radius: 14px;
          background: rgba(245,158,11,0.1); border: 1px solid rgba(245,158,11,0.22);
          display: flex; align-items: center; justify-content: center; flex-shrink: 0;
        }
        .kyc-banner-tag {
          font-size: 10px; font-weight: 600; letter-spacing: 0.16em; text-transform: uppercase;
          color: rgba(245,158,11,0.65); font-family: 'DM Mono', monospace; margin-bottom: 4px;
        }
        .kyc-banner-title { font-size: 17px; font-weight: 700; color: #FFFDF7; letter-spacing: -0.01em; }
        .kyc-body { padding: 20px 22px 24px; }
        .kyc-desc { font-size: 13px; color: rgba(255,255,255,0.42); line-height: 1.65; margin-bottom: 18px; }
        .kyc-desc strong { color: rgba(255,255,255,0.72); font-weight: 600; }
        .kyc-checks { display: flex; flex-direction: column; gap: 9px; margin-bottom: 18px; }
        .kyc-check-item {
          display: flex; align-items: flex-start; gap: 10px; padding: 11px 13px;
          background: rgba(255,255,255,0.025); border: 1px solid rgba(255,255,255,0.05); border-radius: 12px;
        }
        .kyc-check-dot {
          width: 18px; height: 18px; border-radius: 50%; flex-shrink: 0; margin-top: 1px;
          background: rgba(52,211,153,0.1); border: 1px solid rgba(52,211,153,0.28);
          display: flex; align-items: center; justify-content: center;
        }
        .kyc-check-text { font-size: 12px; color: rgba(255,255,255,0.5); line-height: 1.5; }
        .kyc-check-text strong { display: block; color: rgba(255,255,255,0.78); font-weight: 600; margin-bottom: 1px; }
        .kyc-legal-stripe {
          display: flex; align-items: flex-start; gap: 8px; padding: 10px 13px; margin-bottom: 18px;
          background: rgba(245,158,11,0.04); border: 1px solid rgba(245,158,11,0.1); border-radius: 10px;
        }
        .kyc-legal-stripe span { font-size: 11px; color: rgba(245,158,11,0.55); font-family: 'DM Mono', monospace; line-height: 1.55; }
        .kyc-cta {
          width: 100%; padding: 15px;
          background: linear-gradient(135deg, #F59E0B, #F97316); border: none; border-radius: 40px;
          color: #08070D; font-family: 'Syne', sans-serif; font-size: 15px; font-weight: 700;
          cursor: pointer; transition: opacity 0.18s, transform 0.15s;
        }
        .kyc-cta:hover { opacity: 0.9; }
        .kyc-cta:active { transform: scale(0.98); }
        .kyc-skip {
          display: block; text-align: center; margin-top: 12px;
          font-size: 11px; color: rgba(255,255,255,0.2); font-family: 'DM Mono', monospace;
          cursor: pointer; transition: color 0.18s;
        }
        .kyc-skip:hover { color: rgba(255,255,255,0.4); }

        /* KYC Form */
        .kyc-form { padding: 24px 22px 28px; animation: cp-slide 0.25s ease both; }
        @keyframes cp-slide { from { opacity:0; transform:translateX(10px); } to { opacity:1; transform:none; } }

        .cp-stepper { display: flex; align-items: flex-start; margin-bottom: 22px; }
        .cp-step-item { display: flex; flex-direction: column; align-items: center; flex: 1; gap: 5px; position: relative; }
        .cp-step-dot {
          width: 32px; height: 32px; border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
          border: 1px solid rgba(255,255,255,0.09); background: rgba(255,255,255,0.03);
          color: rgba(255,255,255,0.22); transition: all 0.25s;
        }
        .cp-step-item--active .cp-step-dot { background: rgba(245,158,11,0.12); border-color: rgba(245,158,11,0.4); color: #F59E0B; }
        .cp-step-item--done  .cp-step-dot { background: rgba(52,211,153,0.1); border-color: rgba(52,211,153,0.35); color: #34D399; }
        .cp-step-label { font-size: 9px; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; color: rgba(255,255,255,0.16); white-space: nowrap; }
        .cp-step-item--active .cp-step-label { color: #F59E0B; }
        .cp-step-item--done  .cp-step-label { color: rgba(52,211,153,0.5); }
        .cp-step-line { position: absolute; top: 16px; left: calc(50% + 20px); right: calc(-50% + 20px); height: 1px; background: rgba(255,255,255,0.07); }
        .cp-step-line--done { background: rgba(52,211,153,0.28); }

        .cp-eyebrow { display: block; font-size: 9px; font-weight: 600; letter-spacing: 0.16em; text-transform: uppercase; color: rgba(245,158,11,0.6); font-family: 'DM Mono', monospace; margin-bottom: 6px; }
        .cp-htitle { font-size: 21px; font-weight: 700; color: #FFFDF7; letter-spacing: -0.02em; margin-bottom: 4px; }
        .cp-hsub { font-size: 12px; color: rgba(255,255,255,0.3); margin-bottom: 20px; line-height: 1.5; }

        .cp-fields { display: flex; flex-direction: column; gap: 14px; margin-bottom: 18px; }
        .cp-field-group { display: flex; flex-direction: column; gap: 6px; }
        .cp-label { font-size: 11px; font-weight: 600; color: rgba(255,255,255,0.45); letter-spacing: 0.05em; text-transform: uppercase; }
        .cp-req { color: #F59E0B; }
        .cp-opt { font-size: 10px; color: rgba(255,255,255,0.18); text-transform: none; letter-spacing: 0; margin-left: 4px; }
        .cp-iw { position: relative; }
        .cp-input, .cp-select,
        .cp-datepicker-wrapper input,
        .react-datepicker-wrapper input {
          width: 100%; padding: 13px 40px 13px 14px;
          background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08); border-radius: 12px;
          color: #FFFDF7; font-size: 14px; font-family: 'Syne', sans-serif;
          outline: none; -webkit-appearance: none; transition: border-color 0.2s;
        }
        .cp-input:focus, .cp-select:focus,
        .react-datepicker-wrapper input:focus { border-color: rgba(245,158,11,0.38); }
        .cp-input::placeholder,
        .react-datepicker-wrapper input::placeholder { color: rgba(255,255,255,0.18); }
        .cp-select option { background: #1a1825; }
        .cp-datepicker-wrapper, .react-datepicker-wrapper { width: 100%; }
        .cp-ficon { position: absolute; right: 13px; top: 50%; transform: translateY(-50%); color: rgba(255,255,255,0.18); pointer-events: none; display: flex; align-items: center; }

        .react-datepicker { background: #13111F !important; border: 1px solid rgba(255,255,255,0.1) !important; border-radius: 16px !important; font-family: 'Syne', sans-serif !important; }
        .react-datepicker__header { background: #1d1a2e !important; border-bottom: 1px solid rgba(255,255,255,0.07) !important; border-radius: 16px 16px 0 0 !important; }
        .react-datepicker__current-month, .react-datepicker__day-name { color: rgba(255,255,255,0.7) !important; }
        .react-datepicker__day { color: rgba(255,255,255,0.7) !important; }
        .react-datepicker__day:hover { background: rgba(245,158,11,0.2) !important; border-radius: 8px !important; }
        .react-datepicker__day--selected { background: #F59E0B !important; color: #000 !important; border-radius: 8px !important; }
        .react-datepicker__navigation-icon::before { border-color: rgba(255,255,255,0.4) !important; }
        .react-datepicker__year-dropdown, .react-datepicker__month-dropdown { background: #1d1a2e !important; border: 1px solid rgba(255,255,255,0.1) !important; }
        .react-datepicker__year-option, .react-datepicker__month-option { color: rgba(255,255,255,0.7) !important; }
        .react-datepicker__year-option:hover, .react-datepicker__month-option:hover { background: rgba(245,158,11,0.2) !important; }
        .react-datepicker-popper { z-index: 10; }

        .cp-genre-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
        .cp-genre-btn {
          display: flex; flex-direction: column; align-items: center; gap: 5px; padding: 13px 10px;
          background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.07); border-radius: 12px;
          color: rgba(255,255,255,0.38); font-family: 'Syne', sans-serif; font-size: 12px; font-weight: 500;
          cursor: pointer; transition: all 0.18s;
        }
        .cp-genre-btn:hover { background: rgba(255,255,255,0.06); color: rgba(255,255,255,0.65); }
        .cp-genre-btn--active { background: rgba(245,158,11,0.08); border-color: rgba(245,158,11,0.32); color: #F59E0B; }
        .cp-genre-emoji { font-size: 18px; opacity: 0.6; }
        .cp-genre-btn--active .cp-genre-emoji { opacity: 1; }

        .cp-error {
          display: flex; align-items: center; gap: 7px; padding: 10px 12px; margin-bottom: 14px;
          background: rgba(248,113,113,0.07); border: 1px solid rgba(248,113,113,0.18); border-radius: 10px;
          font-size: 12px; color: #F87171;
        }
        .cp-actions { display: flex; gap: 8px; align-items: center; }
        .cp-btn-back {
          padding: 13px 16px; background: transparent;
          border: 1px solid rgba(255,255,255,0.09); border-radius: 40px;
          color: rgba(255,255,255,0.35); font-family: 'Syne', sans-serif; font-size: 13px; font-weight: 600;
          cursor: pointer; transition: all 0.18s;
        }
        .cp-btn-back:hover { border-color: rgba(255,255,255,0.18); color: rgba(255,255,255,0.6); }
        .cp-btn-next {
          flex: 1; display: flex; align-items: center; justify-content: center; gap: 5px;
          padding: 14px 20px;
          background: linear-gradient(135deg, #F59E0B, #F97316); border: none; border-radius: 40px;
          color: #08070D; font-family: 'Syne', sans-serif; font-size: 14px; font-weight: 700;
          cursor: pointer; transition: opacity 0.18s, transform 0.15s;
        }
        .cp-btn-next:hover { opacity: 0.9; }
        .cp-btn-next:active { transform: scale(0.98); }

        /* Success */
        .kyc-success {
          padding: 44px 24px;
          display: flex; flex-direction: column; align-items: center; gap: 12px; text-align: center;
          animation: cp-up 0.4s ease both;
        }
        .kyc-success-icon {
          width: 60px; height: 60px; border-radius: 50%;
          background: rgba(52,211,153,0.1); border: 1px solid rgba(52,211,153,0.28);
          display: flex; align-items: center; justify-content: center;
        }
        .kyc-success-title { font-size: 20px; font-weight: 700; color: #FFFDF7; letter-spacing: -0.02em; }
        .kyc-success-sub { font-size: 12px; color: rgba(255,255,255,0.32); line-height: 1.65; }
        .kyc-success-status { font-size: 10px; color: rgba(245,158,11,0.5); font-family: 'DM Mono', monospace; letter-spacing: 0.1em; margin-top: 4px; }

        @media (max-width: 480px) {
          .cp-card { border-radius: 0; min-height: 100dvh; }
          .cp-root { align-items: flex-start; }
        }
      `}</style>
    </div>
  )
}