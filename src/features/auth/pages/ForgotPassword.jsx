// ========== FORGOT PASSWORD — Refonte alignée sur Register ==========
// Palette : Violet #6C3FC8 · Orange #FF6A1A · Encre #17122B
// Typo    : Bricolage Grotesque

import { useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../../../shared/lib/supabase'
import { translateAuthError } from '../../../shared/utils/authErrors'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/* Photo provisoire : à remplacer par la vôtre */
const PHOTO = 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1400&q=75'

const STEPS = [
  { title: 'Saisissez votre email', desc: 'Celui associé à votre compte.' },
  { title: 'Ouvrez votre messagerie', desc: 'Pensez à vérifier les spams.' },
  { title: 'Choisissez un nouveau mot de passe', desc: 'En suivant le lien reçu.' },
]

const svgProps = {
  viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.75,
  strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
}

const IconMail = () => (
  <svg width="24" height="24" {...svgProps}>
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="M3 8l9 6 9-6" />
  </svg>
)

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [formError, setFormError] = useState('')
  const [sent, setSent] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFormError('')

    if (!email) {
      setFormError('Veuillez saisir votre adresse email.')
      return
    }
    if (!EMAIL_REGEX.test(email)) {
      setFormError('Adresse email invalide.')
      return
    }

    setLoading(true)
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      })

      if (error) {
        setFormError(translateAuthError(error.message) || 'Une erreur est survenue. Réessayez.')
        return
      }

      setSent(true)
    } catch {
      setFormError('Une erreur inattendue est survenue.')
    } finally {
      setLoading(false)
    }
  }

  const emailValid = EMAIL_REGEX.test(email)
  const currentStep = sent ? 2 : 1   // 1-based : 1 avant envoi, 2 après envoi

  return (
    <main className="fp">
      <style>{CSS}</style>

      {/* ══ ASIDE (desktop ≥ 960px) ══ */}
      <aside className="fp-side">
        <img src={PHOTO} alt="" onError={e => { e.currentTarget.style.display = 'none' }} />
        <Link to="/" className="fp-logo">Afrignity</Link>
        <h2>Retrouvez votre accès, sans stress.</h2>

        {/* Carte checklist — reflète la progression */}
        <div className="fp-card" aria-hidden="true">
          <ul>
            {STEPS.map((s, i) => {
              const idx = i + 1
              const state = idx < currentStep ? 'done' : idx === currentStep ? 'active' : 'upcoming'
              return (
                <li key={s.title} className={state}>
                  <span className="fp-card-num">
                    {state === 'done' ? '✓' : idx}
                  </span>
                  <div>
                    <strong>{s.title}</strong>
                    <small>{s.desc}</small>
                  </div>
                </li>
              )
            })}
          </ul>
        </div>
      </aside>

      {/* ══ MAIN ══ */}
      <section className="fp-main">
        <div className="fp-box">
          {sent ? (
            <>
              <span className="fp-avatar" aria-hidden="true">
                <IconMail />
              </span>
              <span className="fp-badge">Étape 2 sur 3</span>
              <h1>Consultez votre messagerie.</h1>
              <p className="fp-sub">
                Si un compte existe pour <strong className="fp-email">{email}</strong>,
                un lien de réinitialisation vient d’y être envoyé. Il expire dans 60 minutes.
              </p>
              <Link to="/login" className="fp-submit">Retour à la connexion</Link>
              <p className="fp-switch">
                Rien reçu ? Vérifiez les spams, ou{' '}
                <button type="button" className="fp-link-btn" onClick={() => setSent(false)}>
                  réessayez
                </button>
                .
              </p>
            </>
          ) : (
            <>
              <span className="fp-badge">Étape 1 sur 3</span>
              <h1>Mot de passe oublié&nbsp;?</h1>
              <p className="fp-sub">
                Indiquez votre email, nous vous enverrons un lien pour le réinitialiser.
              </p>

              <form onSubmit={handleSubmit} noValidate>
                <div className="fp-field">
                  <div className={`fp-input${emailValid ? ' is-valid' : ''}`}>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      placeholder=" "
                      value={email}
                      onChange={e => { setEmail(e.target.value); setFormError('') }}
                      disabled={loading}
                      autoFocus
                      autoComplete="email"
                      autoCapitalize="none"
                      spellCheck="false"
                      aria-invalid={Boolean(formError)}
                      aria-describedby={formError ? 'fp-error' : undefined}
                      required
                    />
                    <label htmlFor="email">Adresse email</label>
                    <span className="fp-tick" aria-hidden="true">✓</span>
                  </div>
                </div>

                {formError && (
                  <p id="fp-error" className="fp-err" role="alert">{formError}</p>
                )}

                <button type="submit" className="fp-submit" disabled={loading} aria-busy={loading}>
                  {loading
                    ? <><span className="fp-spin" aria-hidden="true" /> Envoi en cours…</>
                    : 'Envoyer le lien'}
                </button>
              </form>

              <p className="fp-switch">
                Vous vous en souvenez ?{' '}
                <Link to="/login" className="fp-link">Se connecter</Link>
              </p>
            </>
          )}
        </div>
      </section>
    </main>
  )
}

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400..800&display=swap');

