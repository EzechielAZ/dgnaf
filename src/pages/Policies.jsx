import { Link } from 'react-router-dom'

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

const PRIVACY = [
  ['Données collectées', "Nom, adresse email, téléphone, pays et date de naissance que vous renseignez, ainsi que les données liées à votre activité (vidéos regardées, points, parrainage). Avec la connexion Google, nous recevons uniquement votre nom, votre email et votre photo de profil."],
  ['Utilisation', "Ces données servent à créer et sécuriser votre compte, fournir les services, calculer vos récompenses, prévenir la fraude et vous contacter au sujet de votre compte. Nous ne vendons pas vos données."],
  ['Partage', "Vos données ne sont partagées qu'avec nos prestataires techniques nécessaires au service (hébergement, authentification, envoi d'emails) ou si la loi l'exige."],
  ['Conservation et sécurité', "Vos données sont conservées tant que votre compte est actif, puis supprimées ou anonymisées. Elles sont protégées par des mesures techniques adaptées (chiffrement des échanges, contrôle d'accès)."],
  ['Vos droits', "Vous pouvez demander l'accès, la rectification ou la suppression de vos données, ou la suppression de votre compte, via la rubrique Support de l'application."],
  ['Cookies', "Nous utilisons uniquement le stockage local nécessaire au fonctionnement (session, préférences)."],
]

function Block({ id, title, items }) {
  return (
    <section id={id} style={{ marginBottom: 36 }}>
      <h2 style={{ margin: '0 0 16px', fontSize: 22, letterSpacing: '-0.02em', color: 'var(--text-strong, #0F172A)' }}>{title}</h2>
      {items.map(([t, text], i) => (
        <div key={t} style={{ marginBottom: 16 }}>
          <h3 style={{ margin: '0 0 4px', fontSize: 15 }}>{i + 1}. {t}</h3>
          <p style={{ margin: 0, fontSize: 14.5, color: 'var(--text-secondary, #475569)' }}>{text}</p>
        </div>
      ))}
    </section>
  )
}

export default function Policies() {
  return (
    <main style={{ minHeight: '100dvh', background: 'var(--surface-1, #F8FAFC)', color: 'var(--text-primary, #1E293B)', fontFamily: 'var(--font-sans)', padding: '40px 16px 80px' }}>
      <article style={{ maxWidth: 720, margin: '0 auto', background: '#fff', border: '1px solid var(--border-default, #E2E8F0)', borderRadius: 18, padding: '32px 28px', lineHeight: 1.65 }}>
        <Link to="/" style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-brand, #5B2FB8)', textDecoration: 'none' }}>← Afrignity</Link>
        <h1 style={{ margin: '16px 0 4px', fontSize: 28, letterSpacing: '-0.02em' }}>Politiques d'Afrignity</h1>
        <p style={{ margin: '0 0 16px', fontSize: 13, color: 'var(--text-tertiary, #94A3B8)' }}>Dernière mise à jour : décembre 2026</p>
        <nav style={{ display: 'flex', gap: 16, marginBottom: 28, fontSize: 14, fontWeight: 600 }}>
          <a href="#cgu">Conditions d'utilisation</a>
          <a href="#confidentialite">Confidentialité</a>
        </nav>
        <Block id="cgu" title="Conditions Générales d'Utilisation" items={SECTIONS} />
        <Block id="confidentialite" title="Politique de confidentialité" items={PRIVACY} />
      </article>
    </main>
  )
}
