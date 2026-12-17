// Parcours, mode d'emploi et questions fréquentes. Contenu fondé sur les règles déjà présentes dans le Dashboard.
import { Link } from 'react-router-dom'

export function Progression({ regarde, points, filleuls, routes }) {
  const etapes = [
    ['Regardez votre première vidéo', regarde, routes.videos],
    ['Atteignez 10 points pour convertir', points >= 10, routes.videos],
    ['Accueillez votre premier filleul', filleuls > 0, routes.network],
  ]
  const fait = etapes.filter(e => e[1]).length
  if (fait === etapes.length) return null
  const suivante = etapes.findIndex(e => !e[1])
  return (
    <section className="me-path me-full">
      <h2>Votre lancement</h2>
      <p>{fait ? `${fait} étape${fait > 1 ? 's' : ''} sur 3 franchie${fait > 1 ? 's' : ''}. Continuez.` : 'Trois étapes pour démarrer. La première est à un toucher.'}</p>
      <div className="me-meter" role="img" aria-label={`${fait} étapes sur 3`}>
        {etapes.map((e, i) => <i key={i} className={i < fait ? 'on' : ''} />)}
      </div>
      <ol>
        {etapes.map(([titre, ok, to], i) => (
          <li key={titre} className={ok ? 'ok' : i === suivante ? 'next' : ''}>
            <Link to={to}><b>{ok ? '✓' : i + 1}</b><span>{titre}</span>{i === suivante && <em>Commencer</em>}</Link>
          </li>
        ))}
      </ol>
    </section>
  )
}

const CYCLE = [
  ['Regardez', 'Chaque vidéo vue vous rapporte des points.'],
  ['Convertissez', 'Dès 10 points, passez-les en AGC dans votre wallet.'],
  ['Partagez', 'Invitez vos proches : des commissions sur 2 niveaux.'],
]

export function Fonctionnement() {
  return (
    <section className="me-how me-full">
      <h2>Comment Afrignity vous récompense</h2>
      <ol>
        {CYCLE.map(([t, d], i) => <li key={t}><b>{i + 1}</b><h3>{t}</h3><p>{d}</p></li>)}
      </ol>
    </section>
  )
}

const FAQ = [
  ['Comment gagner des points ?', 'Regardez la vidéo de la semaine ou les vidéos permanentes. Vos derniers gains apparaissent sur cet écran.'],
  ['Quand puis-je convertir mes points ?', 'La conversion en AGC est possible dès 10 points, depuis votre wallet.'],
  ['Que veut dire « niveau 2 » ?', 'Vos filleuls directs sont au niveau 1. Les personnes qu’ils invitent à leur tour sont au niveau 2.'],
  ['Comment publier un visuel en statut ?', 'Touchez un visuel, choisissez WhatsApp puis « Mon statut ». Si l’image est téléchargée, ajoutez-la depuis votre galerie.'],
]

export function Questions() {
  return (
    <section className="me-faq me-full">
      <h2>Vos questions</h2>
      {FAQ.map(([q, r]) => <details key={q} name="faq"><summary>{q}</summary><p>{r}</p></details>)}
    </section>
  )
}