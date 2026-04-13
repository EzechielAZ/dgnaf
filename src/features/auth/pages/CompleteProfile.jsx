import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { supabase } from '../../../shared/lib/supabase'
import { useAuthContext } from '../../../shared/contexts/AuthContext'
import DatePicker from 'react-datepicker'
import 'react-datepicker/dist/react-datepicker.css'
import { fr } from 'date-fns/locale'

// Liste des pays d'Afrique (francophone + principaux)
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

export default function CompleteProfile() {
  const { user, refreshProfile } = useAuthContext()
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from?.pathname || '/dashboard'

  const [formData, setFormData] = useState({
    date_naissance: null,
    pays: '',
    ville: '',
    genre: ''
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleDateChange = (date) => {
    setFormData(prev => ({ ...prev, date_naissance: date }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!formData.date_naissance) {
      setError('Veuillez renseigner votre date de naissance')
      return
    }
    if (!formData.pays) {
      setError('Veuillez indiquer votre pays')
      return
    }

    setLoading(true)
    const { error: updateError } = await supabase
      .from('users')
      .update({
        date_naissance: formData.date_naissance.toISOString().split('T')[0],
        pays: formData.pays,
        ville: formData.ville || null,
        genre: formData.genre || null
      })
      .eq('id', user.id)

    if (updateError) {
      setError(updateError.message)
    } else {
      await refreshProfile()
      navigate(from, { replace: true })
    }
    setLoading(false)
  }

  return (
    <div className="fullscreen-profile">
      <div className="profile-content">
        <div className="profile-header">
          <h1>Complétez votre profil</h1>
          <p>Quelques informations pour personnaliser votre expérience</p>
        </div>

        <form onSubmit={handleSubmit} className="profile-form">
          <div className="form-group">
            <label>Date de naissance <span className="required">*</span></label>
            <DatePicker
              selected={formData.date_naissance}
              onChange={handleDateChange}
              dateFormat="dd/MM/yyyy"
              locale={fr}
              maxDate={new Date()}
              showYearDropdown
              scrollableYearDropdown
              yearDropdownItemNumber={100}
              placeholderText="JJ/MM/AAAA"
              className="date-picker"
              wrapperClassName="date-picker-wrapper"
              required
            />
          </div>

          <div className="form-group">
            <label>Pays <span className="required">*</span></label>
            <select
              name="pays"
              value={formData.pays}
              onChange={handleChange}
              required
              className="custom-select"
            >
              <option value="">Sélectionnez votre pays</option>
              {AFRICAN_COUNTRIES.map(country => (
                <option key={country} value={country}>{country}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Ville (optionnel)</label>
            <input
              type="text"
              name="ville"
              value={formData.ville}
              onChange={handleChange}
              placeholder="Ex: Cotonou, Dakar, Abidjan..."
              className="custom-input"
            />
          </div>

          <div className="form-group">
            <label>Genre (optionnel)</label>
            <select
              name="genre"
              value={formData.genre}
              onChange={handleChange}
              className="custom-select"
            >
              <option value="">Non précisé</option>
              <option value="homme">Homme</option>
              <option value="femme">Femme</option>
              <option value="autre">Autre</option>
            </select>
          </div>

          {error && <div className="error-message">{error}</div>}

          <button type="submit" disabled={loading} className="submit-btn">
            {loading ? 'Enregistrement...' : 'Continuer'}
          </button>
        </form>

        <p className="legal-note">
          Vos données sont confidentielles et utilisées uniquement pour l'accès au contenu.
        </p>
      </div>

      <style>{`
        .fullscreen-profile {
          position: fixed;
          inset: 0;
          background: linear-gradient(135deg, #0a0a12 0%, #0f0d1a 100%);
          display: flex;
          align-items: center;
          justify-content: center;
          overflow-y: auto;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
        }

        .profile-content {
          width: 100%;
          max-width: 500px;
          padding: 32px 24px 48px;
          margin: auto;
        }

        .profile-header {
          text-align: center;
          margin-bottom: 32px;
        }

        .profile-header h1 {
          font-size: 28px;
          font-weight: 700;
          background: linear-gradient(135deg, #fff, #a78bfa);
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
          margin-bottom: 8px;
        }

        .profile-header p {
          font-size: 14px;
          color: rgba(255,255,255,0.5);
        }

        .profile-form {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .form-group {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .form-group label {
          font-size: 13px;
          font-weight: 600;
          color: rgba(255,255,255,0.7);
          letter-spacing: 0.3px;
        }

        .required {
          color: #ff6b35;
        }

        .custom-input,
        .custom-select,
        .date-picker-wrapper input,
        .react-datepicker-wrapper input {
          width: 100%;
          padding: 14px 16px;
          background: rgba(255,255,255,0.05);
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 12px;
          color: white;
          font-size: 15px;
          transition: all 0.2s;
          outline: none;
        }

        .custom-input:focus,
        .custom-select:focus,
        .react-datepicker-wrapper input:focus {
          border-color: #ff6b35;
          background: rgba(255,255,255,0.08);
          box-shadow: 0 0 0 3px rgba(255,107,53,0.2);
        }

        .react-datepicker-wrapper {
          width: 100%;
        }

        .react-datepicker-popper {
          z-index: 2;
        }

        .react-datepicker {
          background: #1e1b2e;
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 16px;
          font-family: inherit;
        }

        .react-datepicker__header {
          background: #2a253e;
          border-bottom: 1px solid rgba(255,255,255,0.1);
        }

        .react-datepicker__current-month,
        .react-datepicker__day-name {
          color: white;
        }

        .react-datepicker__day {
          color: rgba(255,255,255,0.8);
        }

        .react-datepicker__day:hover {
          background: #ff6b35;
        }

        .react-datepicker__day--selected {
          background: #ff6b35;
          color: white;
        }

        .react-datepicker__day--keyboard-selected {
          background: rgba(255,107,53,0.5);
        }

        .submit-btn {
          margin-top: 12px;
          padding: 14px;
          background: linear-gradient(135deg, #ff6b35, #f97316);
          border: none;
          border-radius: 40px;
          color: white;
          font-weight: 700;
          font-size: 16px;
          cursor: pointer;
          transition: transform 0.15s, opacity 0.2s;
        }

        .submit-btn:hover:not(:disabled) {
          transform: scale(0.98);
          opacity: 0.9;
        }

        .submit-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .error-message {
          background: rgba(244,63,94,0.1);
          border-left: 3px solid #f43f5e;
          padding: 12px;
          border-radius: 8px;
          font-size: 13px;
          color: #f43f5e;
          text-align: center;
        }

        .legal-note {
          text-align: center;
          font-size: 11px;
          color: rgba(255,255,255,0.25);
          margin-top: 32px;
        }

        @media (max-width: 640px) {
          .profile-content {
            padding: 24px 20px 40px;
          }
          .profile-header h1 {
            font-size: 24px;
          }
          .custom-input,
          .custom-select,
          .react-datepicker-wrapper input {
            padding: 12px 14px;
            font-size: 14px;
          }
        }
      `}</style>
    </div>
  )
}