.fp{
  --ink:#17122B;
  --violet:#6C3FC8;
  --orange:#FF6A1A;
  --ok:#067647;
  --e:cubic-bezier(.2,.8,.2,1);
  min-height:100svh;
  display:grid;
  align-content:start;
  background:#FBFAFF;
  color:var(--ink);
  font-family:'Bricolage Grotesque',system-ui,sans-serif;
  color-scheme:light;
}
.fp *{box-sizing:border-box;margin:0;padding:0}
.fp a{color:inherit}
.fp a:focus-visible,.fp button:focus-visible{outline:3px solid var(--orange);outline-offset:3px}

/* ── Aside ── */
.fp-side{
  position:relative;
  isolation:isolate;
  overflow:hidden;
  background:var(--violet);
  color:#fff;
  padding:16px 24px;
  display:flex;
  flex-direction:column;
  gap:28px;
}
.fp-side>img{
  position:absolute;inset:0;width:100%;height:100%;
  object-fit:cover;opacity:.22;mix-blend-mode:luminosity;z-index:-1;
}
.fp-logo{font-size:22px;font-weight:800;text-decoration:none}
.fp h1,.fp h2{font-weight:800;letter-spacing:-.05em;line-height:.98;text-wrap:balance}
.fp-side h2{font-size:clamp(36px,4.6vw,68px);display:none}

