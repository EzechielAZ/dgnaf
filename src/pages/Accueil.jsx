// ========== ACCUEIL — Portail Afrignity ==========
import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { useAuthContext } from '../shared/contexts/AuthContext'

/* Photos provisoires (Unsplash) : à remplacer par les vôtres */
const img = (id, w = 700) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=75`
const P = {
  team: '1522202176988-66273c2fd55f', woman: '1573496359142-b8d87734a5a2', shop: '1556742049-0cfed4f6a45d',
  learn: '1523240795612-9a054b0db644', money: '1554224155-6726b3ff858f', duo: '1600880292203-757bb62b4baf',
  work: '1556761175-b413da4baf72', man: '1507003211169-0a1dd7228f2d', meet: '1551836022-d5d88e9218df',
}
const Photo = ({ id, alt = '', w }) => <img src={img(id, w)} alt={alt} loading="lazy" onError={e => { e.currentTarget.style.opacity = 0 }} />

const SERVICES = [
  ['Boutique', 'Vendez l’envie, encaissez la commission.', 'Des produits sélectionnés, une boutique prête à partager, des commissions sur les achats.', ['Catalogue exclusif', 'Commissions suivies'], P.shop, '#FF6A1A', '#1B0F08'],
  ['Académie', 'Ce que vous apprenez vous appartient.', 'Des formations concrètes pour vendre, gérer et entreprendre, à votre rythme.', ['Parcours guidés', 'Vidéos à la demande'], P.learn, '#6C3FC8', '#FFFFFF'],
  ['Finances', 'Chaque franc a une mission.', 'Voyez ce qui entre, ce qui sort et ce que vous construisez. Décidez avec des chiffres.', ['Wallet AGC', 'Historique clair'], P.money, '#0F5C4A', '#FFFFFF'],
  ['Entrepreneuriat', 'Votre idée mérite mieux qu’un brouillon.', 'Passez de l’intention au premier client avec une méthode et des pairs qui avancent aussi.', ['Feuille de route', 'Entraide'], P.work, '#F2C14E', '#1C1917'],
  ['Réseau de compétences', 'Seul, on essaie. Reliés, on avance.', 'Proposez votre savoir-faire, trouvez celui qui vous manque, montez des projets à plusieurs.', ['Talents complémentaires', 'Parrainage sur 2 niveaux'], P.duo, '#17122B', '#FFFFFF'],
]

const PROFILES = {
  'Je veux un revenu en plus': [P.woman, 'Commencez par ce que vous avez déjà : du temps et un réseau.', ['Regardez les vidéos et cumulez des points', 'Partagez la boutique', 'Invitez vos premiers filleuls']],
  'Je lance un projet': [P.man, 'Testez petit, apprenez vite, grandissez entouré.', ['Suivez un parcours à l’Académie', 'Cherchez les compétences manquantes', 'Pilotez votre budget']],
  'Je veux reprendre le contrôle': [P.meet, 'La liberté commence le jour où vous savez où va votre argent.', ['Faites le point sur vos finances', 'Fixez un objectif', 'Construisez une habitude par semaine']],
}

const COLS = [[P.woman, P.shop, P.team], [P.duo, P.man, P.learn], [P.meet, P.work, P.money]]
const STATS = [['12 k+', 'membres actifs'], ['3 M', 'points distribués'], ['2', 'niveaux de parrainage'], ['24–48 h', 'pour traiter un retrait (ouvrées)']]
const STEPS = [
  ['Ouvrez votre compte', 'C’est gratuit. Un lien de parrainage s’applique automatiquement.'],
  ['Choisissez vos leviers', 'Apprendre, vendre, gérer, collaborer : commencez par un seul.'],
  ['Cumulez', 'Vidéos, invitations et achats alimentent votre solde de points.'],
  ['Convertissez et retirez', '1 point vaut 1 AGC, dès 10 points. Puis demandez votre retrait.'],
]
const FAQ = [
  ['L’inscription est-elle payante ?', 'Non, vous rejoignez la plateforme gratuitement.'],
  ['Dois-je utiliser tous les services ?', 'Non. Choisissez celui qui répond à votre besoin du moment, les autres restent accessibles.'],
  ['Que valent mes points ?', '1 point se convertit en 1 AGC, crédité sur votre Wallet AGC. La conversion démarre à 10 points.'],
  ['Comment fonctionne le parrainage ?', 'Vous percevez des commissions sur deux niveaux : vos filleuls directs, puis les leurs.'],
  ['Quel est le délai d’un retrait ?', 'Les demandes sont traitées sous 24 à 48 heures ouvrées, à partir du montant minimum affiché dans votre espace.'],
  ['Les revenus sont-ils garantis ?', 'Non. Ils dépendent de votre activité, de vos ventes et de votre réseau.'],
]

export default function Accueil() {
  const { isAuthenticated } = useAuthContext()
  const [profile, setProfile] = useState(Object.keys(PROFILES)[0])
  const root = useRef(null)
  const to = isAuthenticated ? '/dashboard' : '/register'
  const label = isAuthenticated ? 'Ouvrir mon espace' : 'Créer mon compte gratuit'
  const cta = <Link to={to} className="af-btn">{label}</Link>
  const [photo, promise, actions] = PROFILES[profile]

  useEffect(() => {
    const els = root.current.querySelectorAll('.af-rv')
    if (!('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('in')); return undefined }
    const io = new IntersectionObserver(list => list.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) }
    }), { threshold: 0.15 })
    els.forEach(e => io.observe(e))
    return () => io.disconnect()
  }, [])

  return (
    <div className="af" ref={root}>
      <style>{CSS}</style>
      <main>
        <section className="af-hero">
          <div className="af-copy">
            <h1>Votre liberté se construit ici.</h1>
            <p>Apprenez, vendez, gérez votre argent et entreprenez avec un réseau qui vous tire vers le haut. Une seule porte d’entrée, tous vos leviers.</p>
            <div className="af-row">{cta}<a className="af-btn ghost" href="#services">Explorer les services</a></div>
          </div>
          <div className="af-wall" aria-hidden="true">
            {COLS.map((col, i) => (
              <div className="af-col" key={i}>
                {[...col, ...col].map((id, j) => <div className="af-shot" key={j}><Photo id={id} w={420} /></div>)}
              </div>
            ))}
          </div>
        </section>

        <div className="af-ribbon" aria-hidden="true">
          <div>{[0, 1].map(k => <span key={k}>Apprendre ✦ Vendre ✦ Gérer ✦ Entreprendre ✦ Collaborer ✦ Prospérer ✦ </span>)}</div>
        </div>

        <section id="services" className="af-sec">
          <h2 className="af-rv">Cinq leviers.<br />Une vie plus à vous.</h2>
          <div className="af-stack">
            {SERVICES.map(([name, title, text, tags, id, bg, fg], i) => (
              <article className="af-svc" key={name} style={{ background: bg, color: fg, '--i': i }}>
                <div className="af-svc-txt">
                  <b>{name}</b>
                  <h3>{title}</h3>
                  <p>{text}</p>
                  <ul>{tags.map(t => <li key={t}>{t}</li>)}</ul>
                  {name === 'Boutique' && isAuthenticated
                    ? <a href="https://store.afrignity.online" target="_blank" rel="noopener noreferrer" className="af-link">Ouvrir ma boutique</a>
                    : <Link to={to} className="af-link">{label}</Link>}
                </div>
                <div className="af-svc-img"><Photo id={id} alt={name} w={900} /></div>
              </article>
            ))}
          </div>
        </section>

        <section className="af-dark">
          <div className="af-sec af-eco">
            <div className="af-rv">
              <h2>Tout est relié. Vous êtes au centre.</h2>
              <p>Ce que vous apprenez nourrit ce que vous vendez. Ce que vous gagnez, vous le pilotez. Et votre réseau multiplie les occasions.</p>
              <dl>{STATS.map(([v, l]) => <div key={l}><dt>{l}</dt><dd>{v}</dd></div>)}</dl>
            </div>
            <div className="af-orbit" aria-hidden="true">
              <strong>Vous</strong>
              <div className="af-ring">
                {['Boutique', 'Académie', 'Finances', 'Projets', 'Réseau'].map((s, i) => (
                  <span key={s} style={{ '--a': `${i * 72}deg` }}><i>{s}</i></span>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="af-sec">
          <h2 className="af-rv">Vous en êtes où ?</h2>
          <div className="af-row" role="group" aria-label="Votre situation">
            {Object.keys(PROFILES).map(k => (
              <button key={k} className="af-chip" aria-pressed={k === profile} onClick={() => setProfile(k)}>{k}</button>
            ))}
          </div>
          <div className="af-path" key={profile}>
            <div className="af-path-img"><Photo id={photo} w={800} /></div>
            <div>
              <h3>{promise}</h3>
              <ol>{actions.map(a => <li key={a}>{a}</li>)}</ol>
              {cta}
            </div>
          </div>
        </section>

        <section className="af-sec">
          <h2 className="af-rv">De zéro à votre premier retrait.</h2>
          <ol className="af-steps">
            {STEPS.map(([t, d], i) => <li className="af-rv" key={t} style={{ transitionDelay: `${i * 90}ms` }}><em>{i + 1}</em><h3>{t}</h3><p>{d}</p></li>)}
          </ol>
        </section>

        <section className="af-sec af-faq">
          <h2>Les réponses, sans détour.</h2>
          <div>{FAQ.map(([q, a]) => <details key={q} name="faq"><summary>{q}</summary><p>{a}</p></details>)}</div>
        </section>

        <section className="af-final">
          <Photo id={P.team} w={1800} />
          <div className="af-rv">
            <h2>Dans un an, vous serez content d’avoir commencé aujourd’hui.</h2>
            {cta}
          </div>
        </section>
      </main>
      <footer className="af-foot"><b>Afrignity</b><span>© 2026 Afrignity. Les revenus dépendent de votre activité et ne sont pas garantis.</span></footer>
    </div>
  )
}

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400..800&display=swap');
.af{--ink:#17122B;--violet:#6C3FC8;--orange:#FF6A1A;--paper:#FBFAFF;--e:cubic-bezier(.2,.8,.2,1);background:var(--paper);color:var(--ink);overflow-x:clip;font-family:'Bricolage Grotesque',system-ui,sans-serif;-webkit-font-smoothing:antialiased}
.af *{box-sizing:border-box;margin:0;padding:0}
.af h1,.af h2{font-weight:800;letter-spacing:-.05em;line-height:.96;text-wrap:balance}
.af h1{font-size:clamp(52px,8vw,112px)}
.af h2{font-size:clamp(38px,5.6vw,76px);margin-bottom:40px}
.af h3{font-size:clamp(24px,3vw,40px);letter-spacing:-.035em;line-height:1.05}
.af p{line-height:1.6;font-size:17px}
.af a{text-decoration:none;color:inherit}
.af img{width:100%;height:100%;object-fit:cover;display:block}
.af a:focus-visible,.af button:focus-visible,.af summary:focus-visible{outline:3px solid var(--orange);outline-offset:3px}
.af-sec{max-width:1280px;margin:auto;padding:clamp(72px,10vw,140px) clamp(20px,4vw,48px)}
.af-row{display:flex;flex-wrap:wrap;gap:12px}
.af .af-btn{display:inline-block;padding:18px 28px;border-radius:99px;background:var(--violet);color:#fff;font-weight:700;transition:transform .3s var(--e),box-shadow .3s}
.af .af-btn:hover{transform:translateY(-3px);box-shadow:0 16px 32px -12px var(--violet)}
.af .af-btn.ghost{background:transparent;color:var(--ink);box-shadow:inset 0 0 0 2px var(--ink)}
.af-hero{display:grid;gap:32px;max-width:1440px;margin:auto;padding:40px clamp(20px,4vw,48px) 64px}
.af-copy{align-self:center;animation:af-up .9s var(--e) backwards}
.af-copy p{max-width:500px;margin:28px 0 32px;font-size:19px}
.af-wall{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;height:460px;overflow:hidden;transform:rotate(3deg) scale(1.03);mask-image:linear-gradient(transparent,#000 12%,#000 88%,transparent)}
.af-col{animation:af-scroll 32s linear infinite;align-self:start}
.af-col:nth-child(2){animation-direction:reverse;animation-duration:40s}
.af-shot{aspect-ratio:3/4;margin-bottom:12px;border-radius:20px;overflow:hidden;background:linear-gradient(150deg,#6C3FC8,#FF6A1A)}
.af-ribbon{background:var(--orange);transform:rotate(-2deg) scale(1.03);padding:18px 0;overflow:hidden;white-space:nowrap;font-size:clamp(28px,4vw,48px);font-weight:800;letter-spacing:-.03em}
.af-ribbon>div{display:flex;width:max-content;animation:af-side 28s linear infinite}
.af-ribbon span{padding-right:.3em}
.af-stack{display:grid;gap:24px}
.af-svc{display:grid;border-radius:32px;overflow:hidden;min-height:480px;box-shadow:0 -12px 40px -24px #17122b80}
.af-svc-txt{padding:clamp(28px,5vw,64px);display:flex;flex-direction:column;justify-content:center;align-items:flex-start;gap:18px}
.af-svc ul{display:flex;flex-wrap:wrap;gap:8px;list-style:none}
.af-svc li{border:1px solid currentColor;border-radius:99px;padding:6px 14px;font-size:13px}
.af .af-link{font-weight:700;border-bottom:3px solid;padding-bottom:4px}
.af-svc-img{min-height:260px}
.af-dark{background:var(--ink);color:#fff}
.af-eco{display:grid;gap:56px;align-items:center}
.af-eco p{max-width:480px;color:#cfc9e6}
.af-eco dl{display:grid;grid-template-columns:1fr 1fr;gap:28px;margin-top:40px}
.af-eco dl div{display:flex;flex-direction:column-reverse}
.af-eco dd{font-size:clamp(34px,4vw,56px);font-weight:800;color:var(--orange)}
.af-orbit{--r:min(38vw,210px);position:relative;height:calc(var(--r)*2 + 80px);display:grid;place-items:center}
.af-orbit strong{display:grid;place-items:center;width:120px;height:120px;border-radius:50%;background:var(--violet);font-size:28px;box-shadow:0 0 0 24px #6c3fc833,0 0 0 56px #6c3fc81a}
.af-ring{position:absolute;left:50%;top:50%;width:calc(var(--r)*2);height:calc(var(--r)*2);margin:calc(var(--r)*-1);border:1px solid #ffffff30;border-radius:50%;animation:af-spin 48s linear infinite}
.af-ring span{position:absolute;left:50%;top:50%;transform:rotate(var(--a)) translateY(calc(var(--r)*-1)) rotate(calc(var(--a)*-1))}
.af-ring i{position:absolute;translate:-50% -50%;font-style:normal;font-weight:700;background:#fff;color:var(--ink);padding:10px 16px;border-radius:99px;animation:af-spin 48s linear infinite reverse}
.af-chip{font-family:inherit;font-size:15px;font-weight:600;padding:14px 22px!important;border-radius:99px;border:2px solid var(--ink);background:none;color:var(--ink);cursor:pointer;transition:.25s}
.af-chip[aria-pressed=true]{background:var(--ink);color:#fff}
.af-path{display:grid;gap:40px;align-items:center;margin-top:40px;animation:af-up .6s var(--e)}
.af-path-img{height:440px;border-radius:220px 220px 24px 24px;overflow:hidden;background:var(--violet)}
.af-path ol{margin:28px 0 32px 20px;font-size:18px;line-height:2.1}
.af-steps{display:grid;gap:32px;list-style:none}
.af-steps li{border-top:4px solid var(--ink);padding-top:20px}
.af-steps em{display:block;font-style:normal;font-size:88px;font-weight:800;color:var(--violet);line-height:1}
.af-steps h3{font-size:22px;margin:12px 0 8px}
.af-faq summary{cursor:pointer;padding:24px 0;font-size:20px;font-weight:700;border-top:1px solid #17122b26}
.af-faq details p{padding-bottom:24px}
.af-final{position:relative;min-height:640px;display:grid;place-items:center;text-align:center;color:#fff;background:var(--ink);padding:80px 24px}
.af-final>img{position:absolute;inset:0;opacity:.3}
.af-final>div{position:relative;max-width:900px}
.af-foot{display:flex;flex-wrap:wrap;justify-content:space-between;gap:12px;padding:40px clamp(20px,4vw,48px);font-size:13px}
.af-rv{opacity:0;transform:translateY(32px);transition:opacity .8s var(--e),transform .8s var(--e)}
.af-rv.in{opacity:1;transform:none}
#services{scroll-margin-top:72px}
@keyframes af-up{from{opacity:0;transform:translateY(28px)}}
@keyframes af-scroll{to{transform:translateY(-50%)}}
@keyframes af-side{to{transform:translateX(-50%)}}
@keyframes af-spin{to{transform:rotate(360deg)}}
@media(min-width:900px){
.af-hero{grid-template-columns:1.1fr .9fr;min-height:calc(100svh - 72px)}
.af-wall{height:min(760px,85svh)}
.af-svc{grid-template-columns:1fr 1fr}
.af-eco,.af-path,.af-faq{grid-template-columns:1fr 1fr;gap:64px}
.af-faq{display:grid}
.af-steps{grid-template-columns:repeat(4,1fr)}
}
@media(min-width:900px) and (min-height:680px){
.af-svc{position:sticky;top:calc(88px + var(--i)*16px)}
}
@media(prefers-reduced-motion:reduce){
.af *{animation:none!important;transition:none!important}
.af-rv{opacity:1;transform:none}
}
`