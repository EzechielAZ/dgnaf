// ========== COMPLÉTER LE PROFIL — Refonte + DatePicker custom ==========
// Palette : Violet #6C3FC8 · Orange #FF6A1A · Encre #17122B
// Typo    : Bricolage Grotesque

import { useState, useEffect, useRef } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { supabase } from '../../../shared/lib/supabase'
import { useAuthContext } from '../../../shared/contexts/AuthContext'

/* Photo provisoire : à remplacer par la vôtre */
const PHOTO = 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1400&q=75'

/* Format : CODE:Nom. Les noms sont ceux enregistrés en base, le drapeau vient du code. */
const AFRICA = "ZA:Afrique du Sud|DZ:Algérie|AO:Angola|BJ:Bénin|BW:Botswana|BF:Burkina Faso|BI:Burundi|CM:Cameroun|CV:Cap-Vert|KM:Comores|CG:Congo (Brazzaville)|CD:Congo (Kinshasa)|CI:Côte d'Ivoire|DJ:Djibouti|EG:Égypte|ER:Érythrée|ET:Éthiopie|GA:Gabon|GM:Gambie|GH:Ghana|GN:Guinée|GW:Guinée-Bissau|GQ:Guinée équatoriale|KE:Kenya|LS:Lesotho|LR:Libéria|LY:Libye|MG:Madagascar|MW:Malawi|ML:Mali|MA:Maroc|MU:Maurice|MR:Mauritanie|MZ:Mozambique|NA:Namibie|NE:Niger|NG:Nigeria|UG:Ouganda|RW:Rwanda|ST:São Tomé-et-Príncipe|SN:Sénégal|SC:Seychelles|SL:Sierra Leone|SO:Somalie|SD:Soudan|SS:Soudan du Sud|SZ:Swaziland|TZ:Tanzanie|TD:Tchad|TG:Togo|TN:Tunisie|ZM:Zambie|ZW:Zimbabwe"
const WORLD = "AF:Afghanistan|AL:Albanie|DE:Allemagne|AD:Andorre|SA:Arabie Saoudite|AR:Argentine|AM:Arménie|AU:Australie|AT:Autriche|AZ:Azerbaïdjan|BS:Bahamas|BH:Bahreïn|BD:Bangladesh|BE:Belgique|BZ:Belize|BO:Bolivie|BA:Bosnie-Herzégovine|BR:Brésil|BN:Brunei|BG:Bulgarie|KH:Cambodge|CA:Canada|CL:Chili|CN:Chine|CY:Chypre|CO:Colombie|CR:Costa Rica|HR:Croatie|CU:Cuba|DK:Danemark|DM:Dominique|EC:Équateur|ES:Espagne|EE:Estonie|US:États-Unis|FJ:Fidji|FI:Finlande|FR:France|GE:Géorgie|GR:Grèce|GT:Guatemala|HT:Haïti|HN:Honduras|HU:Hongrie|IN:Inde|ID:Indonésie|IQ:Irak|IR:Iran|IE:Irlande|IS:Islande|IL:Israël|IT:Italie|JM:Jamaïque|JP:Japon|JO:Jordanie|KZ:Kazakhstan|KG:Kirghizistan|KW:Koweït|LA:Laos|LB:Liban|LI:Liechtenstein|LT:Lituanie|LU:Luxembourg|MK:Macédoine du Nord|MY:Malaisie|MV:Maldives|MT:Malte|MX:Mexique|MD:Moldavie|MC:Monaco|MN:Mongolie|ME:Monténégro|MM:Myanmar|NP:Népal|NI:Nicaragua|NO:Norvège|NZ:Nouvelle-Zélande|OM:Oman|PK:Pakistan|PS:Palestine|PA:Panama|PY:Paraguay|NL:Pays-Bas|PE:Pérou|PH:Philippines|PL:Pologne|PT:Portugal|QA:Qatar|DO:République dominicaine|CZ:République tchèque|RO:Roumanie|GB:Royaume-Uni|RU:Russie|SV:Salvador|RS:Serbie|SG:Singapour|SK:Slovaquie|SI:Slovénie|LK:Sri Lanka|SE:Suède|CH:Suisse|SY:Syrie|TW:Taïwan|TJ:Tadjikistan|TH:Thaïlande|TL:Timor oriental|TT:Trinité-et-Tobago|TR:Turquie|TM:Turkménistan|UA:Ukraine|UY:Uruguay|UZ:Ouzbékistan|VE:Venezuela|VN:Vietnam|YE:Yémen"