/* ── Carte checklist ── */
.fp-card{
  background:#fff;color:var(--ink);
  border-radius:28px;padding:24px;
  max-width:440px;width:100%;
  box-shadow:0 40px 60px -30px #17122bb0;
  transform:rotate(-3deg);
  display:none;
}
.fp-card ul{list-style:none;display:flex;flex-direction:column;gap:18px}
.fp-card li{
  display:flex;gap:14px;align-items:flex-start;
  opacity:.5;transition:.4s var(--e);
}
.fp-card li.active,.fp-card li.done{opacity:1}
.fp-card-num{
  flex-shrink:0;display:grid;place-items:center;
  width:34px;height:34px;border-radius:50%;
  background:#efecf8;color:#8a85a0;
  font-weight:800;font-size:14px;
  transition:.3s var(--e);
}
.fp-card li.active .fp-card-num{background:var(--orange);color:#fff}
.fp-card li.done .fp-card-num{background:var(--ok);color:#fff;font-size:15px}
.fp-card strong{display:block;font-size:15px;line-height:1.3}
.fp-card small{font-size:13px;color:#645f78;line-height:1.4;display:block;margin-top:2px}

/* ── Main ── */
.fp-main{display:grid;place-items:center;padding:28px 20px 40px}
.fp-box{width:100%;max-width:440px;animation:fp-up .7s var(--e) backwards}
.fp h1{font-size:clamp(34px,4vw,52px)}
.fp-sub{margin:14px 0 28px;font-size:17px;line-height:1.5}
.fp-email{color:var(--violet);font-weight:700;overflow-wrap:anywhere}

/* Badge étape */
.fp-badge{
  display:inline-block;
  padding:6px 12px;margin-bottom:18px;
  border-radius:99px;
  background:#f1eff9;color:var(--violet);
  font-size:11.5px;font-weight:700;
  letter-spacing:.08em;text-transform:uppercase;
}

/* Avatar succès (mail) */
.fp-avatar{
  display:grid;place-items:center;
  width:64px;height:64px;border-radius:20px;
  background:var(--violet);color:#fff;
  margin-bottom:20px;
  box-shadow:0 18px 30px -16px var(--violet);
}

/* ── Input floating label ── */
.fp-field{margin-bottom:14px}
.fp-input{
  position:relative;display:flex;align-items:center;
  background:#f1eff9;border-radius:20px;
  box-shadow:inset 0 0 0 1.5px transparent;
  transition:background .25s,box-shadow .35s var(--e),transform .35s var(--e);
}
.fp-input:hover{background:#ece9f7}
.fp-input:focus-within{
  background:#fff;transform:translateY(-2px);
  box-shadow:inset 0 0 0 1.5px var(--violet),0 14px 30px -16px #6c3fc890;
}
.fp-input input{
  flex:1;min-width:0;height:64px;
  padding:22px 18px 6px;
  border:0;outline:0;background:transparent;
  font:inherit;font-size:17px;color:inherit;
  border-radius:20px;
}
.fp-input label{
  position:absolute;left:18px;top:21px;
  font-size:16px;color:#6b6682;
  pointer-events:none;
  transition:.25s var(--e);
}
.fp-input input:focus+label,
.fp-input input:not(:placeholder-shown)+label{
  top:9px;font-size:12px;font-weight:700;color:var(--violet);
}
.fp-tick{
  display:grid;place-items:center;
  width:22px;height:22px;margin-right:16px;
  border-radius:50%;background:var(--ok);color:#fff;
  font-size:12px;
  opacity:0;transform:scale(.4);
  transition:.35s cubic-bezier(.3,1.6,.5,1);
}
.is-valid .fp-tick{opacity:1;transform:none}

/* ── Erreur ── */
.fp-err{
  margin-bottom:16px;padding:13px 16px;
  border-radius:12px;
  background:#fef3f2;color:#b42318;
  font-size:14px;
}

/* ── Submit (lien ou bouton) ── */
.fp-submit{
  width:100%;height:58px;
  display:flex;align-items:center;justify-content:center;gap:10px;
  border:0;border-radius:99px;
  background:var(--violet);color:#fff;
  font:inherit;font-size:17px;font-weight:700;
  text-decoration:none;cursor:pointer;
  transition:transform .3s var(--e),box-shadow .3s;
}
.fp-submit:hover:not(:disabled){
  transform:translateY(-3px);
  box-shadow:0 18px 32px -14px var(--violet);
}
.fp-submit:disabled{opacity:.7;cursor:wait}
.fp-spin{
  width:18px;height:18px;
  border:2px solid #ffffff60;border-top-color:#fff;
  border-radius:50%;
  animation:fp-spin .8s linear infinite;
}

/* ── Switch ── */
.fp-switch{margin-top:28px;text-align:center}
.fp-link{font-weight:700}
.fp-link-btn{
  padding:0;border:0;background:none;
  font:inherit;font-weight:700;color:var(--violet);
  cursor:pointer;
}
.fp-link-btn:hover{text-decoration:underline}

/* ── Animations ── */
@keyframes fp-up{from{opacity:0;transform:translateY(24px)}}
@keyframes fp-spin{to{transform:rotate(360deg)}}

/* ── Desktop ── */
@media(min-width:960px){
  .fp{grid-template-columns:1fr 1fr;align-content:stretch}
  .fp-side{position:sticky;top:0;height:100svh;justify-content:space-between;padding:48px}
  .fp-card{display:block}
  .fp-side h2{display:block}
}
@media(min-width:960px) and (max-height:700px){
  .fp-side h2{font-size:36px}
  .fp-card{padding:18px}
}

/* ── Reduced motion ── */
@media(prefers-reduced-motion:reduce){
  .fp *{transition:none!important}
  .fp-box{animation:none}
}
`