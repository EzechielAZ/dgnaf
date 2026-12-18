import { useNavigate } from 'react-router-dom'

const SECTIONS = [
  ['Objet', "Les présentes Conditions Générales d'Utilisation (CGU) encadrent l'accès et l'utilisation de la plateforme Afrignity et de ses services (boutique, académie, finances, entrepreneuriat, réseau)."],
  ['Compte', "L'inscription est gratuite et réservée aux personnes en âge de contracter. Vous vous engagez à fournir des informations exactes, à les tenir à jour et à garder votre mot de passe confidentiel. Vous êtes responsable de l'activité réalisée depuis votre compte."],
  ['Utilisation du service', "Vous vous engagez à utiliser la plateforme de manière loyale : pas de fraude, de fausse déclaration, de création de comptes multiples pour obtenir des avantages, ni d'atteinte à la sécurité ou au fonctionnement du service."],
  ['Parrainage, points et gains', "Les modalités des points, commissions et récompenses sont décrites dans l'application et peuvent évoluer. En cas de fraude ou d'abus, Afrignity peut suspendre un compte et annuler les avantages obtenus."],
  ['Contenus et propriété intellectuelle', "Les contenus de la plateforme (vidéos, textes, visuels, marque) sont protégés. Toute reproduction ou réutilisation sans autorisation écrite est interdite."],
  ['Données personnelles', "Vos données sont traitées pour fournir le service, sécuriser votre compte et améliorer votre expérience. Vous pouvez demander l'accès, la rectification ou la suppression de vos données via le Support."],
  ['Responsabilité', "Afrignity s'efforce d'assurer un service continu mais ne peut garantir l'absence d'interruptions. Sa responsabilité ne saurait être engagée pour les dommages indirects liés à l'utilisation du service."],
  ['Modification des CGU', "Les CGU peuvent être mises à jour. En cas de changement important, les utilisateurs en sont informés dans l'application. Continuer à utiliser le service vaut acceptation de la nouvelle version."],
  ['Contact', "Pour toute question, utilisez la rubrique Support de l'application."],
]

export default function Cgu() {
  const navigate = useNavigate()
  return (
    <main style={{ minHeight: '100dvh', background: 'var(--surface-1, #F8FAFC)', color: 'var(--text-primary, #1E293B)', fontFamily: 'var(--font-sans)', padding: '40px 16px 80px' }}>
      <article style={{ maxWidth: 720, margin: '0 auto', background: '#fff', border: '1px solid var(--border-default, #E2E8F0)', borderRadius: 18, padding: '32px 28px', lineHeight: 1.65 }}>
        <button type="button" onClick={() => (window.history.length > 1 ? navigate(-1) : navigate('/register'))}
          style={{ padding: 0, border: 0, background: 'none', cursor: 'pointer', fontFamily: 'inherit', fontSize: 13, color: 'var(--text-brand, #5B2FB8)', fontWeight: 600 }}>← Retour</button>
        <h1 style={{ margin: '16px 0 4px', fontSize: 28, letterSpacing: '-0.02em', color: 'var(--text-strong, #0F172A)' }}>Conditions Générales d'Utilisation</h1>
        <p style={{ margin: '0 0 24px', fontSize: 13, color: 'var(--text-tertiary, #94A3B8)' }}>Dernière mise à jour : décembre 2026</p>
        {SECTIONS.map(([title, text], i) => (
          <section key={title} style={{ marginBottom: 20 }}>
            <h2 style={{ margin: '0 0 6px', fontSize: 16, color: 'var(--text-strong, #0F172A)' }}>{i + 1}. {title}</h2>
            <p style={{ margin: 0, fontSize: 15 }}>{text}</p>
          </section>
        ))}
      </article>
    </main>
  )
}
