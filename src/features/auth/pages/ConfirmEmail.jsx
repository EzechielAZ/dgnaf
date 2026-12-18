// ========== CONFIRM EMAIL — Refonte alignée sur Register ==========
// Palette : Violet #6C3FC8 · Orange #FF6A1A · Encre #17122B
// Typo    : Bricolage Grotesque

import { useEffect, useRef, useState } from 'react'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import { supabase } from '../../../shared/lib/supabase'

/* Photo provisoire : à remplacer par la vôtre */
const PHOTO = 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1400&q=75'

const STEPS = [
  { title: 'Vérification du lien', desc: 'Nous validons votre invitation.' },
  { title: 'Activation du compte', desc: 'Votre session est créée automatiquement.' },
  { title: 'Accès à votre espace', desc: 'Vous serez redirigé dans un instant.' },
]

const svgProps = {
  viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.75,
  strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
}

const IconX = ({ size = 24 }) => (
  <svg width={size} height={size} {...svgProps} strokeWidth={2.2}>
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
)

export default function ConfirmEmail() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const [status, setStatus] = useState('verifying') // 'verifying' | 'error'
  const startedRef = useRef(false) // un jeton ne sert qu'une fois : jamais de 2e verifyOtp

  useEffect(() => {
    if (startedRef.current) return
    startedRef.current = true
    const verifyToken = async () => {
      const token_hash = searchParams.get('token_hash')
      const type = searchParams.get('type')
      // Invitation / récupération : toujours définir le mot de passe d'abord.
      // Autres types (confirmation d'inscription…) : chemin interne sûr, sinon tableau de bord.
      let next = '/dashboard'
      if (type === 'invite' || type === 'recovery') {
        next = '/reset-password'
      } else {
        try {
          const u = new URL(searchParams.get('redirect_to') || '/dashboard', window.location.origin)
          if (u.origin === window.location.origin && u.pathname !== '/login') next = u.pathname + u.search
        } catch { /* garde /dashboard */ }
      }

      if (!token_hash || !type) {
        setStatus('error')
        return
      }

      try {
        const { error } = await supabase.auth.verifyOtp({
          type, // 'invite', 'recovery', etc.
          token_hash,
        })

        if (error) {
          console.error('Erreur de vérification OTP:', error)
          setStatus('error')
        } else {
          // Succès : la session est créée, on redirige vers la page finale
          navigate(next, { replace: true })
        }
      } catch (err) {
        console.error('Erreur inattendue:', err)
        setStatus('error')
      }
    }

    verifyToken()
  }, [searchParams, navigate])

  // État de la carte latérale
  const cardState = (i) => {
    const idx = i + 1
    if (status === 'verifying') return idx === 1 ? 'active' : 'upcoming'
    return idx === 1 ? 'error' : 'upcoming'
  }

  return (
    <main className="ce">
      <style>{CSS}</style>

      {/* ══ ASIDE (desktop ≥ 960px) ══ */}
      <aside className="ce-side">
        <img src={PHOTO} alt="" onError={e => { e.currentTarget.style.display = 'none' }} />
        <Link to="/" className="ce-logo">Afrignity</Link>
        <h2>Un clic, et vous êtes à bord.</h2>

        <div className="ce-card" aria-hidden="true">
          <ul>
            {STEPS.map((s, i) => {
              const state = cardState(i)
              return (
                <li key={s.title} className={state}>
                  <span className="ce-card-num">
                    {state === 'error' ? '✕' : i + 1}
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
      <section className="ce-main">
        <div className="ce-box">
          {status === 'error' ? (
            <>
              <span className="ce-avatar ce-avatar--err" aria-hidden="true">
                <IconX size={24} />
              </span>
              <span className="ce-badge ce-badge--err">Lien expiré</span>
              <h1>Lien invalide ou expiré.</h1>
              <p className="ce-sub">
                Ce lien d’invitation a expiré ou a déjà été utilisé.
                Veuillez demander une nouvelle invitation.
              </p>
              <Link to="/login" className="ce-submit">
                Retour à la connexion
              </Link>
            </>
          ) : (
            <>
              <span className="ce-loader" aria-hidden="true" />
              <span className="ce-badge">Étape 1 sur 3</span>
              <h1>Vérification de votre invitation…</h1>
              <p className="ce-sub">Un instant, nous sécurisons votre accès.</p>
            </>
          )}
        </div>
      </section>
    </main>
  )
}

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400..800&display=swap');

.ce{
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
.ce *{box-sizing:border-box;margin:0;padding:0}
.ce a{color:inherit}
.ce a:focus-visible,.ce button:focus-visible{outline:3px solid var(--orange);outline-offset:3px}

/* ── Aside ── */
.ce-side{
  position:relative;isolation:isolate;overflow:hidden;
  background:var(--violet);color:#fff;
  padding:16px 24px;
  display:flex;flex-direction:column;gap:28px;
}
.ce-side>img{
  position:absolute;inset:0;width:100%;height:100%;
  object-fit:cover;opacity:.22;mix-blend-mode:luminosity;z-index:-1;
}
.ce-logo{font-size:22px;font-weight:800;text-decoration:none}
.ce h1,.ce h2{font-weight:800;letter-spacing:-.05em;line-height:.98;text-wrap:balance}
.ce-side h2{font-size:clamp(36px,4.6vw,68px);display:none}

/* ── Carte latérale (steps) ── */
.ce-card{
  background:#fff;color:var(--ink);
  border-radius:28px;padding:24px;
  max-width:440px;width:100%;
  box-shadow:0 40px 60px -30px #17122bb0;
  transform:rotate(-3deg);
  display:none;
}
.ce-card ul{list-style:none;display:flex;flex-direction:column;gap:18px}
.ce-card li{
  display:flex;gap:14px;align-items:flex-start;
  opacity:.5;transition:.4s var(--e);
}
.ce-card li.active,
.ce-card li.error,
.ce-card li.done{opacity:1}
.ce-card-num{
  flex-shrink:0;display:grid;place-items:center;
  width:34px;height:34px;border-radius:50%;
  background:#efecf8;color:#8a85a0;
  font-weight:800;font-size:14px;
  transition:.3s var(--e);
}
.ce-card li.active .ce-card-num{background:var(--orange);color:#fff}
.ce-card li.error  .ce-card-num{background:var(--err);color:#fff;font-size:16px}
.ce-card strong{display:block;font-size:15px;line-height:1.3}
.ce-card small{font-size:13px;color:#645f78;line-height:1.4;display:block;margin-top:2px}

/* ── Main ── */
.ce-main{display:grid;place-items:center;padding:28px 20px 40px}
.ce-box{width:100%;max-width:440px;animation:ce-up .7s var(--e) backwards}
.ce h1{font-size:clamp(34px,4vw,52px)}
.ce-sub{margin:14px 0 28px;font-size:17px;line-height:1.5}

/* Badge */
.ce-badge{
  display:inline-block;
  padding:6px 12px;margin-bottom:18px;
  border-radius:99px;
  background:#f1eff9;color:var(--violet);
  font-size:11.5px;font-weight:700;
  letter-spacing:.08em;text-transform:uppercase;
}
.ce-badge--err{background:#fef3f2;color:var(--err)}

/* Avatar erreur */
.ce-avatar{
  display:grid;place-items:center;
  width:64px;height:64px;border-radius:20px;
  margin-bottom:20px;
  color:#fff;
}
.ce-avatar--err{background:var(--err);box-shadow:0 18px 30px -16px var(--err)}

/* Loader (vérification du lien) */
.ce-loader{
  display:block;width:32px;height:32px;
  margin-bottom:22px;
  border:3px solid #e4e0f0;border-top-color:var(--violet);
  border-radius:50%;
  animation:ce-spin .8s linear infinite;
}

/* ── Submit (lien CTA) ── */
.ce-submit{
  width:100%;height:58px;
  display:flex;align-items:center;justify-content:center;gap:10px;
  border:0;border-radius:99px;
  background:var(--violet);color:#fff;
  font:inherit;font-size:17px;font-weight:700;
  text-decoration:none;cursor:pointer;
  transition:transform .3s var(--e),box-shadow .3s;
}
.ce-submit:hover:not(:disabled){
  transform:translateY(-3px);
  box-shadow:0 18px 32px -14px var(--violet);
}
.ce-submit:disabled{opacity:.7;cursor:wait}

/* ── Animations ── */
@keyframes ce-up{from{opacity:0;transform:translateY(24px)}}
@keyframes ce-spin{to{transform:rotate(360deg)}}

/* ── Desktop ── */
@media(min-width:960px){
  .ce{grid-template-columns:1fr 1fr;align-content:stretch}
  .ce-side{position:sticky;top:0;height:100svh;justify-content:space-between;padding:48px}
  .ce-card{display:block}
  .ce-side h2{display:block}
}
@media(min-width:960px) and (max-height:700px){
  .ce-side h2{font-size:36px}
  .ce-card{padding:18px}
}

/* ── Reduced motion ── */
@media(prefers-reduced-motion:reduce){
  .ce *{transition:none!important;animation:none!important}
}
`