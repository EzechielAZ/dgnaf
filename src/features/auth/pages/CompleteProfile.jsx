import { useState, useRef, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { supabase } from '../../../shared/lib/supabase'
import { useAuthContext } from '../../../shared/contexts/AuthContext'
import DatePicker from 'react-datepicker'
import 'react-datepicker/dist/react-datepicker.css'
import { fr } from 'date-fns/locale'

// ─────────────────────────────────────────────
// COUNTRIES DATA
// African countries listed first (flagged), then rest of world
// ─────────────────────────────────────────────
const AFRICAN_COUNTRIES = [
  { value: 'Afrique du Sud', label: 'Afrique du Sud', flag: '🇿🇦', continent: 'africa' },
  { value: 'Algérie', label: 'Algérie', flag: '🇩🇿', continent: 'africa' },
  { value: 'Angola', label: 'Angola', flag: '🇦🇴', continent: 'africa' },
  { value: 'Bénin', label: 'Bénin', flag: '🇧🇯', continent: 'africa' },
  { value: 'Botswana', label: 'Botswana', flag: '🇧🇼', continent: 'africa' },
  { value: 'Burkina Faso', label: 'Burkina Faso', flag: '🇧🇫', continent: 'africa' },
  { value: 'Burundi', label: 'Burundi', flag: '🇧🇮', continent: 'africa' },
  { value: 'Cameroun', label: 'Cameroun', flag: '🇨🇲', continent: 'africa' },
  { value: 'Cap-Vert', label: 'Cap-Vert', flag: '🇨🇻', continent: 'africa' },
  { value: 'Comores', label: 'Comores', flag: '🇰🇲', continent: 'africa' },
  { value: 'Congo (Brazzaville)', label: 'Congo (Brazzaville)', flag: '🇨🇬', continent: 'africa' },
  { value: 'Congo (Kinshasa)', label: 'Congo (Kinshasa)', flag: '🇨🇩', continent: 'africa' },
  { value: "Côte d'Ivoire", label: "Côte d'Ivoire", flag: '🇨🇮', continent: 'africa' },
  { value: 'Djibouti', label: 'Djibouti', flag: '🇩🇯', continent: 'africa' },
  { value: 'Égypte', label: 'Égypte', flag: '🇪🇬', continent: 'africa' },
  { value: 'Érythrée', label: 'Érythrée', flag: '🇪🇷', continent: 'africa' },
  { value: 'Éthiopie', label: 'Éthiopie', flag: '🇪🇹', continent: 'africa' },
  { value: 'Gabon', label: 'Gabon', flag: '🇬🇦', continent: 'africa' },
  { value: 'Gambie', label: 'Gambie', flag: '🇬🇲', continent: 'africa' },
  { value: 'Ghana', label: 'Ghana', flag: '🇬🇭', continent: 'africa' },
  { value: 'Guinée', label: 'Guinée', flag: '🇬🇳', continent: 'africa' },
  { value: 'Guinée-Bissau', label: 'Guinée-Bissau', flag: '🇬🇼', continent: 'africa' },
  { value: 'Guinée équatoriale', label: 'Guinée équatoriale', flag: '🇬🇶', continent: 'africa' },
  { value: 'Kenya', label: 'Kenya', flag: '🇰🇪', continent: 'africa' },
  { value: 'Lesotho', label: 'Lesotho', flag: '🇱🇸', continent: 'africa' },
  { value: 'Libéria', label: 'Libéria', flag: '🇱🇷', continent: 'africa' },
  { value: 'Libye', label: 'Libye', flag: '🇱🇾', continent: 'africa' },
  { value: 'Madagascar', label: 'Madagascar', flag: '🇲🇬', continent: 'africa' },
  { value: 'Malawi', label: 'Malawi', flag: '🇲🇼', continent: 'africa' },
  { value: 'Mali', label: 'Mali', flag: '🇲🇱', continent: 'africa' },
  { value: 'Maroc', label: 'Maroc', flag: '🇲🇦', continent: 'africa' },
  { value: 'Maurice', label: 'Maurice', flag: '🇲🇺', continent: 'africa' },
  { value: 'Mauritanie', label: 'Mauritanie', flag: '🇲🇷', continent: 'africa' },
  { value: 'Mozambique', label: 'Mozambique', flag: '🇲🇿', continent: 'africa' },
  { value: 'Namibie', label: 'Namibie', flag: '🇳🇦', continent: 'africa' },
  { value: 'Niger', label: 'Niger', flag: '🇳🇪', continent: 'africa' },
  { value: 'Nigeria', label: 'Nigeria', flag: '🇳🇬', continent: 'africa' },
  { value: 'Ouganda', label: 'Ouganda', flag: '🇺🇬', continent: 'africa' },
  { value: 'Rwanda', label: 'Rwanda', flag: '🇷🇼', continent: 'africa' },
  { value: 'São Tomé-et-Príncipe', label: 'São Tomé-et-Príncipe', flag: '🇸🇹', continent: 'africa' },
  { value: 'Sénégal', label: 'Sénégal', flag: '🇸🇳', continent: 'africa' },
  { value: 'Seychelles', label: 'Seychelles', flag: '🇸🇨', continent: 'africa' },
  { value: 'Sierra Leone', label: 'Sierra Leone', flag: '🇸🇱', continent: 'africa' },
  { value: 'Somalie', label: 'Somalie', flag: '🇸🇴', continent: 'africa' },
  { value: 'Soudan', label: 'Soudan', flag: '🇸🇩', continent: 'africa' },
  { value: 'Soudan du Sud', label: 'Soudan du Sud', flag: '🇸🇸', continent: 'africa' },
  { value: 'Swaziland', label: 'Swaziland', flag: '🇸🇿', continent: 'africa' },
  { value: 'Tanzanie', label: 'Tanzanie', flag: '🇹🇿', continent: 'africa' },
  { value: 'Tchad', label: 'Tchad', flag: '🇹🇩', continent: 'africa' },
  { value: 'Togo', label: 'Togo', flag: '🇹🇬', continent: 'africa' },
  { value: 'Tunisie', label: 'Tunisie', flag: '🇹🇳', continent: 'africa' },
  { value: 'Zambie', label: 'Zambie', flag: '🇿🇲', continent: 'africa' },
  { value: 'Zimbabwe', label: 'Zimbabwe', flag: '🇿🇼', continent: 'africa' },
]

const OTHER_COUNTRIES = [
  { value: 'Afghanistan', label: 'Afghanistan', flag: '🇦🇫' },
  { value: 'Albanie', label: 'Albanie', flag: '🇦🇱' },
  { value: 'Allemagne', label: 'Allemagne', flag: '🇩🇪' },
  { value: 'Andorre', label: 'Andorre', flag: '🇦🇩' },
  { value: 'Arabie Saoudite', label: 'Arabie Saoudite', flag: '🇸🇦' },
  { value: 'Argentine', label: 'Argentine', flag: '🇦🇷' },
  { value: 'Arménie', label: 'Arménie', flag: '🇦🇲' },
  { value: 'Australie', label: 'Australie', flag: '🇦🇺' },
  { value: 'Autriche', label: 'Autriche', flag: '🇦🇹' },
  { value: 'Azerbaïdjan', label: 'Azerbaïdjan', flag: '🇦🇿' },
  { value: 'Bahamas', label: 'Bahamas', flag: '🇧🇸' },
  { value: 'Bahreïn', label: 'Bahreïn', flag: '🇧🇭' },
  { value: 'Bangladesh', label: 'Bangladesh', flag: '🇧🇩' },
  { value: 'Belgique', label: 'Belgique', flag: '🇧🇪' },
  { value: 'Belize', label: 'Belize', flag: '🇧🇿' },
  { value: 'Bolivie', label: 'Bolivie', flag: '🇧🇴' },
  { value: 'Bosnie-Herzégovine', label: 'Bosnie-Herzégovine', flag: '🇧🇦' },
  { value: 'Brésil', label: 'Brésil', flag: '🇧🇷' },
  { value: 'Brunei', label: 'Brunei', flag: '🇧🇳' },
  { value: 'Bulgarie', label: 'Bulgarie', flag: '🇧🇬' },
  { value: 'Cambodge', label: 'Cambodge', flag: '🇰🇭' },
  { value: 'Canada', label: 'Canada', flag: '🇨🇦' },
  { value: 'Chili', label: 'Chili', flag: '🇨🇱' },
  { value: 'Chine', label: 'Chine', flag: '🇨🇳' },
  { value: 'Chypre', label: 'Chypre', flag: '🇨🇾' },
  { value: 'Colombie', label: 'Colombie', flag: '🇨🇴' },
  { value: 'Costa Rica', label: 'Costa Rica', flag: '🇨🇷' },
  { value: 'Croatie', label: 'Croatie', flag: '🇭🇷' },
  { value: 'Cuba', label: 'Cuba', flag: '🇨🇺' },
  { value: 'Danemark', label: 'Danemark', flag: '🇩🇰' },
  { value: 'Dominique', label: 'Dominique', flag: '🇩🇲' },
  { value: 'Équateur', label: 'Équateur', flag: '🇪🇨' },
  { value: 'Espagne', label: 'Espagne', flag: '🇪🇸' },
  { value: 'Estonie', label: 'Estonie', flag: '🇪🇪' },
  { value: 'États-Unis', label: 'États-Unis', flag: '🇺🇸' },
  { value: 'Fidji', label: 'Fidji', flag: '🇫🇯' },
  { value: 'Finlande', label: 'Finlande', flag: '🇫🇮' },
  { value: 'France', label: 'France', flag: '🇫🇷' },
  { value: 'Géorgie', label: 'Géorgie', flag: '🇬🇪' },
  { value: 'Grèce', label: 'Grèce', flag: '🇬🇷' },
  { value: 'Guatemala', label: 'Guatemala', flag: '🇬🇹' },
  { value: 'Haïti', label: 'Haïti', flag: '🇭🇹' },
  { value: 'Honduras', label: 'Honduras', flag: '🇭🇳' },
  { value: 'Hongrie', label: 'Hongrie', flag: '🇭🇺' },
  { value: 'Inde', label: 'Inde', flag: '🇮🇳' },
  { value: 'Indonésie', label: 'Indonésie', flag: '🇮🇩' },
  { value: 'Irak', label: 'Irak', flag: '🇮🇶' },
  { value: 'Iran', label: 'Iran', flag: '🇮🇷' },
  { value: 'Irlande', label: 'Irlande', flag: '🇮🇪' },
  { value: 'Islande', label: 'Islande', flag: '🇮🇸' },
  { value: 'Israël', label: 'Israël', flag: '🇮🇱' },
  { value: 'Italie', label: 'Italie', flag: '🇮🇹' },
  { value: 'Jamaïque', label: 'Jamaïque', flag: '🇯🇲' },
  { value: 'Japon', label: 'Japon', flag: '🇯🇵' },
  { value: 'Jordanie', label: 'Jordanie', flag: '🇯🇴' },
  { value: 'Kazakhstan', label: 'Kazakhstan', flag: '🇰🇿' },
  { value: 'Kirghizistan', label: 'Kirghizistan', flag: '🇰🇬' },
  { value: 'Koweït', label: 'Koweït', flag: '🇰🇼' },
  { value: 'Laos', label: 'Laos', flag: '🇱🇦' },
  { value: 'Liban', label: 'Liban', flag: '🇱🇧' },
  { value: 'Liechtenstein', label: 'Liechtenstein', flag: '🇱🇮' },
  { value: 'Lituanie', label: 'Lituanie', flag: '🇱🇹' },
  { value: 'Luxembourg', label: 'Luxembourg', flag: '🇱🇺' },
  { value: 'Macédoine du Nord', label: 'Macédoine du Nord', flag: '🇲🇰' },
  { value: 'Malaisie', label: 'Malaisie', flag: '🇲🇾' },
  { value: 'Maldives', label: 'Maldives', flag: '🇲🇻' },
  { value: 'Malte', label: 'Malte', flag: '🇲🇹' },
  { value: 'Mexique', label: 'Mexique', flag: '🇲🇽' },
  { value: 'Moldavie', label: 'Moldavie', flag: '🇲🇩' },
  { value: 'Monaco', label: 'Monaco', flag: '🇲🇨' },
  { value: 'Mongolie', label: 'Mongolie', flag: '🇲🇳' },
  { value: 'Monténégro', label: 'Monténégro', flag: '🇲🇪' },
  { value: 'Myanmar', label: 'Myanmar', flag: '🇲🇲' },
  { value: 'Népal', label: 'Népal', flag: '🇳🇵' },
  { value: 'Nicaragua', label: 'Nicaragua', flag: '🇳🇮' },
  { value: 'Norvège', label: 'Norvège', flag: '🇳🇴' },
  { value: 'Nouvelle-Zélande', label: 'Nouvelle-Zélande', flag: '🇳🇿' },
  { value: 'Oman', label: 'Oman', flag: '🇴🇲' },
  { value: 'Pakistan', label: 'Pakistan', flag: '🇵🇰' },
  { value: 'Palestine', label: 'Palestine', flag: '🇵🇸' },
  { value: 'Panama', label: 'Panama', flag: '🇵🇦' },
  { value: 'Paraguay', label: 'Paraguay', flag: '🇵🇾' },
  { value: 'Pays-Bas', label: 'Pays-Bas', flag: '🇳🇱' },
  { value: 'Pérou', label: 'Pérou', flag: '🇵🇪' },
  { value: 'Philippines', label: 'Philippines', flag: '🇵🇭' },
  { value: 'Pologne', label: 'Pologne', flag: '🇵🇱' },
  { value: 'Portugal', label: 'Portugal', flag: '🇵🇹' },
  { value: 'Qatar', label: 'Qatar', flag: '🇶🇦' },
  { value: 'République dominicaine', label: 'République dominicaine', flag: '🇩🇴' },
  { value: 'République tchèque', label: 'République tchèque', flag: '🇨🇿' },
  { value: 'Roumanie', label: 'Roumanie', flag: '🇷🇴' },
  { value: 'Royaume-Uni', label: 'Royaume-Uni', flag: '🇬🇧' },
  { value: 'Russie', label: 'Russie', flag: '🇷🇺' },
  { value: 'Salvador', label: 'Salvador', flag: '🇸🇻' },
  { value: 'Serbie', label: 'Serbie', flag: '🇷🇸' },
  { value: 'Singapour', label: 'Singapour', flag: '🇸🇬' },
  { value: 'Slovaquie', label: 'Slovaquie', flag: '🇸🇰' },
  { value: 'Slovénie', label: 'Slovénie', flag: '🇸🇮' },
  { value: 'Sri Lanka', label: 'Sri Lanka', flag: '🇱🇰' },
  { value: 'Suède', label: 'Suède', flag: '🇸🇪' },
  { value: 'Suisse', label: 'Suisse', flag: '🇨🇭' },
  { value: 'Syrie', label: 'Syrie', flag: '🇸🇾' },
  { value: 'Taïwan', label: 'Taïwan', flag: '🇹🇼' },
  { value: 'Tadjikistan', label: 'Tadjikistan', flag: '🇹🇯' },
  { value: 'Thaïlande', label: 'Thaïlande', flag: '🇹🇭' },
  { value: 'Timor oriental', label: 'Timor oriental', flag: '🇹🇱' },
  { value: 'Trinité-et-Tobago', label: 'Trinité-et-Tobago', flag: '🇹🇹' },
  { value: 'Turquie', label: 'Turquie', flag: '🇹🇷' },
  { value: 'Turkménistan', label: 'Turkménistan', flag: '🇹🇲' },
  { value: 'Ukraine', label: 'Ukraine', flag: '🇺🇦' },
  { value: 'Uruguay', label: 'Uruguay', flag: '🇺🇾' },
  { value: 'Ouzbékistan', label: 'Ouzbékistan', flag: '🇺🇿' },
  { value: 'Venezuela', label: 'Venezuela', flag: '🇻🇪' },
  { value: 'Vietnam', label: 'Vietnam', flag: '🇻🇳' },
  { value: 'Yémen', label: 'Yémen', flag: '🇾🇪' },
]

// ─────────────────────────────────────────────
// SEARCHABLE COUNTRY SELECT
// ─────────────────────────────────────────────
function CountrySelect({ value, onChange, disabled }) {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const ref = useRef(null)
  const searchRef = useRef(null)

  const allCountries = [
    { groupLabel: '🌍 Afrique', items: AFRICAN_COUNTRIES },
    { groupLabel: '🌐 Reste du monde', items: OTHER_COUNTRIES },
  ]

  const normalize = (str) =>
    str.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

  const filtered = search.trim()
    ? [
        {
          groupLabel: '🔍 Résultats',
          items: [...AFRICAN_COUNTRIES, ...OTHER_COUNTRIES].filter(c =>
            normalize(c.label).includes(normalize(search))
          ),
        },
      ]
    : allCountries

  const selected = [...AFRICAN_COUNTRIES, ...OTHER_COUNTRIES].find(c => c.value === value)

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  useEffect(() => {
    if (open && searchRef.current) {
      setTimeout(() => searchRef.current?.focus(), 50)
    } else {
      setSearch('')
    }
  }, [open])

  const handleSelect = (val) => {
    onChange(val)
    setOpen(false)
  }

  return (
    <div ref={ref} className={`ccs-root ${open ? 'ccs-open' : ''} ${disabled ? 'ccs-disabled' : ''}`}>
      <button
        type="button"
        className="ccs-trigger"
        onClick={() => !disabled && setOpen(v => !v)}
        disabled={disabled}
      >
        {selected ? (
          <span className="ccs-selected">
            <span className="ccs-flag">{selected.flag}</span>
            <span className="ccs-name">{selected.label}</span>
          </span>
        ) : (
          <span className="ccs-placeholder">Sélectionnez votre pays…</span>
        )}
        <span className={`ccs-arrow ${open ? 'ccs-arrow-up' : ''}`}>
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M6 9l6 6 6-6"/>
          </svg>
        </span>
      </button>

      {open && (
        <div className="ccs-dropdown">
          {/* Search bar */}
          <div className="ccs-search-wrap">
            <svg className="ccs-search-icon" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>
            </svg>
            <input
              ref={searchRef}
              type="text"
              className="ccs-search-input"
              placeholder="Rechercher un pays…"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            {search && (
              <button type="button" className="ccs-search-clear" onClick={() => setSearch('')}>
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M18 6L6 18M6 6l12 12"/>
                </svg>
              </button>
            )}
          </div>

          {/* List */}
          <div className="ccs-list">
            {filtered.map(group => (
              <div key={group.groupLabel}>
                {!search.trim() && (
                  <div className="ccs-group-label">{group.groupLabel}</div>
                )}
                {group.items.length === 0 && (
                  <div className="ccs-empty">Aucun résultat</div>
                )}
                {group.items.map(opt => (
                  <button
                    key={opt.value}
                    type="button"
                    className={`ccs-option ${opt.value === value ? 'ccs-option-active' : ''}`}
                    onClick={() => handleSelect(opt.value)}
                  >
                    <span className="ccs-flag">{opt.flag}</span>
                    <span className="ccs-option-label">{opt.label}</span>
                    {opt.value === value && (
                      <span className="ccs-check">
                        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                          <path d="M20 6L9 17l-5-5"/>
                        </svg>
                      </span>
                    )}
                  </button>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

// ─────────────────────────────────────────────
// ICONS
// ─────────────────────────────────────────────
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
const ShieldIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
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
  { id: 'date',     label: 'Naissance',    Icon: CalendarIcon },
  { id: 'pays',     label: 'Localisation', Icon: MapPinIcon },
  { id: 'identite', label: 'Identité',     Icon: UserIcon },
]

const STEPS = ['date', 'pays', 'identite']

// ─────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────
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
      setError('Veuillez sélectionner votre pays de résidence')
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

  const STEP_CONTENT = {
    0: {
      title: 'Date de naissance',
      sub: 'Requise pour vérifier votre éligibilité et valider votre identité lors des retraits',
      kycNote: 'Champ KYC obligatoire — utilisé pour la vérification réglementaire',
    },
    1: {
      title: 'Pays de résidence',
      sub: 'Détermine les règles fiscales, les devises disponibles et les plafonds de retrait applicables',
      kycNote: 'Champ KYC obligatoire — requis pour le traitement des paiements sortants',
    },
    2: {
      title: 'Identité',
      sub: 'Information complémentaire pour personnaliser votre expérience sur la plateforme',
      kycNote: 'Optionnel — non transmis aux organismes de vérification',
    },
  }

  return (
    <div className="cp-root">
      <div className="cp-orb cp-orb-1" />
      <div className="cp-orb cp-orb-2" />

      <div className="cp-card">

        {/* Stepper */}
        <div className="cp-stepper">
          {STEP_META.map((s, i) => (
            <div key={s.id} className={`cp-step-item ${i <= step ? 'cp-step-item--done' : ''} ${i === step ? 'cp-step-item--active' : ''}`}>
              <div className="cp-step-dot">
                {i < step ? <CheckIcon /> : <s.Icon />}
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
          <h1 className="cp-header-title">{STEP_CONTENT[step].title}</h1>
          <p className="cp-header-sub">{STEP_CONTENT[step].sub}</p>
          <div className="cp-kyc-badge">
            <ShieldIcon />
            <span>{STEP_CONTENT[step].kycNote}</span>
          </div>
        </div>

        {/* Step 0 — Date */}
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
                Pays de résidence <span className="cp-required">*</span>
              </label>
              <CountrySelect
                value={formData.pays}
                onChange={(val) => { setError(''); setFormData(p => ({ ...p, pays: val })) }}
                disabled={false}
              />
            </div>
            <div className="cp-field-group">
              <label className="cp-label">
                Ville <span className="cp-optional">optionnel</span>
              </label>
              <div className="cp-input-wrap">
                <input
                  type="text"
                  name="ville"
                  value={formData.ville}
                  onChange={handleChange}
                  placeholder="Ex: Cotonou, Lagos, Dakar…"
                  className="cp-input"
                />
                <div className="cp-field-icon"><MapPinIcon /></div>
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
                  { val: 'homme',  label: 'Homme',       emoji: '♂' },
                  { val: 'femme',  label: 'Femme',        emoji: '♀' },
                  { val: 'autre',  label: 'Autre',        emoji: '·' },
                  { val: '',       label: 'Non précisé',  emoji: '—' },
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
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{flexShrink:0}}>
              <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
            {error}
          </div>
        )}

        {/* Actions */}
        <div className="cp-actions">
          {step > 0 && (
            <button type="button" className="cp-btn-back" onClick={() => { setError(''); setStep(s => s - 1) }}>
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
                ? 'Valider mon profil'
                : (<>Continuer <ChevronRight /></>)
            }
          </button>
        </div>

        {/* Legal */}
        <p className="cp-legal">
          Données chiffrées · Conformité réglementaire · Jamais revendues
        </p>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700&family=DM+Mono:wght@400;500&display=swap');

        .cp-root {
          position: fixed; inset: 0;
          background: #06050C;
          display: flex; align-items: center; justify-content: center;
          overflow-y: auto;
          font-family: 'Syne', sans-serif;
        }

        .cp-orb { position: fixed; border-radius: 50%; pointer-events: none; filter: blur(80px); opacity: 0.18; }
        .cp-orb-1 { width: 420px; height: 420px; background: #F59E0B; top: -120px; left: -80px; }
        .cp-orb-2 { width: 320px; height: 320px; background: #C084FC; bottom: -100px; right: -60px; }

        .cp-card {
          position: relative; width: 100%; max-width: 440px; margin: auto;
          padding: 36px 28px 32px;
          background: rgba(255,255,255,0.028);
          border: 1px solid rgba(255,255,255,0.07);
          border-radius: 28px; backdrop-filter: blur(12px);
          animation: cp-fadein 0.4s ease both;
        }
        @keyframes cp-fadein { from { opacity:0; transform:translateY(16px); } to { opacity:1; transform:translateY(0); } }

        /* Stepper */
        .cp-stepper { display:flex; align-items:center; margin-bottom: 32px; }
        .cp-step-item { display:flex; flex-direction:column; align-items:center; position:relative; flex:1; gap:6px; }
        .cp-step-dot {
          width:36px; height:36px; border-radius:50%;
          background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.1);
          display:flex; align-items:center; justify-content:center;
          color:rgba(255,255,255,0.25); transition: all 0.25s ease;
        }
        .cp-step-item--active .cp-step-dot { background:rgba(245,158,11,0.12); border-color:rgba(245,158,11,0.4); color:#F59E0B; }
        .cp-step-item--done .cp-step-dot   { background:rgba(52,211,153,0.1);  border-color:rgba(52,211,153,0.35); color:#34D399; }
        .cp-step-label { font-size:10px; font-weight:600; letter-spacing:0.06em; color:rgba(255,255,255,0.2); text-transform:uppercase; white-space:nowrap; transition:color 0.25s; }
        .cp-step-item--active .cp-step-label { color:#F59E0B; }
        .cp-step-item--done .cp-step-label  { color:rgba(52,211,153,0.6); }
        .cp-step-line { position:absolute; top:18px; left:calc(50% + 22px); right:calc(-50% + 22px); height:1px; background:rgba(255,255,255,0.08); transition:background 0.3s; }
        .cp-step-line--done { background:rgba(52,211,153,0.3); }

        /* Header */
        .cp-header { margin-bottom: 24px; }
        .cp-header-eyebrow { display:block; font-size:10px; font-weight:600; letter-spacing:0.16em; text-transform:uppercase; color:rgba(245,158,11,0.65); margin-bottom:8px; font-family:'DM Mono',monospace; }
        .cp-header-title { font-size:24px; font-weight:700; color:#FFFDF7; margin:0 0 8px; letter-spacing:-0.02em; line-height:1.15; }
        .cp-header-sub { font-size:13px; color:rgba(255,255,255,0.38); margin:0 0 12px; line-height:1.55; }

        /* KYC Badge */
        .cp-kyc-badge {
          display:inline-flex; align-items:center; gap:6px;
          padding:6px 12px;
          background:rgba(52,211,153,0.06); border:1px solid rgba(52,211,153,0.2);
          border-radius:40px;
          font-size:11px; font-weight:500; color:rgba(52,211,153,0.75);
          font-family:'DM Mono', monospace;
        }

        /* Fields */
        .cp-fields { display:flex; flex-direction:column; gap:18px; margin-bottom:24px; animation:cp-slidein 0.25s ease both; }
        @keyframes cp-slidein { from { opacity:0; transform:translateX(12px); } to { opacity:1; transform:translateX(0); } }
        .cp-field-group { display:flex; flex-direction:column; gap:8px; }
        .cp-label { font-size:12px; font-weight:600; color:rgba(255,255,255,0.55); letter-spacing:0.05em; text-transform:uppercase; }
        .cp-required { color:#F59E0B; }
        .cp-optional { font-size:10px; font-weight:500; color:rgba(255,255,255,0.2); text-transform:none; letter-spacing:0; margin-left:6px; }

        /* Text inputs */
        .cp-input-wrap, .cp-datepicker-wrap { position:relative; }
        .cp-input, .cp-datepicker-wrapper input, .react-datepicker-wrapper input {
          width:100%; padding:14px 44px 14px 16px;
          background:rgba(255,255,255,0.04); border:1px solid rgba(255,255,255,0.09);
          border-radius:12px; color:#FFFDF7; font-size:15px;
          font-family:'Syne',sans-serif; outline:none; -webkit-appearance:none;
          transition:border-color 0.2s, background 0.2s;
        }
        .cp-input:focus, .react-datepicker-wrapper input:focus { border-color:rgba(245,158,11,0.4); background:rgba(245,158,11,0.04); }
        .cp-input::placeholder, .react-datepicker-wrapper input::placeholder { color:rgba(255,255,255,0.2); }
        .cp-datepicker-wrapper, .react-datepicker-wrapper { width:100%; }
        .cp-field-icon { position:absolute; right:14px; top:50%; transform:translateY(-50%); color:rgba(255,255,255,0.2); pointer-events:none; display:flex; align-items:center; }

        /* DatePicker */
        .react-datepicker { background:#13111F !important; border:1px solid rgba(255,255,255,0.1) !important; border-radius:16px !important; font-family:'Syne',sans-serif !important; }
        .react-datepicker__header { background:#1d1a2e !important; border-bottom:1px solid rgba(255,255,255,0.07) !important; border-radius:16px 16px 0 0 !important; }
        .react-datepicker__current-month, .react-datepicker__day-name, .react-datepicker-time__header { color:rgba(255,255,255,0.7) !important; }
        .react-datepicker__day { color:rgba(255,255,255,0.7) !important; }
        .react-datepicker__day:hover { background:rgba(245,158,11,0.2) !important; border-radius:8px !important; }
        .react-datepicker__day--selected { background:#F59E0B !important; color:#000 !important; border-radius:8px !important; }
        .react-datepicker__day--keyboard-selected { background:rgba(245,158,11,0.3) !important; border-radius:8px !important; }
        .react-datepicker__navigation-icon::before { border-color:rgba(255,255,255,0.4) !important; }
        .react-datepicker__year-dropdown, .react-datepicker__month-dropdown { background:#1d1a2e !important; border:1px solid rgba(255,255,255,0.1) !important; }
        .react-datepicker__year-option, .react-datepicker__month-option { color:rgba(255,255,255,0.7) !important; }
        .react-datepicker__year-option:hover, .react-datepicker__month-option:hover { background:rgba(245,158,11,0.2) !important; }
        .react-datepicker-popper { z-index:200; }

        /* ── Country Custom Select ── */
        .ccs-root { position:relative; user-select:none; }
        .ccs-trigger {
          width:100%; height:52px;
          display:flex; align-items:center; justify-content:space-between; gap:8px;
          padding:0 14px 0 16px;
          background:rgba(255,255,255,0.04); border:1px solid rgba(255,255,255,0.09);
          border-radius:12px; cursor:pointer; text-align:left;
          font-family:'Syne',sans-serif; transition:all 0.2s;
        }
        .ccs-trigger:focus { outline:none; }
        .ccs-open .ccs-trigger { background:rgba(245,158,11,0.05); border-color:rgba(245,158,11,0.35); box-shadow:0 0 0 3px rgba(245,158,11,0.07); }
        .ccs-disabled .ccs-trigger { opacity:0.45; cursor:not-allowed; }
        .ccs-selected { display:flex; align-items:center; gap:10px; flex:1; overflow:hidden; }
        .ccs-flag { font-size:20px; line-height:1; flex-shrink:0; }
        .ccs-name { font-size:15px; color:#FFFDF7; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
        .ccs-placeholder { font-size:15px; color:rgba(255,255,255,0.22); font-weight:400; }
        .ccs-arrow { color:rgba(255,255,255,0.25); display:flex; align-items:center; flex-shrink:0; transition:transform 0.22s ease; }
        .ccs-arrow-up { transform:rotate(180deg); }

        /* Dropdown */
        .ccs-dropdown {
          position:absolute; top:calc(100% + 8px); left:0; right:0;
          background:#0F0C20; border:1px solid rgba(245,158,11,0.2);
          border-radius:16px; box-shadow:0 20px 60px rgba(0,0,0,0.6), 0 0 0 1px rgba(245,158,11,0.05);
          z-index:300; overflow:hidden; animation:ccs-in 0.18s ease;
        }
        @keyframes ccs-in { from { opacity:0; transform:translateY(-6px); } to { opacity:1; transform:translateY(0); } }

        /* Search bar */
        .ccs-search-wrap { display:flex; align-items:center; gap:8px; padding:10px 12px; border-bottom:1px solid rgba(255,255,255,0.06); }
        .ccs-search-icon { color:rgba(255,255,255,0.3); flex-shrink:0; }
        .ccs-search-input {
          flex:1; background:none; border:none; outline:none;
          font-family:'Syne',sans-serif; font-size:13.5px;
          color:#FFFDF7; caret-color:#F59E0B;
        }
        .ccs-search-input::placeholder { color:rgba(255,255,255,0.22); }
        .ccs-search-clear { background:none; border:none; cursor:pointer; color:rgba(255,255,255,0.3); display:flex; align-items:center; padding:2px; }
        .ccs-search-clear:hover { color:rgba(255,255,255,0.6); }

        /* List */
        .ccs-list { max-height:260px; overflow-y:auto; padding:6px; scrollbar-width:thin; scrollbar-color:rgba(245,158,11,0.2) transparent; }
        .ccs-list::-webkit-scrollbar { width:3px; }
        .ccs-list::-webkit-scrollbar-track { background:transparent; }
        .ccs-list::-webkit-scrollbar-thumb { background:rgba(245,158,11,0.2); border-radius:4px; }
        .ccs-group-label { font-size:10px; font-weight:700; letter-spacing:0.1em; text-transform:uppercase; color:rgba(255,255,255,0.2); padding:8px 10px 4px; font-family:'DM Mono',monospace; }
        .ccs-empty { font-size:13px; color:rgba(255,255,255,0.25); padding:12px 10px; text-align:center; font-style:italic; }
        .ccs-option {
          width:100%; display:flex; align-items:center; gap:10px;
          padding:9px 10px; border:none; background:none; border-radius:9px;
          cursor:pointer; font-family:'Syne',sans-serif; font-size:13.5px;
          color:rgba(255,255,255,0.55); text-align:left; transition:all 0.15s;
        }
        .ccs-option:hover { background:rgba(245,158,11,0.08); color:#FFFDF7; }
        .ccs-option-active { background:rgba(245,158,11,0.1); color:#F59E0B; }
        .ccs-option-label { flex:1; }
        .ccs-check { margin-left:auto; color:#F59E0B; display:flex; align-items:center; flex-shrink:0; }

        /* Genre */
        .cp-genre-grid { display:grid; grid-template-columns:1fr 1fr; gap:10px; }
        .cp-genre-btn {
          display:flex; flex-direction:column; align-items:center; gap:6px;
          padding:16px 12px; background:rgba(255,255,255,0.03);
          border:1px solid rgba(255,255,255,0.08); border-radius:14px;
          color:rgba(255,255,255,0.45); font-family:'Syne',sans-serif;
          font-size:13px; font-weight:500; cursor:pointer; transition:all 0.18s ease;
        }
        .cp-genre-btn:hover { background:rgba(255,255,255,0.06); border-color:rgba(255,255,255,0.14); color:rgba(255,255,255,0.7); }
        .cp-genre-btn--active { background:rgba(245,158,11,0.08); border-color:rgba(245,158,11,0.35); color:#F59E0B; }
        .cp-genre-emoji { font-size:22px; line-height:1; opacity:0.7; }
        .cp-genre-btn--active .cp-genre-emoji { opacity:1; }

        /* Error */
        .cp-error { display:flex; align-items:center; gap:8px; padding:12px 14px; background:rgba(248,113,113,0.07); border:1px solid rgba(248,113,113,0.2); border-radius:12px; font-size:13px; color:#F87171; margin-bottom:16px; }

        /* Actions */
        .cp-actions { display:flex; gap:10px; align-items:center; }
        .cp-btn-back { padding:14px 20px; background:transparent; border:1px solid rgba(255,255,255,0.1); border-radius:40px; color:rgba(255,255,255,0.45); font-family:'Syne',sans-serif; font-size:14px; font-weight:600; cursor:pointer; transition:all 0.18s; white-space:nowrap; }
        .cp-btn-back:hover { border-color:rgba(255,255,255,0.2); color:rgba(255,255,255,0.7); }
        .cp-btn-next { flex:1; display:flex; align-items:center; justify-content:center; gap:6px; padding:15px 24px; background:linear-gradient(135deg,#F59E0B 0%,#F97316 100%); border:none; border-radius:40px; color:#08070D; font-family:'Syne',sans-serif; font-size:15px; font-weight:700; cursor:pointer; transition:opacity 0.18s, transform 0.15s; letter-spacing:0.01em; }
        .cp-btn-next:hover:not(:disabled) { opacity:0.9; }
        .cp-btn-next:active:not(:disabled) { transform:scale(0.98); }
        .cp-btn-next:disabled { opacity:0.5; cursor:not-allowed; }

        .cp-spinner { width:18px; height:18px; border:2px solid rgba(0,0,0,0.2); border-top-color:#08070D; border-radius:50%; animation:cp-spin 0.7s linear infinite; display:inline-block; }
        @keyframes cp-spin { to { transform:rotate(360deg); } }

        .cp-legal { text-align:center; font-size:11px; color:rgba(255,255,255,0.18); margin-top:20px; font-family:'DM Mono',monospace; letter-spacing:0.03em; }

        @media (max-width:480px) {
          .cp-card { padding:28px 18px 28px; border-radius:0; min-height:100dvh; }
          .cp-root { align-items:flex-start; }
        }
      `}</style>
    </div>
  )
}