const parse = (list) => list.split('|').map(item => {
  const [code, name] = item.split(':')
  return { name, flag: String.fromCodePoint(...[...code].map(c => 127397 + c.charCodeAt(0))) }
})
const COUNTRIES = [...parse(AFRICA), ...parse(WORLD)]
const plain = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
const MONTHS = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre']
const WEEKDAYS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'] // Monday = 0
const GENRES = [['homme', 'Homme'], ['femme', 'Femme'], ['autre', 'Autre'], ['', 'Je préfère ne pas le dire']]
const STEPS = [
  ['Quand êtes-vous né(e) ?', 'Obligatoire : cette date sert à vérifier votre identité lors des retraits.'],
  ['Où vivez-vous ?', 'Obligatoire : votre pays détermine les devises, les plafonds et les règles de retrait.'],
  ['Une dernière touche.', 'Facultatif, et non transmis aux organismes de vérification.'],
]

/* Renvoie AAAA-MM-JJ si la date existe et n'est pas future, sinon null (sans décalage de fuseau) */
function toBirthDate({ day, month, year }) {
  if (!day || !month || year.length !== 4 || +year < 1900) return null
  const d = new Date(+year, +month - 1, +day)
  if (d.getDate() !== +day || d > new Date()) return null
  return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`
}

/* ──────────────────────────────────────────────────────────────────────────
   DatePicker custom — calendrier popover, navigation mois/année, fluide.
   ────────────────────────────────────────────────────────────────────────── */
function DatePicker({ value, onChange, disabled }) {
  const today = new Date()
  const todayY = today.getFullYear()
  const todayM = today.getMonth() + 1
  const todayD = today.getDate()

  const years = []
  for (let y = todayY; y >= 1900; y--) years.push(y)

  const [open, setOpen] = useState(false)
  const [viewDate, setViewDate] = useState(() => {
    if (value?.year && value?.month) {
      return { year: +value.year, month: +value.month }
    }
    return { year: todayY - 30, month: 1 }
  })

  const rootRef = useRef(null)
  const triggerRef = useRef(null)

  // Sync la vue quand la valeur externe change
  useEffect(() => {
    if (value?.year && value?.month) {
      setViewDate({ year: +value.year, month: +value.month })
    }
  }, [value?.year, value?.month])

  // Click outside + Escape
  useEffect(() => {
    if (!open) return undefined
    const onPointer = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(false)
    }
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpen(false)
        triggerRef.current?.focus()
      }
    }
    document.addEventListener('mousedown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const selected = !!(value?.day && value?.month && value?.year)
  const display = selected
    ? `${+value.day} ${MONTHS[+value.month - 1]} ${value.year}`
    : 'Choisir une date'

  // Grille du mois affiché
  const firstDay = new Date(viewDate.year, viewDate.month - 1, 1)
  const startWeekday = (firstDay.getDay() + 6) % 7 // lundi = 0
  const daysInMonth = new Date(viewDate.year, viewDate.month, 0).getDate()
  const cells = []
  for (let i = 0; i < startWeekday; i++) cells.push(null)
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push({ day: d, disabled: new Date(viewDate.year, viewDate.month - 1, d) > today })
  }

  const canGoNext =
    viewDate.year < todayY || (viewDate.year === todayY && viewDate.month < todayM)

  const nav = (delta) => {
    setViewDate(v => {
      const m = v.month + delta
      if (m < 1) return { year: Math.max(1900, v.year - 1), month: 12 }
      if (m > 12) return { year: Math.min(todayY, v.year + 1), month: 1 }
      return { year: v.year, month: m }
    })
  }

  const pick = (day) => {
    onChange({
      day: String(day).padStart(2, '0'),
      month: String(viewDate.month).padStart(2, '0'),
      year: String(viewDate.year),
    })
    setOpen(false)
  }

  const clear = () => {
    onChange({ day: '', month: '', year: '' })
    setOpen(false)
  }

  return (
    <div className="cp-dp" ref={rootRef}>
      <button
        ref={triggerRef}
        type="button"
        className={`cp-dp-trigger${selected ? ' has-value' : ''}${open ? ' is-open' : ''}`}
        onClick={() => !disabled && setOpen(o => !o)}
        disabled={disabled}
        aria-haspopup="dialog"
        aria-expanded={open}
      >
        <span className="cp-dp-trigger-text">{display}</span>
        <span className="cp-dp-trigger-icon" aria-hidden="true">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="4" width="18" height="18" rx="2" />
            <line x1="16" y1="2" x2="16" y2="6" />
            <line x1="8" y1="2" x2="8" y2="6" />
            <line x1="3" y1="10" x2="21" y2="10" />
          </svg>
        </span>
      </button>

      {open && (
        <div className="cp-dp-pop" role="dialog" aria-label="Choisir une date">
          <div className="cp-dp-head">
            <button
              type="button"
              className="cp-dp-nav"
              onClick={() => nav(-1)}
              aria-label="Mois précédent"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="15 18 9 12 15 6" />
              </svg>
            </button>

            <div className="cp-dp-selects">
              <select
                className="cp-dp-select"
                value={String(viewDate.month)}
                onChange={e => setViewDate(v => ({ ...v, month: +e.target.value }))}
                aria-label="Mois"
              >
                {MONTHS.map((m, i) => (
                  <option key={m} value={String(i + 1)}>{m}</option>
                ))}
              </select>
              <select
                className="cp-dp-select cp-dp-select--year"
                value={String(viewDate.year)}
                onChange={e => setViewDate(v => ({ ...v, year: +e.target.value }))}
                aria-label="Année"
              >
                {years.map(y => <option key={y} value={String(y)}>{y}</option>)}
              </select>
            </div>

            <button
              type="button"
              className="cp-dp-nav"
              onClick={() => nav(1)}
              aria-label="Mois suivant"
              disabled={!canGoNext}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </button>
          </div>

          <div className="cp-dp-weekdays" aria-hidden="true">
            {WEEKDAYS.map((d, i) => <span key={i}>{d}</span>)}
          </div>

          <div className="cp-dp-grid" role="grid">
            {cells.map((c, i) => {
              if (!c) return <span key={`b${i}`} className="cp-dp-blank" aria-hidden="true" />
              const isSelected = selected &&
                +value.day === c.day &&
                +value.month === viewDate.month &&
                +value.year === viewDate.year
              const isToday = c.day === todayD &&
                viewDate.month === todayM &&
                viewDate.year === todayY
              return (
                <button
                  key={c.day}
                  type="button"
                  role="gridcell"
                  className={`cp-dp-day${isSelected ? ' is-selected' : ''}${isToday ? ' is-today' : ''}`}
                  disabled={c.disabled}
                  onClick={() => pick(c.day)}
                  aria-label={`${c.day} ${MONTHS[viewDate.month - 1]} ${viewDate.year}`}
                >
                  {c.day}
                </button>
              )
            })}
          </div>

          <div className="cp-dp-foot">
            <button
              type="button"
              className="cp-dp-clear"
              onClick={clear}
              disabled={!selected}
            >
              Effacer
            </button>
            <button type="button" className="cp-dp-close" onClick={() => setOpen(false)}>
              Fermer
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

/* ──────────────────────────────────────────────────────────────────────────
   Page
   ────────────────────────────────────────────────────────────────────────── */
export default function CompleteProfile() {
  const { user, refreshProfile } = useAuthContext()
  const navigate = useNavigate()
  const from = useLocation().state?.from?.pathname || '/dashboard'

  const [step, setStep] = useState(0)
  const [data, setData] = useState({ day: '', month: '', year: '', pays: '', ville: '', genre: '' })
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const set = (key, value) => { setError(''); setData(d => ({ ...d, [key]: value })) }
  const setDate = (next) => { setError(''); setData(d => ({ ...d, ...next })) }

  const birth = toBirthDate(data)
  const selected = COUNTRIES.find(c => c.name === data.pays)
  const results = COUNTRIES.filter(c => plain(c.name).includes(plain(search.trim())))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (step === 0 && !birth) return setError('Choisissez votre date de naissance dans le calendrier.')
    if (step === 1 && !data.pays) return setError('Touchez votre pays dans la liste.')
    if (step < 2) { setError(''); return setStep(step + 1) }

    setLoading(true)
    const { error: updateError } = await supabase
      .from('users')
      .update({
        date_naissance: birth,
        pays: data.pays,
        ville: data.ville.trim() || null,
        genre: data.genre || null,
      })
      .eq('id', user.id)

    if (updateError) {
      console.error(updateError)
      setError('Votre profil n’a pas été enregistré. Vérifiez votre connexion et réessayez.')
      return setLoading(false)
    }
    await refreshProfile()
    navigate(from, { replace: true })
  }

  return (
    <div className="cp">
      <style>{CSS}</style>

      {/* ══ ASIDE (desktop ≥ 960px) ══ */}
      <aside className="cp-side">
        <img src={PHOTO} alt="" onError={e => { e.currentTarget.style.display = 'none' }} />
        <Link to="/" className="cp-logo">Afrignity</Link>
        <h2>Votre profil, à votre image.</h2>

        <div className="cp-card" aria-hidden="true">
          <ul>
            {STEPS.map((s, i) => {
              const state = i < step ? 'done' : i === step ? 'active' : 'upcoming'
              return (
                <li key={s[0]} className={state}>
                  <span className="cp-card-num">{state === 'done' ? '✓' : i + 1}</span>
                  <div>
                    <strong>{s[0]}</strong>
                    <small>{s[1]}</small>
                  </div>
                </li>
              )
            })}
          </ul>
        </div>
      </aside>

      {/* ══ MAIN ══ */}
      <section className="cp-main">
        <form className="cp-box" onSubmit={handleSubmit} noValidate>
          <span className="cp-badge">Étape {step + 1} sur 3</span>
          <h1>{STEPS[step][0]}</h1>
          <p className="cp-sub">{STEPS[step][1]}</p>

          <div className="cp-pane" key={step}>
            {step === 0 && (
              <DatePicker
                value={{ day: data.day, month: data.month, year: data.year }}
                onChange={setDate}
                disabled={loading}
              />
            )}

            {step === 1 && (
              <>
                <div className="cp-input">
                  <input
                    id="cp-country-search"
                    type="search"
                    placeholder=" "
                    aria-label="Rechercher un pays"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    onKeyDown={e => {
                      if (e.key !== 'Enter') return
                      e.preventDefault()
                      if (search.trim() && results[0]) { set('pays', results[0].name); setSearch('') }
                    }}
                  />
                  <label htmlFor="cp-country-search">Rechercher un pays</label>
                </div>

                <div className="cp-list">
                  {results.map(c => (
                    <button
                      type="button"
                      key={c.name}
                      aria-pressed={c.name === data.pays}
                      onClick={() => set('pays', c.name)}
                    >
                      <span>{c.flag}</span>{c.name}
                    </button>
                  ))}
                  {!results.length && (
                    <p className="cp-empty">Aucun pays trouvé. Essayez une autre orthographe.</p>
                  )}
                </div>

                <p className="cp-chosen" aria-live="polite">
                  {selected ? `${selected.flag} ${selected.name}` : ''}
                </p>

                <div className="cp-input">
                  <input
                    id="cp-city"
                    placeholder=" "
                    value={data.ville}
                    onChange={e => set('ville', e.target.value)}
                    autoComplete="address-level2"
                  />
                  <label htmlFor="cp-city">Votre ville (facultatif)</label>
                </div>
              </>
            )}

            {step === 2 && (
              <div className="cp-genres" role="group" aria-label="Genre">
                {GENRES.map(([value, label]) => (
                  <button
                    type="button"
                    key={label}
                    aria-pressed={data.genre === value}
                    onClick={() => set('genre', value)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {error && <p className="cp-err" role="alert">{error}</p>}

          <div className="cp-actions">
            {step > 0 && (
              <button
                type="button"
                className="cp-back"
                disabled={loading}
                onClick={() => { setError(''); setStep(step - 1) }}
              >
                Retour
              </button>
            )}
            <button type="submit" className="cp-next" disabled={loading} aria-busy={loading}>
              {loading
                ? <><span className="cp-spin" aria-hidden="true" /> Enregistrement…</>
                : step < 2 ? 'Continuer' : 'Ouvrir mon espace'}
            </button>
          </div>

          <small className="cp-legal">
            Données chiffrées, traitées selon la réglementation et jamais revendues.
          </small>
        </form>
      </section>
    </div>
  )
}

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400..800&display=swap');

.cp{
  --ink:#17122B;
  --violet:#6C3FC8;
  --orange:#FF6A1A;
  --ok:#067647;
  --err:#B42318;
  --e:cubic-bezier(.2,.8,.2,1);
  position:fixed;inset:0;overflow-y:auto;
  min-height:100svh;
  display:grid;
  align-content:start;
  background:#FBFAFF;
  color:var(--ink);
  font-family:'Bricolage Grotesque',system-ui,sans-serif;
  color-scheme:light;
}
.cp *{box-sizing:border-box;margin:0;padding:0;font-family:inherit}
.cp a{color:inherit}
.cp a:focus-visible,.cp button:focus-visible{outline:3px solid var(--orange);outline-offset:3px}

/* ── Aside ── */
.cp-side{
  position:relative;isolation:isolate;overflow:hidden;
  background:var(--violet);color:#fff;
  padding:16px 24px;
  display:flex;flex-direction:column;gap:28px;
}
.cp-side>img{
  position:absolute;inset:0;width:100%;height:100%;
  object-fit:cover;opacity:.22;mix-blend-mode:luminosity;z-index:-1;
}
.cp-logo{font-size:22px;font-weight:800;text-decoration:none}
.cp h1,.cp h2{font-weight:800;letter-spacing:-.05em;line-height:.98;text-wrap:balance}
.cp-side h2{font-size:clamp(36px,4.6vw,68px);display:none}

/* ── Carte latérale (steps) ── */
.cp-card{
  background:#fff;color:var(--ink);
  border-radius:28px;padding:24px;
  max-width:440px;width:100%;
  box-shadow:0 40px 60px -30px #17122bb0;
  transform:rotate(-3deg);
  display:none;
}
.cp-card ul{list-style:none;display:flex;flex-direction:column;gap:18px}
.cp-card li{
  display:flex;gap:14px;align-items:flex-start;
  opacity:.5;transition:.4s var(--e);
}
.cp-card li.active,.cp-card li.done{opacity:1}
.cp-card-num{
  flex-shrink:0;display:grid;place-items:center;
  width:34px;height:34px;border-radius:50%;
  background:#efecf8;color:#8a85a0;
  font-weight:800;font-size:14px;
  transition:.3s var(--e);
}
.cp-card li.active .cp-card-num{background:var(--orange);color:#fff}
.cp-card li.done .cp-card-num{background:var(--ok);color:#fff;font-size:15px}
.cp-card strong{display:block;font-size:15px;line-height:1.3}
.cp-card small{font-size:13px;color:#645f78;line-height:1.4;display:block;margin-top:2px}

/* ── Main ── */
.cp-main{display:grid;place-items:center;padding:28px 20px 40px}
.cp-box{width:100%;max-width:440px;animation:cp-up .7s var(--e) backwards}
.cp h1{font-size:clamp(34px,4vw,52px);margin-bottom:12px}
.cp-sub{margin:14px 0 28px;font-size:17px;line-height:1.5;color:#555068}

/* Badge étape */
.cp-badge{
  display:inline-block;
  padding:6px 12px;margin-bottom:18px;
  border-radius:99px;
  background:#f1eff9;color:var(--violet);
  font-size:11.5px;font-weight:700;
  letter-spacing:.08em;text-transform:uppercase;
}

/* ── Input floating label ── */
.cp-input{
  position:relative;display:flex;align-items:center;
  background:#f1eff9;border-radius:20px;
  box-shadow:inset 0 0 0 1.5px transparent;
  transition:background .25s,box-shadow .35s var(--e),transform .35s var(--e);
  margin-bottom:14px;
}
.cp-input:hover{background:#ece9f7}
.cp-input:focus-within{
  background:#fff;transform:translateY(-2px);
  box-shadow:inset 0 0 0 1.5px var(--violet),0 14px 30px -16px #6c3fc890;
}
.cp-input input{
  flex:1;min-width:0;height:64px;
  padding:22px 18px 6px;
  border:0;outline:0;background:transparent;
  font:inherit;font-size:17px;color:inherit;
  border-radius:20px;
}
.cp-input label{
  position:absolute;left:18px;top:21px;
  font-size:16px;color:#6b6682;
  pointer-events:none;
  transition:.25s var(--e);
}
.cp-input input:focus+label,
.cp-input input:not(:placeholder-shown)+label{
  top:9px;font-size:12px;font-weight:700;color:var(--violet);
}

/* ── Country list ── */
.cp-list{
  height:min(240px,32vh);overflow-y:auto;
  margin:10px 0;
  padding:4px;
  border-radius:18px;
  background:#f1eff9;
}
.cp-list button{
  display:flex;align-items:center;gap:12px;
  width:100%;padding:12px 14px;
  border-radius:14px;
  text-align:left;
  font-size:15px;font-weight:500;
  color:var(--ink);background:none;border:0;
  cursor:pointer;
  transition:background .2s,color .2s;
}
.cp-list button:hover{background:#fff}
.cp-list button[aria-pressed="true"]{background:var(--ink);color:#fff}
.cp-empty{padding:16px;text-align:center;font-size:13.5px;color:#645f78}

.cp-chosen{min-height:22px;font-weight:700;margin:4px 6px 12px}

/* ── Genres ── */
.cp-genres{display:grid;gap:10px}
.cp-genres button{
  padding:18px 20px;text-align:left;
  border-radius:18px;
  background:#f1eff9;
  font-size:16px;font-weight:700;
  color:var(--ink);border:0;cursor:pointer;
  transition:transform .25s var(--e),background .2s,color .2s;
}
.cp-genres button:active{transform:scale(.97)}
.cp-genres button[aria-pressed="true"]{background:var(--ink);color:#fff}

/* ── Erreur ── */
.cp-err{
  margin-top:16px;padding:13px 16px;
  border-radius:14px;
  background:#fef3f2;color:var(--err);
  font-size:14px;
}

/* ── Actions ── */
.cp-actions{display:flex;gap:10px;margin:28px 0 16px}
.cp-back{
  padding:0 22px;height:58px;
  border:0;border-radius:99px;
  background:none;color:var(--violet);
  font:inherit;font-size:16px;font-weight:700;
  cursor:pointer;
  transition:background .2s;
}
.cp-back:hover{background:#f1eff9}
.cp-next{
  flex:1;height:58px;
  display:flex;align-items:center;justify-content:center;gap:10px;
  border:0;border-radius:99px;
  background:var(--violet);color:#fff;
  font:inherit;font-size:17px;font-weight:700;
  cursor:pointer;
  transition:transform .3s var(--e),box-shadow .3s;
}
.cp-next:hover:not(:disabled){
  transform:translateY(-3px);
  box-shadow:0 18px 32px -14px var(--violet);
}
.cp-next:disabled{opacity:.7;cursor:wait}
.cp-spin{
  width:18px;height:18px;
  border:2px solid #ffffff60;border-top-color:#fff;
  border-radius:50%;
  animation:cp-spin .8s linear infinite;
}

.cp-legal{
  display:block;text-align:center;
  font-size:12px;line-height:1.5;
  color:#645f78;
}

/* ──────────────────────────────────────────────────────────────────────────
   DatePicker custom
   ────────────────────────────────────────────────────────────────────────── */
.cp-dp{position:relative}

.cp-dp-trigger{
  width:100%;height:64px;
  display:flex;align-items:center;justify-content:space-between;gap:12px;
  padding:0 12px 0 18px;
  background:#f1eff9;
  border:0;border-radius:20px;
  font:inherit;font-size:17px;
  color:#8a85a0;
  cursor:pointer;
  transition:background .25s,box-shadow .35s var(--e),transform .35s var(--e);
}
.cp-dp-trigger:hover:not(:disabled){background:#ece9f7}
.cp-dp-trigger.is-open,
.cp-dp-trigger:focus-visible{
  background:#fff;
  box-shadow:inset 0 0 0 1.5px var(--violet),0 14px 30px -16px #6c3fc890;
  outline:none;
}
.cp-dp-trigger.has-value{color:var(--ink);font-weight:600}
.cp-dp-trigger:disabled{opacity:.6;cursor:not-allowed}
.cp-dp-trigger-text{
  flex:1;min-width:0;
  overflow:hidden;text-overflow:ellipsis;white-space:nowrap;
  text-align:left;
}
.cp-dp-trigger-icon{
  flex-shrink:0;display:grid;place-items:center;
  width:36px;height:36px;
  border-radius:12px;
  background:#fff;
  color:var(--violet);
  transition:transform .3s var(--e),background .25s;
}
.cp-dp-trigger.is-open .cp-dp-trigger-icon{
  background:var(--violet);color:#fff;
  transform:rotate(-8deg);
}

.cp-dp-pop{
  position:absolute;
  top:calc(100% + 8px);
  left:0;right:0;
  z-index:50;
  background:#fff;
  border-radius:20px;
  padding:14px;
  box-shadow:
    0 0 0 1.5px rgba(20,14,43,.06),
    0 24px 48px -20px rgba(20,14,43,.35),
    0 6px 12px -4px rgba(20,14,43,.08);
  animation:cp-dp-in .22s cubic-bezier(.16,1,.3,1) both;
}
@keyframes cp-dp-in{
  from{opacity:0;transform:translateY(-8px) scale(.97)}
  to{opacity:1;transform:translateY(0) scale(1)}
}

.cp-dp-head{
  display:flex;align-items:center;gap:4px;
  margin-bottom:10px;
}
.cp-dp-nav{
  flex-shrink:0;
  width:34px;height:34px;
  display:grid;place-items:center;
  background:none;border:0;
  border-radius:10px;
  color:var(--ink);
  cursor:pointer;
  transition:background .15s;
}
.cp-dp-nav:hover:not(:disabled){background:#f1eff9}
.cp-dp-nav:active:not(:disabled){transform:scale(.94)}
.cp-dp-nav:disabled{opacity:.25;cursor:not-allowed}
.cp-dp-selects{
  flex:1;display:flex;gap:4px;min-width:0;
}
.cp-dp-select{
  flex:1;min-width:0;
  height:34px;
  padding:0 8px;
  border:0;border-radius:10px;
  background:transparent;
  font:inherit;font-size:14px;font-weight:700;
  color:var(--ink);
  cursor:pointer;
  transition:background .15s;
}
.cp-dp-select:hover{background:#f1eff9}
.cp-dp-select:focus-visible{outline:2px solid var(--violet);outline-offset:1px}
.cp-dp-select--year{
  flex:0 0 auto;width:76px;
  text-align:center;
  font-variant-numeric:tabular-nums;
}

.cp-dp-weekdays{
  display:grid;
  grid-template-columns:repeat(7,1fr);
  gap:2px;
  margin-bottom:4px;
}
.cp-dp-weekdays span{
  text-align:center;
  padding:6px 0;
  font-size:10.5px;font-weight:700;
  letter-spacing:.08em;
  color:#8a85a0;
  text-transform:uppercase;
}

.cp-dp-grid{
  display:grid;
  grid-template-columns:repeat(7,1fr);
  gap:2px;
}
.cp-dp-blank{visibility:hidden}
.cp-dp-day{
  aspect-ratio:1;
  display:grid;place-items:center;
  background:none;border:0;
  border-radius:10px;
  font:inherit;font-size:14px;font-weight:600;
  font-variant-numeric:tabular-nums;
  color:var(--ink);
  cursor:pointer;
  transition:background .12s,color .12s,transform .12s,box-shadow .12s;
}
.cp-dp-day:hover:not(:disabled){background:#f1eff9}
.cp-dp-day:active:not(:disabled){transform:scale(.92)}
.cp-dp-day:disabled{color:#cdc8de;cursor:not-allowed}
.cp-dp-day.is-today{
  box-shadow:inset 0 0 0 1.5px var(--violet);
  color:var(--violet);
}
.cp-dp-day.is-selected{
  background:var(--ink);
  color:#fff;
  box-shadow:none;
}

.cp-dp-foot{
  display:flex;justify-content:space-between;align-items:center;
  margin-top:10px;padding-top:10px;
  border-top:1px solid #efecf8;
}
.cp-dp-clear{
  padding:6px 10px;
  background:none;border:0;
  border-radius:8px;
  font:inherit;font-size:13px;font-weight:600;
  color:var(--err);
  cursor:pointer;
  transition:background .15s;
}
.cp-dp-clear:hover:not(:disabled){background:#fef3f2}
.cp-dp-clear:disabled{opacity:.35;cursor:not-allowed}
.cp-dp-close{
  padding:6px 12px;
  background:#f1eff9;border:0;
  border-radius:8px;
  font:inherit;font-size:13px;font-weight:600;
  color:var(--ink);
  cursor:pointer;
  transition:background .15s;
}
.cp-dp-close:hover{background:#e4e0f0}

/* ── Animations ── */
.cp-pane{animation:cp-slide .45s var(--e)}
@keyframes cp-up{from{opacity:0;transform:translateY(24px)}}
@keyframes cp-slide{from{opacity:0;transform:translateX(24px)}}
@keyframes cp-spin{to{transform:rotate(360deg)}}

/* ── Desktop ── */
@media(min-width:960px){
  .cp{grid-template-columns:1fr 1fr;align-content:stretch}
  .cp-side{position:sticky;top:0;height:100svh;justify-content:space-between;padding:48px}
  .cp-card{display:block}
  .cp-side h2{display:block}
}
@media(min-width:960px) and (max-height:700px){
  .cp-side h2{font-size:36px}
  .cp-card{padding:18px}
}

/* ── Reduced motion ── */
@media(prefers-reduced-motion:reduce){
  .cp *{animation:none!important;transition:none!important}
}
`