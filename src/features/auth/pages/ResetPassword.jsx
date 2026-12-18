// ========== RESET PASSWORD — Refonte alignée sur Register ==========
// Palette : Violet #6C3FC8 · Orange #FF6A1A · Encre #17122B
// Typo    : Bricolage Grotesque

import { useState, useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../../../shared/lib/supabase'
import { translateAuthError } from '../../../shared/utils/authErrors'

const MIN_PASSWORD = 8
const REDIRECT_MS = 3000

/* Photo provisoire : à remplacer par la vôtre */
const PHOTO = 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1400&q=75'

const TIPS = [
  { title: `Au moins ${MIN_PASSWORD} caractères`, desc: 'Plus il est long, plus il est solide.' },
  { title: 'Un mélange varié', desc: 'Majuscules, chiffres et symboles.' },
  { title: 'Un mot de passe unique', desc: 'Ne réutilisez pas celui d’un autre service.' },
  { title: 'Un gestionnaire de mots de passe', desc: 'Il retient tout à votre place.' },
]

function getStrength(pwd) {
  if (!pwd) return { score: 0, label: '', color: undefined }
  let score = 0
  if (pwd.length >= 8)  score++
  if (pwd.length >= 12) score++
  if (/[A-Z]/.test(pwd)) score++
  if (/[0-9]/.test(pwd)) score++
  if (/[^A-Za-z0-9]/.test(pwd)) score++

  if (score <= 1) return { score, label: 'Trop faible', color: '#B42318' }
  if (score === 2) return { score, label: 'Faible',     color: '#C2500A' }
  if (score === 3) return { score, label: 'Moyen',      color: '#A15C07' }
  if (score === 4) return { score, label: 'Fort',       color: '#067647' }
  return              { score, label: 'Excellent',  color: '#067647' }
}

const svgProps = {
  viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.75,
  strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
}

const IconEye = ({ off }) => (
  <svg width="18" height="18" {...svgProps}>
    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
    <circle cx="12" cy="12" r="3" />
    {off && <line x1="4" y1="4" x2="20" y2="20" />}
  </svg>
)

const IconCheck = ({ size = 16 }) => (
  <svg width={size} height={size} {...svgProps} strokeWidth={2.25}>
    <path d="M5 13l4 4L19 7" />
  </svg>
)

const IconAlert = ({ size = 16 }) => (
  <svg width={size} height={size} {...svgProps} strokeWidth={2}>
    <circle cx="12" cy="12" r="10" />
    <line x1="12" y1="8" x2="12" y2="12" />
    <line x1="12" y1="16" x2="12.01" y2="16" />
  </svg>
)

function PasswordField({ id, label, visible, onToggle, valid, children, ...props }) {
  return (
    <div className="rp-field">
      <div className={`rp-input${valid ? ' is-valid' : ''}`}>
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          placeholder=" "
          autoComplete="new-password"
          required
          {...props}
        />
        <label htmlFor={id}>{label}</label>
        <button
          type="button"
          className="rp-eye"
          onClick={onToggle}
          aria-label={visible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
          aria-pressed={visible}
        >
          <IconEye off={visible} />
        </button>
        <span className="rp-tick" aria-hidden="true">✓</span>
      </div>
      {children}
    </div>
  )
}

export default function ResetPassword() {
  const [password, setPassword]         = useState('')
  const [confirm, setConfirm]           = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm]   = useState(false)
  const [loading, setLoading]           = useState(false)
  const [formError, setFormError]       = useState('')
  const [ready, setReady]               = useState(false)
  // Lien déjà refusé par Supabase (expiré, déjà utilisé) : #error=... dans l'URL
  const [linkRefused] = useState(() => {
    const h = new URLSearchParams(window.location.hash.replace(/^#/, ''))
    return Boolean(h.get('error') || h.get('error_code'))
  })
  const [invalid, setInvalid]           = useState(linkRefused)
  const [done, setDone]                 = useState(false)

  const navigate = useNavigate()
  const strength = getStrength(password)
  const matches = confirm !== '' && password === confirm

  const readyRef = useRef(false)

  // Le lien (invitation ou récupération) a déjà créé une session avant l'arrivée ici
  // (/auth/confirm → verifyOtp) ou la crée à l'instant (lien direct avec #access_token).
  // On se fie donc à la session, pas à l'événement PASSWORD_RECOVERY qui peut être déjà passé
  // ou, pour une invitation, ne jamais être émis.
  useEffect(() => {
    let active = true
    const markReady = () => {
      if (!active) return
      readyRef.current = true
      setInvalid(false)
      setReady(true)
    }

    if (linkRefused) return undefined

    supabase.auth.getSession().then(({ data }) => { if (data?.session) markReady() })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (session && ['PASSWORD_RECOVERY', 'SIGNED_IN', 'INITIAL_SESSION', 'TOKEN_REFRESHED'].includes(event)) markReady()
    })

    const timeout = setTimeout(() => { if (active && !readyRef.current) setInvalid(true) }, 6000)
    return () => {
      active = false
      subscription.unsubscribe()
      clearTimeout(timeout)
    }
  }, [linkRefused])

  useEffect(() => {
    if (!done) return undefined
    const t = setTimeout(() => navigate('/dashboard'), REDIRECT_MS)
    return () => clearTimeout(t)
  }, [done, navigate])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFormError('')

    if (password.length < MIN_PASSWORD) {
      setFormError(`Le mot de passe doit contenir au moins ${MIN_PASSWORD} caractères.`)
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
      setFormError(translateAuthError(error.message) || 'Une erreur est survenue. Réessayez.')
      return
    }

    setDone(true)
  }

  // Carte latérale : progression selon l'état
  const step = done ? 3 : ready ? 2 : 1

  return (
    <main className="rp">
      <style>{CSS}</style>

      {/* ══ ASIDE (desktop ≥ 960px) ══ */}
      <aside className="rp-side">
        <img src={PHOTO} alt="" onError={e => { e.currentTarget.style.display = 'none' }} />
        <Link to="/" className="rp-logo">Afrignity</Link>
        <h2>Votre compte, à nouveau sécurisé.</h2>

        <div className="rp-card" aria-hidden="true">
          <ul>
            {TIPS.map((t, i) => (
              <li key={t.title} className={i < step ? 'done' : i === step ? 'active' : 'upcoming'}>
                <span className="rp-card-num">{i < step ? '✓' : i + 1}</span>
                <div>
                  <strong>{t.title}</strong>
                  <small>{t.desc}</small>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </aside>

      {/* ══ MAIN ══ */}
      <section className="rp-main">
        <div className="rp-box">
          {done ? (
            <>
              <span className="rp-avatar rp-avatar--ok" aria-hidden="true">
                <IconCheck size={24} />
              </span>
              <span className="rp-badge">Étape 3 sur 3</span>
              <h1>Mot de passe mis à jour.</h1>
              <p className="rp-sub">
                Vous allez être redirigé vers votre tableau de bord.
              </p>
              <div className="rp-progress" aria-hidden="true"><span /></div>
              <Link to="/dashboard" className="rp-submit">Aller au tableau de bord</Link>
            </>
          ) : ready ? (
            <>
              <span className="rp-badge">Étape 2 sur 3</span>
              <h1>Nouveau mot de passe.</h1>
              <p className="rp-sub">Choisissez-en un que vous seul connaissez.</p>

              <form onSubmit={handleSubmit} noValidate>
                <PasswordField autoFocus
                  id="password" label="Nouveau mot de passe"
                  visible={showPassword} onToggle={() => setShowPassword(v => !v)}
                  value={password}
                  onChange={e => { setPassword(e.target.value); setFormError('') }}
                  disabled={loading} aria-describedby="password-hint"
                  valid={password.length >= MIN_PASSWORD && strength.score >= 2}
                >
                  <div id="password-hint" className="rp-strength" aria-live="polite">
                    <div className="rp-bars" aria-hidden="true">
                      {[1, 2, 3, 4, 5].map(i => (
                        <span key={i} style={{ background: i <= strength.score ? strength.color : undefined }} />
                      ))}
                    </div>
                    <span style={{ color: strength.color }}>
                      {strength.label || `${MIN_PASSWORD} caractères minimum`}
                    </span>
                  </div>
                </PasswordField>

                <PasswordField
                  id="confirm" label="Confirmer le mot de passe"
                  visible={showConfirm} onToggle={() => setShowConfirm(v => !v)}
                  value={confirm}
                  onChange={e => { setConfirm(e.target.value); setFormError('') }}
                  disabled={loading}
                  aria-invalid={confirm !== '' && !matches}
                  valid={matches}
                />

                {formError && (
                  <p className="rp-err" role="alert">{formError}</p>
                )}

                <button
                  type="submit"
                  className="rp-submit"
                  disabled={loading || !password || password !== confirm}
                  aria-busy={loading}
                >
                  {loading
                    ? <><span className="rp-spin" aria-hidden="true" /> Enregistrement…</>
                    : 'Enregistrer le mot de passe'}
                </button>
              </form>
            </>
          ) : invalid ? (
            <>
              <span className="rp-avatar rp-avatar--err" aria-hidden="true">
                <IconAlert size={24} />
              </span>
              <span className="rp-badge">Lien expiré</span>
              <h1>Ce lien a expiré.</h1>
              <p className="rp-sub">
                Le lien de réinitialisation est valable 60 minutes et ne peut être utilisé qu’une seule fois.
                Demandez-en un nouveau.
              </p>
              <Link to="/forgot-password" className="rp-submit">Demander un nouveau lien</Link>
            </>
          ) : (
            <>
              <span className="rp-loader" aria-hidden="true" />
              <h1>Vérification du lien…</h1>
              <p className="rp-sub">Un instant, on sécurise votre accès.</p>
            </>
          )}
        </div>
      </section>
    </main>
  )
}

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400..800&display=swap');

.rp{
  --ink:#17122B;
  --violet:#6C3FC8;
  --orange:#FF6A1A;
  --ok:#067647;
  --err:#B42318;
  --e:cubic-bezier(.2,.8,.2,1);
  min-height:100svh;
  display:grid;
  align-content:start;
  background:#FBFAFF;
  color:var(--ink);
  font-family:'Bricolage Grotesque',system-ui,sans-serif;
  color-scheme:light;
}
.rp *{box-sizing:border-box;margin:0;padding:0}
.rp a{color:inherit}
.rp a:focus-visible,.rp button:focus-visible{outline:3px solid var(--orange);outline-offset:3px}

/* ── Aside ── */
.rp-side{
  position:relative;isolation:isolate;overflow:hidden;
  background:var(--violet);color:#fff;
  padding:16px 24px;
  display:flex;flex-direction:column;gap:28px;
}
.rp-side>img{
  position:absolute;inset:0;width:100%;height:100%;
  object-fit:cover;opacity:.22;mix-blend-mode:luminosity;z-index:-1;
}
.rp-logo{font-size:22px;font-weight:800;text-decoration:none}
.rp h1,.rp h2{font-weight:800;letter-spacing:-.05em;line-height:.98;text-wrap:balance}
.rp-side h2{font-size:clamp(36px,4.6vw,68px);display:none}

/* ── Carte latérale (tips) ── */
.rp-card{
  background:#fff;color:var(--ink);
  border-radius:28px;padding:24px;
  max-width:440px;width:100%;
  box-shadow:0 40px 60px -30px #17122bb0;
  transform:rotate(-3deg);
  display:none;
}
.rp-card ul{list-style:none;display:flex;flex-direction:column;gap:18px}
.rp-card li{
  display:flex;gap:14px;align-items:flex-start;
  opacity:.5;transition:.4s var(--e);
}
.rp-card li.active,.rp-card li.done{opacity:1}
.rp-card-num{
  flex-shrink:0;display:grid;place-items:center;
  width:34px;height:34px;border-radius:50%;
  background:#efecf8;color:#8a85a0;
  font-weight:800;font-size:14px;
  transition:.3s var(--e);
}
.rp-card li.active .rp-card-num{background:var(--orange);color:#fff}
.rp-card li.done .rp-card-num{background:var(--ok);color:#fff;font-size:15px}
.rp-card strong{display:block;font-size:15px;line-height:1.3}
.rp-card small{font-size:13px;color:#645f78;line-height:1.4;display:block;margin-top:2px}

/* ── Main ── */
.rp-main{display:grid;place-items:center;padding:28px 20px 40px}
.rp-box{width:100%;max-width:440px;animation:rp-up .7s var(--e) backwards}
.rp h1{font-size:clamp(34px,4vw,52px)}
.rp-sub{margin:14px 0 28px;font-size:17px;line-height:1.5}

/* Badge */
.rp-badge{
  display:inline-block;
  padding:6px 12px;margin-bottom:18px;
  border-radius:99px;
  background:#f1eff9;color:var(--violet);
  font-size:11.5px;font-weight:700;
  letter-spacing:.08em;text-transform:uppercase;
}

/* Avatar succès / erreur */
.rp-avatar{
  display:grid;place-items:center;
  width:64px;height:64px;border-radius:20px;
  margin-bottom:20px;
  color:#fff;
}
.rp-avatar--ok{background:var(--ok);box-shadow:0 18px 30px -16px var(--ok)}
.rp-avatar--err{background:var(--err);box-shadow:0 18px 30px -16px var(--err)}

/* Loader (vérification du lien) */
.rp-loader{
  display:block;width:32px;height:32px;
  margin-bottom:22px;
  border:3px solid #e4e0f0;border-top-color:var(--violet);
  border-radius:50%;
  animation:rp-spin .8s linear infinite;
}

/* ── Champs ── */
.rp-field{margin-bottom:14px}
.rp-input{
  position:relative;display:flex;align-items:center;
  background:#f1eff9;border-radius:20px;
  box-shadow:inset 0 0 0 1.5px transparent;
  transition:background .25s,box-shadow .35s var(--e),transform .35s var(--e);
}
.rp-input:hover{background:#ece9f7}
.rp-input:focus-within{
  background:#fff;transform:translateY(-2px);
  box-shadow:inset 0 0 0 1.5px var(--violet),0 14px 30px -16px #6c3fc890;
}
.rp-input input{
  flex:1;min-width:0;height:64px;
  padding:22px 18px 6px;
  border:0;outline:0;background:transparent;
  font:inherit;font-size:17px;color:inherit;
  border-radius:20px;
}
.rp-input label{
  position:absolute;left:18px;top:21px;
  font-size:16px;color:#6b6682;
  pointer-events:none;
  transition:.25s var(--e);
}
.rp-input input:focus+label,
.rp-input input:not(:placeholder-shown)+label{
  top:9px;font-size:12px;font-weight:700;color:var(--violet);
}
.rp-eye{
  display:grid;place-items:center;
  width:44px;height:44px;
  padding:0;border:0;background:none;
  color:var(--violet);cursor:pointer;
}
.rp-tick{
  display:grid;place-items:center;
  width:22px;height:22px;margin-right:14px;
  border-radius:50%;background:var(--ok);color:#fff;
  font-size:12px;
  opacity:0;transform:scale(.4);
  transition:.35s cubic-bezier(.3,1.6,.5,1);
}
.is-valid .rp-tick{opacity:1;transform:none}

/* ── Strength ── */
.rp-strength{
  display:flex;align-items:center;gap:6px;
  margin-top:8px;font-size:12.5px;
}
.rp-bars{display:flex;gap:4px}
.rp-bars span{
  width:32px;height:5px;border-radius:9px;
  background:#e4e0f0;
  transition:background .3s;
}
.rp-strength>span{margin-left:6px;font-weight:600}

/* ── Erreur ── */
.rp-err{
  margin-bottom:16px;padding:13px 16px;
  border-radius:12px;
  background:#fef3f2;color:var(--err);
  font-size:14px;
}

/* ── Submit (bouton ou lien) ── */
.rp-submit{
  width:100%;height:58px;
  display:flex;align-items:center;justify-content:center;gap:10px;
  border:0;border-radius:99px;
  background:var(--violet);color:#fff;
  font:inherit;font-size:17px;font-weight:700;
  text-decoration:none;cursor:pointer;
  transition:transform .3s var(--e),box-shadow .3s;
}
.rp-submit:hover:not(:disabled){
  transform:translateY(-3px);
  box-shadow:0 18px 32px -14px var(--violet);
}
.rp-submit:disabled{opacity:.7;cursor:wait}
.rp-spin{
  width:18px;height:18px;
  border:2px solid #ffffff60;border-top-color:#fff;
  border-radius:50%;
  animation:rp-spin .8s linear infinite;
}

/* ── Barre de progression (redirection) ── */
.rp-progress{
  height:6px;border-radius:9px;
  background:#efecf8;overflow:hidden;
  margin:0 0 22px;
}
.rp-progress span{
  display:block;height:100%;
  background:var(--orange);
  animation:rp-bar ${REDIRECT_MS}ms linear forwards;
}

/* ── Animations ── */
@keyframes rp-up{from{opacity:0;transform:translateY(24px)}}
@keyframes rp-spin{to{transform:rotate(360deg)}}
@keyframes rp-bar{from{width:0}to{width:100%}}

/* ── Desktop ── */
@media(min-width:960px){
  .rp{grid-template-columns:1fr 1fr;align-content:stretch}
  .rp-side{position:sticky;top:0;height:100svh;justify-content:space-between;padding:48px}
  .rp-card{display:block}
  .rp-side h2{display:block}
}
@media(min-width:960px) and (max-height:700px){
  .rp-side h2{font-size:36px}
  .rp-card{padding:18px}
}

/* ── Reduced motion ── */
@media(prefers-reduced-motion:reduce){
  .rp *{transition:none!important;animation:none!important}
  .rp-progress span{width:100%}
}
`