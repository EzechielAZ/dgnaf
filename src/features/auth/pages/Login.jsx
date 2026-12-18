// ========== LOGIN — Portail Afrignity ==========
import { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuthContext } from '../../../shared/contexts/AuthContext'
import { translateAuthError } from '../../../shared/utils/authErrors'
import GoogleButton, { GOOGLE_CSS } from '../components/GoogleButton'
import { enterToNext, focusId } from '../../../shared/hooks/useEnterToNext'

const SERVICES = ['Boutique', 'Académie', 'Finances', 'Entrepreneuriat', 'Réseau']
/* Photo provisoire : à remplacer par la vôtre */
const PHOTO = 'https://images.unsplash.com/photo-1600880292203-757bb62b4baf?auto=format&fit=crop&w=1400&q=75'

/* Hors de Login pour que le champ garde le focus pendant la saisie */
function Field({ label, name, type = 'text', valid, children, ...props }) {
  const [visible, setVisible] = useState(false)
  const secret = type === 'password'
  return (
    <div className="rg-field">
      <div className={`rg-input${valid ? ' is-valid' : ''}`}>
        <input id={name} name={name} type={secret && visible ? 'text' : type} placeholder=" " required {...props} />
        <label htmlFor={name}>{label}</label>
        {secret && (
          <button type="button" onClick={() => setVisible(v => !v)} aria-pressed={visible}
            aria-label={`${visible ? 'Masquer' : 'Afficher'} : ${label}`}>
            {visible ? 'Masquer' : 'Voir'}
          </button>
        )}
        <span className="rg-tick" aria-hidden="true">✓</span>
      </div>
      {children}
    </div>
  )
}

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [formError, setFormError] = useState('')
  const { login, loading, isAuthenticated } = useAuthContext()
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    if (isAuthenticated) navigate('/dashboard')
  }, [isAuthenticated, navigate])

  const registered = new URLSearchParams(location.search).get('registered')
  const hour = new Date().getHours()
  const hello = hour >= 5 && hour < 18 ? 'Bonjour' : 'Bonsoir'

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFormError('')
    if (!email || !password) { focusId(!email ? 'email' : 'password'); return setFormError('Entrez votre email et votre mot de passe.') }
    const result = await login({ email, password })
    if (!result.success) { setFormError(translateAuthError(result.error)); focusId('password') }
  }

  const bind = (value, set) => ({
    value, disabled: loading,
    onChange: e => { set(e.target.value); setFormError('') },
    'aria-invalid': Boolean(formError),
    'aria-describedby': formError ? 'login-error' : undefined,
  })

  return (
    <main className="rg">
      <style>{CSS + GOOGLE_CSS}</style>

      <aside className="rg-side">
        <img src={PHOTO} alt="" onError={e => { e.currentTarget.style.display = 'none' }} />
        <Link to="/" className="rg-logo">Afrignity</Link>
        <h2>Reprenez là où vous avancez.</h2>
        <div className="rg-card" aria-hidden="true">
          <strong>Tout vous attend au même endroit.</strong>
          <ul>{SERVICES.map(s => <li key={s} className="on">{s}</li>)}</ul>
        </div>
      </aside>

      <section className="rg-main">
        <div className="rg-box">
          <h1>{hello}, content de vous revoir.</h1>
          <p className="rg-sub">Votre espace est prêt.</p>

          {registered && <p className="rg-okbox" role="status">✓ Inscription réussie. Vous pouvez vous connecter.</p>}

          <GoogleButton label="Se connecter avec Google" onError={setFormError} />

          <form onSubmit={handleSubmit} onKeyDown={enterToNext} noValidate>
            <Field label="Adresse email" name="email" type="email" {...bind(email, setEmail)} autoFocus autoComplete="email" autoCapitalize="none" spellCheck="false" valid={/^\S+@\S+\.\S+$/.test(email)} />
            <Field label="Mot de passe" name="password" type="password" {...bind(password, setPassword)} autoComplete="current-password" />
            <Link to="/forgot-password" className="rg-forgot">Mot de passe oublié ?</Link>

            {formError && <p id="login-error" className="rg-err" role="alert">{formError}</p>}

            <button type="submit" className="rg-submit" disabled={loading} aria-busy={loading}>
              {loading ? <><span className="rg-spin" aria-hidden="true" />Connexion en cours…</> : 'Se connecter'}
            </button>
          </form>

          <p className="rg-switch">Pas encore membre ? <Link to="/register">Créer un compte</Link></p>
        </div>
      </section>
    </main>
  )
}

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400..800&display=swap');
.rg{--ink:#17122B;--violet:#6C3FC8;--orange:#FF6A1A;--e:cubic-bezier(.2,.8,.2,1);min-height:100svh;display:grid;align-content:start;background:#FBFAFF;color:var(--ink);font-family:'Bricolage Grotesque',system-ui,sans-serif;color-scheme:light}
.rg *{box-sizing:border-box;margin:0;padding:0}
.rg a{color:inherit}
.rg a:focus-visible,.rg button:focus-visible{outline:3px solid var(--orange);outline-offset:3px}
.rg-side{position:relative;isolation:isolate;overflow:hidden;background:var(--violet);color:#fff;padding:16px 24px;display:flex;flex-direction:column;gap:28px}
.rg-side>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:.22;mix-blend-mode:luminosity;z-index:-1}
.rg .rg-logo{font-size:22px;font-weight:800;text-decoration:none}
.rg h1,.rg h2{font-weight:800;letter-spacing:-.05em;line-height:.98;text-wrap:balance}
.rg h2{font-size:clamp(36px,4.6vw,68px)}
.rg-card{background:#fff;color:var(--ink);border-radius:28px;padding:24px;max-width:440px;width:100%;box-shadow:0 40px 60px -30px #17122bb0;transform:rotate(-3deg);display:none}
.rg-card-top{display:flex;gap:14px;align-items:center}
.rg-card strong{display:block;font-size:21px;overflow-wrap:anywhere}
.rg-card small{font-size:13px;color:#645f78}
.rg-avatar{flex-shrink:0;display:grid;place-items:center;width:56px;height:56px;border-radius:50%;background:var(--orange);font-weight:800;font-size:20px}
.rg-card ul{display:flex;flex-wrap:wrap;gap:8px;list-style:none;margin:22px 0}
.rg-card li{padding:7px 14px;border-radius:99px;background:#efecf8;color:#8a85a0;font-size:13px;font-weight:600;transition:.4s var(--e)}
.rg-card li.on{background:var(--ink);color:#fff;transform:translateY(-2px)}
.rg-meter{height:8px;border-radius:9px;background:#efecf8;overflow:hidden;margin-bottom:10px}
.rg-meter i{display:block;height:100%;background:var(--orange);transition:width .6s var(--e)}
.rg-main{display:grid;place-items:center;padding:28px 20px 40px}
.rg-box{width:100%;max-width:440px;animation:rg-up .7s var(--e) backwards}
.rg h1{font-size:clamp(34px,4vw,52px)}
.rg-side h2{display:none}
.rg .rg-sub{margin:14px 0 28px;font-size:17px;line-height:1.5}
.rg .rg-ref{background:#fff0e6;border-left:4px solid var(--orange);padding:14px 16px;margin-bottom:22px;line-height:1.5}
.rg-field{margin-bottom:14px}
.rg-input{position:relative;display:flex;align-items:center;background:#f1eff9;border-radius:20px;box-shadow:inset 0 0 0 1.5px transparent;transition:background .25s,box-shadow .35s var(--e),transform .35s var(--e)}
.rg-input:hover{background:#ece9f7}
.rg-input:focus-within{background:#fff;transform:translateY(-2px);box-shadow:inset 0 0 0 1.5px var(--violet),0 14px 30px -16px #6c3fc890}
.rg-input input{flex:1;min-width:0;height:64px;padding:22px 18px 6px;border:0;outline:0;background:transparent;font:inherit;font-size:17px;color:inherit;border-radius:20px}
.rg-input label{position:absolute;left:18px;top:21px;font-size:16px;color:#6b6682;pointer-events:none;transition:.25s var(--e)}
.rg-input input:focus+label,.rg-input input:not(:placeholder-shown)+label,.rg-input input:autofill+label{top:9px;font-size:12px;font-weight:700;color:var(--violet)}
.rg .rg-input button{padding:0 10px;height:44px;border:0;background:none;font:inherit;font-size:13px;font-weight:700;color:var(--violet);cursor:pointer}
.rg-tick{display:grid;place-items:center;width:22px;height:22px;margin-right:16px;border-radius:50%;background:#067647;color:#fff;font-size:12px;opacity:0;transform:scale(.4);transition:.35s cubic-bezier(.3,1.6,.5,1)}
.is-valid .rg-tick{opacity:1;transform:none}
.rg-steps{display:flex;gap:6px;margin-bottom:20px}
.rg-steps i{height:5px;flex:1;border-radius:9px;background:#e4e0f0;transition:background .5s}
.rg-steps i.on{background:var(--violet)}
.rg-pane{animation:rg-slide .45s var(--e)}
.rg .rg-back{display:block;margin:10px auto 0;padding:10px;border:0;background:none;font:inherit;font-weight:700;color:var(--violet);cursor:pointer}
@keyframes rg-slide{from{opacity:0;transform:translateX(24px)}}
.rg-strength{display:flex;align-items:center;gap:6px;margin-top:8px;font-size:12.5px}
.rg-strength i{width:36px;height:5px;border-radius:9px;background:#e4e0f0}
.rg-strength span{margin-left:6px}
.rg .rg-ok{margin-top:8px;font-size:13px;color:#067647}
.rg .rg-err{margin-bottom:16px;padding:13px 16px;border-radius:12px;background:#fef3f2;color:#b42318;font-size:14px}
.rg .rg-submit{width:100%;height:58px;display:flex;align-items:center;justify-content:center;gap:10px;border:0;border-radius:99px;background:var(--violet);color:#fff;font:inherit;font-size:17px;font-weight:700;cursor:pointer;transition:transform .3s var(--e),box-shadow .3s}
.rg .rg-submit:hover:not(:disabled){transform:translateY(-3px);box-shadow:0 18px 32px -14px var(--violet)}
.rg .rg-submit:disabled{opacity:.7;cursor:wait}
.rg-spin{width:18px;height:18px;border:2px solid #ffffff60;border-top-color:#fff;border-radius:50%;animation:rg-spin .8s linear infinite}
.rg .rg-legal{margin-top:14px;font-size:12px;line-height:1.5;color:#645f78;text-align:center}
.rg .rg-switch{margin-top:28px;text-align:center}
.rg-switch a{font-weight:700}
.rg .rg-forgot{display:block;text-align:right;margin:-4px 4px 18px;font-size:14px;font-weight:700;color:var(--violet)}
.rg .rg-okbox{margin-bottom:18px;padding:13px 16px;border-radius:14px;background:#ecfdf3;color:#067647;font-size:14px}
.rg-side .rg-card ul{margin-bottom:0}
@keyframes rg-up{from{opacity:0;transform:translateY(24px)}}
@keyframes rg-spin{to{transform:rotate(360deg)}}
@media(min-width:960px){
.rg{grid-template-columns:1fr 1fr;align-content:stretch}
.rg-side{position:sticky;top:0;height:100svh;justify-content:space-between;padding:48px}
.rg-card{display:block}
.rg-side h2{display:block}
}
@media(min-width:960px) and (max-height:700px){.rg-side h2{font-size:36px}.rg-card{padding:18px}}
@media(prefers-reduced-motion:reduce){.rg *{transition:none!important}.rg-box,.rg-pane{animation:none}}
`