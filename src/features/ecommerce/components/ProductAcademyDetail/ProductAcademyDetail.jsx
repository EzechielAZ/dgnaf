import { useState } from 'react'

// Placeholder — à remplacer quand la vraie donnée pédagogique existera
const PLACEHOLDER_MODULES = [
  'Fondamentaux de l\u2019entreprise',
  'Comptabilité & finances',
  'Marketing & acquisition',
  'Vente & négociation',
  'Gestion des opérations',
  'Ressources humaines',
  'Stratégie',
  'Leadership',
  'Gestion de projet',
  'Analyse & prise de décision',
  'Entrepreneuriat',
  'Projet final',
]

const DEGREE_STAGES = [
  { code: 'DEGREE 01', label: 'Foundation' },
  { code: 'DEGREE 02', label: 'Professional' },
  { code: 'DEGREE 03', label: 'Advanced' },
  { code: 'DEGREE 04', label: 'Master' },
]

const PLACEHOLDER_SKILLS = [
  {
    title: 'Analyser',
    desc: 'Comprendre les structures, les marchés et les mécanismes économiques pour décider avec clarté.',
    image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1200&q=80&auto=format&fit=crop',
    icon: (
      <path d="M4 19h4v-7H4v7Zm6 0h4V5h-4v14Zm6 0h4v-10h-4v10Z" />
    ),
  },
  {
    title: 'Piloter',
    desc: 'Fixer un cap, suivre les bons indicateurs et prendre des décisions éclairées à chaque étape.',
    image: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=1200&q=80&auto=format&fit=crop',
    icon: (
      <path d="M12 3v3m0 12v3m9-9h-3M6 12H3m14.5-6.5-2.1 2.1M8.6 15.4l-2.1 2.1m11 0-2.1-2.1M8.6 8.6 6.5 6.5M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z" />
    ),
  },
  {
    title: 'Développer',
    desc: 'Construire des offres, des process et des modèles économiques qui tiennent la route.',
    image: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1200&q=80&auto=format&fit=crop',
    icon: (
      <path d="M7 8 3 12l4 4M17 8l4 4-4 4M14 5l-4 14" />
    ),
  },
  {
    title: 'Diriger',
    desc: 'Fédérer une équipe autour d\u2019une vision forte et incarner un leadership qui inspire.',
    image: 'https://images.unsplash.com/photo-1521737604893-d14cc237f11d?w=1200&q=80&auto=format&fit=crop',
    icon: (
      <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 8a7 7 0 0 1 14 0" />
    ),
  },
]

const STATS = [
  { value: '4', label: 'Degrees progressifs' },
  { value: '12', label: 'Modules structurés' },
  { value: '30', label: 'Places par pays' },
  { value: '10', label: 'Années de parcours' },
]

const TESTIMONIALS = [
  {
    name: 'Aïcha Dossou',
    role: 'Fondatrice — AgriTech, Bénin',
    quote:
      "L'Academy m'a donné bien plus que des cours : une méthode, une discipline et une vision claire. J'ai structuré mon projet agricole et lancé ma première production en six mois.",
    avatar: 'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=200&q=80&auto=format&fit=crop',
  },
  {
    name: 'Kwame Mensah',
    role: 'CEO — Fintech, Côte d\u2019Ivoire',
    quote:
      "Le parcours est exigeant mais remarquablement structuré. Chaque module m'a rapproché de mon objectif : bâtir une entreprise solide, rentable et pensée pour durer.",
    avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=200&q=80&auto=format&fit=crop',
  },
  {
    name: 'Fatou Ndiaye',
    role: 'Directrice — Studio Créatif, Sénégal',
    quote:
      "L'accompagnement stratégique change tout. On ne se sent jamais seul face aux décisions difficiles. C'est une véritable école de dirigeants, pas juste une formation.",
    avatar: 'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=200&q=80&auto=format&fit=crop',
  },
]

const FAQ_ITEMS = [
  {
    q: 'Comment se déroule le processus d\u2019admission ?',
    a: "L'admission se fait en plusieurs étapes : vous soumettez votre candidature, vous réglez les frais d'inscription, puis vous recevez le premier cours. Après un mois, vous passez un test de sélection. Si votre profil et vos résultats sont validés, vous êtes officiellement retenu et intégrez la cohorte. En cas de non-sélection, vos frais d'inscription vous sont intégralement remboursés.",
  },
  {
    q: 'Que se passe-t-il si je ne suis pas retenu après le test ?',
    a: "Si vous n'êtes pas retenu à l'issue du test de sélection, vos frais d'inscription vous sont immédiatement remboursés. L'aventure s'arrête là pour cette session, sans engagement supplémentaire de votre part.",
  },
  {
    q: 'Comment se passe la progression entre les modules ?',
    a: "Après avoir souscrit au Degree 01, vous suivez le premier module pendant un mois, puis vous passez un test d'évaluation. Si vous le réussissez, vous accédez au module suivant. En cas d'échec, vous pouvez repasser le test un mois plus tard après une nouvelle préparation. Si vous ne parvenez toujours pas à valider, vos frais d'inscription vous sont remboursés et le parcours s'arrête.",
  },
  {
    q: 'Combien de temps dure le parcours ?',
    a: "Le parcours académique complet s'étend sur dix ans et se structure en quatre Degrees progressifs. Chaque Degree marque une étape décisive : fondations, consolidation nationale, expansion régionale, puis envergure continentale.",
  },
  {
    q: 'Puis-je suivre la formation en travaillant ?',
    a: "Oui. La formation a été pensée pour les salariés, étudiants, freelances et dirigeants. La flexibilité des contenus et le rythme libre permettent de concilier la formation avec une activité professionnelle ou des études.",
  },
  {
    q: 'Ai-je besoin d\u2019une connexion permanente ?',
    a: "Non. Les cours sont spécialement conçus pour être téléchargés puis consultés hors ligne, sans connexion internet permanente. Un simple accès ponctuel suffit pour récupérer les contenus.",
  },
]

const BADGE_ICONS = {
  modules: (
    <path d="M4 6h11M4 12h11M4 18h7M18 6v12m-3-3 3 3 3-3" />
  ),
  duration: (
    <path d="M12 7v5l3.5 2M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z" />
  ),
  certificate: (
    <path d="M9 12.5 11 14.5 15 10M6 4h12a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Zm2 15 4-2 4 2v-4H8v4Z" />
  ),
  play: (
    <path d="M8 5.5v13l11-6.5-11-6.5Z" />
  ),
  scrollDown: (
    <path d="M12 4v14m0 0-5-5m5 5 5-5" />
  ),
  community: (
    <path d="M17 21v-2a4 4 0 0 0-3-3.87M7 21v-2a4 4 0 0 1 3-3.87M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Zm8 4a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
  ),
  unlock: (
    <path d="M7 11V7a5 5 0 0 1 9.9-1.2M7 11h10v9a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2v-9Z" />
  ),
  arrowRight: (
    <path d="M5 12h14m0 0-6-6m6 6-6 6" />
  ),
  arrowLeft: (
    <path d="M19 12H5m0 0 6-6m-6 6 6 6" />
  ),
  phone: (
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92Z" />
  ),
  mail: (
    <>
      <path d="M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z" />
      <path d="m22 6-10 7L2 6" />
    </>
  ),
  chat: (
    <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5Z" />
  ),
  plus: (
    <path d="M12 5v14M5 12h14" />
  ),
  minus: (
    <path d="M5 12h14" />
  ),
  home: (
    <path d="m3 10 9-7 9 7v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V10Z" />
  ),
}

function CheckBadge() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true" style={{ flexShrink: 0 }}>
      <circle cx="12" cy="12" r="12" fill="#16A34A" />
      <path d="M7.5 12.5 10.3 15.3 16.5 9" stroke="#fff" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function Icon({ children, size = 18 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  )
}

export default function ProductAcademyDetail({
  product,
  hasPurchased,
  alreadyOwned,
  onBuyNow,
  goToPurchasedContent,
  buying,
}) {
  const [imgError, setImgError] = useState(false)
  const [openFaq, setOpenFaq] = useState(0)
  const formattedPrice = new Intl.NumberFormat('fr-FR').format(product.prix_vente)
  const totalModules = PLACEHOLDER_MODULES.length

  const scrollToProgram = () => {
    document.getElementById('academy-program')?.scrollIntoView({ behavior: 'smooth' })
  }

  const toggleFaq = (i) => setOpenFaq((prev) => (prev === i ? -1 : i))

  return (
    <div className="academy-root">
      <style>{`
        .academy-root {
          background: #080610;
          font-family: 'Bricolage Grotesque', sans-serif;
          color: #fff;
        }

        /* ── HERO ── */
        .academy-hero {
          position: relative;
          height: 620px;
          overflow: hidden;
          display: flex;
          align-items: center;
          background: #0A0714;
        }
        .academy-hero-bg {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: 78% 30%;
        }
        .academy-hero-bg-mobile { display: none; }
        .academy-hero-bg.is-hidden { display: none; }
        .academy-hero-scrim {
          position: absolute;
          inset: 0;
          background:
            linear-gradient(90deg, #08050F 0%, rgba(8,5,15,0.82) 30%, rgba(8,5,15,0.42) 55%, rgba(8,5,15,0.1) 78%),
            linear-gradient(180deg, rgba(8,5,15,0.15) 0%, rgba(8,5,15,0) 30%, rgba(8,5,15,0.55) 100%);
        }
        .academy-hero-inner {
          position: relative;
          z-index: 1;
          max-width: 1280px;
          margin: 0 auto;
          padding: 198px 32px 22px;
          width: 100%;
          max-height: 100%;
          overflow: hidden;
        }
        .academy-hero-content { max-width: 560px; }
        .academy-eyebrow {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 8.5px;
          font-weight: 600;
          letter-spacing: 0.04em;
          text-transform: uppercase;
          color: rgba(255,255,255,0.5);
          margin-bottom: 16px;
          white-space: nowrap;
        }
        .academy-eyebrow .dot {
          width: 3px; height: 3px; border-radius: 50%;
          background: rgba(255,255,255,0.3);
          flex-shrink: 0;
        }
        .academy-title {
          font-size: clamp(22px, 2.8vw, 32px);
          font-weight: 700;
          line-height: 1.14;
          letter-spacing: -0.01em;
          margin: 0 0 10px;
        }
        .academy-title .line-1 { display: block; color: #fff; }
        .academy-title .line-2 {
          display: block;
          background: linear-gradient(135deg, #B79CFF 0%, #8355E8 55%, #5A3BC4 100%);
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
        }
        .academy-degree-tag {
          font-size: 10.5px;
          font-weight: 700;
          letter-spacing: 0.14em;
          color: rgba(255,255,255,0.55);
          margin: 0 0 18px;
        }
        .academy-desc {
          font-size: 12.5px;
          line-height: 1.6;
          color: rgba(255,255,255,0.6);
          max-width: 420px;
          margin: 0 0 26px;
        }
        .academy-meta-row {
          display: flex;
          gap: 22px;
          margin-bottom: 28px;
          flex-wrap: wrap;
        }
        .academy-meta-item {
          display: flex;
          align-items: center;
          gap: 9px;
        }
        .academy-meta-icon {
          width: 30px; height: 30px;
          border-radius: 50%;
          background: rgba(139, 92, 246, 0.14);
          border: 1px solid rgba(167, 139, 250, 0.28);
          color: #B79CFF;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .academy-meta-text { line-height: 1.3; }
        .academy-meta-value {
          font-size: 11px;
          font-weight: 700;
          color: #fff;
        }
        .academy-meta-label {
          font-size: 9px;
          color: rgba(255,255,255,0.45);
        }
        .academy-cta-row { display: flex; align-items: center; gap: 24px; flex-wrap: wrap; }
        .academy-cta-primary {
          height: 40px;
          padding: 0 24px;
          background: linear-gradient(135deg, #7C4DEA 0%, #4A2FC0 100%);
          border: none;
          border-radius: 28px;
          color: #fff;
          font-family: inherit;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          box-shadow: 0 10px 30px rgba(90, 59, 196, 0.4);
          transition: transform 0.15s ease;
        }
        .academy-cta-primary:hover { transform: translateY(-1px); }
        .academy-cta-primary:active { transform: scale(0.98); }
        .academy-cta-primary:disabled { opacity: 0.6; cursor: not-allowed; transform: none; }
        .academy-cta-ghost {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          background: transparent;
          border: none;
          color: rgba(255,255,255,0.75);
          font-family: inherit;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
          padding: 0;
        }
        .academy-cta-ghost .play-circle {
          width: 34px; height: 34px;
          border-radius: 50%;
          border: 1px solid rgba(255,255,255,0.3);
          display: flex; align-items: center; justify-content: center;
          flex-shrink: 0;
        }

        /* ── Carte "déjà souscrit" ── */
        .academy-owned-card {
          background: #ffffff;
          border-radius: 14px;
          padding: 22px 22px 18px;
          max-width: 380px;
          box-shadow: 0 18px 48px rgba(0,0,0,0.28);
        }
        .academy-owned-text {
          display: flex;
          align-items: center;
          gap: 10px;
          margin: 0 0 16px;
          font-size: 13px;
          font-weight: 600;
          color: #100B1C;
          letter-spacing: -0.005em;
        }
        .academy-cta-full { width: 100%; justify-content: center; }

        /* ── SHARED SECTION LABEL (layered calques) ── */
        .academy-section-label {
          position: relative;
          z-index: 0;
          display: flex;
          width: fit-content;
          min-height: 38px;
          align-items: center;
          justify-content: center;
          margin: 0 0 32px;
          padding: 0 26px 10px;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          text-align: center;
          line-height: 1;
          color: #fff;
        }
        .academy-section-label::before,
        .academy-section-label::after {
          content: '';
          position: absolute;
          top: 0; left: 0; right: 0; bottom: 0;
          border-radius: 3px;
        }
        .academy-section-label::before {
          background: linear-gradient(135deg, rgba(124, 77, 234, 0.55) 0%, rgba(90, 59, 196, 0.55) 100%);
          z-index: -1;
        }
        .academy-section-label::after {
          background: linear-gradient(135deg, #7C4DEA 0%, #5A3BC4 100%);
          border: 1px solid rgba(184, 156, 255, 0.4);
          transform: translate(7px, -7px);
          z-index: -2;
        }

        /* ── PROGRAM (light section) ── */
        .academy-program {
          background: #ffffff;
          color: #100B1C;
          padding: 72px 32px 0;
        }
        .academy-program-inner { max-width: 1280px; margin: 0 auto; }
        .academy-program-title {
          font-size: clamp(22px, 2.3vw, 27px);
          font-weight: 700;
          margin: 0 0 14px;
          letter-spacing: -0.01em;
          max-width: 420px;
        }
        .academy-program-desc {
          font-size: 13px;
          line-height: 1.6;
          max-width: 460px;
          margin: 0 0 16px;
        }
        .academy-program-desc--primary {
          color: rgba(16,11,28,0.7);
        }
        .academy-program-desc--last {
          color: rgba(16,11,28,0.55);
          margin-bottom: 48px;
        }

        /* Timeline */
        .academy-timeline-row {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          margin-bottom: 6px;
        }
        .academy-timeline-stage {
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 0.06em;
        }
        .academy-timeline-stage .code { color: #100B1C; display: block; }
        .academy-timeline-stage .label { color: rgba(16,11,28,0.4); font-weight: 500; text-transform: none; letter-spacing: 0; }
        .academy-timeline-track {
          position: relative;
          height: 2px;
          background: rgba(16,11,28,0.1);
          margin-bottom: 48px;
        }
        .academy-timeline-fill {
          position: absolute;
          inset: 0;
          width: 12.5%;
          background: #7C4DEA;
        }
        .academy-timeline-dots {
          position: absolute;
          inset: 0;
          display: grid;
          grid-template-columns: repeat(4, 1fr);
        }
        .academy-timeline-dot {
          position: relative;
          width: 10px; height: 10px;
          border-radius: 50%;
          background: rgba(16,11,28,0.18);
          top: 50%;
          transform: translateY(-50%);
        }
        .academy-timeline-dot.active {
          background: #7C4DEA;
          box-shadow: 0 0 0 4px rgba(124,77,234,0.18);
        }

        /* Module block */
        .academy-module-block {
          display: grid;
          grid-template-columns: 300px 1fr;
          gap: 32px;
          margin-bottom: 56px;
        }
        .academy-degree-card {
          background: linear-gradient(155deg, #241A3E 0%, #120C22 100%);
          border-radius: 14px;
          padding: 26px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          min-height: 220px;
          border: 1px solid rgba(255,255,255,0.06);
        }
        .academy-degree-card-top {
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.08em;
          color: rgba(255,255,255,0.45);
        }
        .academy-degree-card-title {
          font-size: 18px;
          font-weight: 700;
          color: #fff;
          margin: 10px 0 20px;
        }
        .academy-degree-card-meta {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .academy-degree-card-meta-item {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 11px;
          color: rgba(255,255,255,0.55);
        }
        .academy-module-list-label {
          font-size: 12px;
          font-weight: 700;
          color: #100B1C;
          margin-bottom: 8px;
        }
        .academy-module-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 0 48px;
        }
        .academy-module-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          padding: 13px 0;
          border-bottom: 1px solid rgba(16,11,28,0.08);
          font-size: 13px;
        }
        .academy-module-row-left {
          display: flex;
          align-items: center;
          gap: 14px;
        }
        .academy-module-num {
          font-size: 12px;
          font-weight: 700;
          color: #7C4DEA;
          width: 20px;
          flex-shrink: 0;
        }
        .academy-module-chevron { color: rgba(16,11,28,0.25); flex-shrink: 0; }

        /* ── Shared dark section header ── */
        .academy-section-header {
          max-width: 640px;
          margin: 0 0 44px;
          text-align: left;
        }
        .academy-section-title {
          font-size: clamp(26px, 3vw, 38px);
          font-weight: 700;
          letter-spacing: -0.015em;
          line-height: 1.15;
          margin: 0 0 14px;
          background: linear-gradient(180deg, #ffffff 0%, rgba(255,255,255,0.72) 100%);
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
        }
        .academy-section-subtitle {
          font-size: 14px;
          line-height: 1.6;
          color: rgba(255,255,255,0.55);
          margin: 0;
        }

        /* ── SKILLS (bento grid) ── */
        .academy-skills {
          background:
            radial-gradient(1000px 500px at 15% 0%, rgba(124,77,234,0.14), transparent 60%),
            radial-gradient(800px 500px at 90% 100%, rgba(90,59,196,0.12), transparent 55%),
            #0B0814;
          padding: 88px 32px 96px;
          border-top: 1px solid rgba(255,255,255,0.04);
        }
        .academy-skills-inner {
          max-width: 1280px;
          margin: 0 auto;
        }

        .academy-bento {
          display: grid;
          grid-template-columns: repeat(12, 1fr);
          gap: 14px;
          margin-bottom: 14px;
        }
        .academy-bento-item { min-height: 320px; }
        .academy-bento-item:nth-child(1) { grid-column: span 7; }
        .academy-bento-item:nth-child(2) { grid-column: span 5; }
        .academy-bento-item:nth-child(3) { grid-column: span 5; }
        .academy-bento-item:nth-child(4) { grid-column: span 7; }

        .academy-bento-card {
          position: relative;
          border-radius: 14px;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          justify-content: flex-end;
          border: 1px solid rgba(255,255,255,0.07);
          transition: transform 0.4s cubic-bezier(0.22,1,0.36,1), border-color 0.4s ease, box-shadow 0.4s ease;
          min-height: 320px;
        }
        .academy-bento-card:hover {
          transform: translateY(-5px);
          border-color: rgba(167,139,250,0.35);
          box-shadow: 0 28px 70px -25px rgba(124,77,234,0.55);
        }
        .academy-bento-bg {
          position: absolute;
          inset: 0;
          background-size: cover;
          background-position: center;
          transition: transform 0.7s cubic-bezier(0.22,1,0.36,1);
        }
        .academy-bento-card:hover .academy-bento-bg {
          transform: scale(1.06);
        }
        .academy-bento-overlay {
          position: absolute;
          inset: 0;
          background:
            linear-gradient(180deg, rgba(11,8,20,0.15) 0%, rgba(11,8,20,0.55) 50%, rgba(11,8,20,0.96) 100%),
            linear-gradient(135deg, rgba(124,77,234,0.16) 0%, transparent 55%);
        }
        .academy-bento-num {
          position: absolute;
          top: 16px; left: 18px;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 0.12em;
          color: rgba(255,255,255,0.92);
          padding: 5px 10px;
          border-radius: 6px;
          background: rgba(11,8,20,0.55);
          backdrop-filter: blur(8px);
          -webkit-backdrop-filter: blur(8px);
          border: 1px solid rgba(255,255,255,0.1);
          z-index: 1;
        }
        .academy-bento-content {
          position: relative;
          z-index: 1;
          padding: 24px 24px 26px;
        }
        .academy-bento-icon {
          display: inline-flex;
          width: 42px; height: 42px;
          border-radius: 10px;
          background: linear-gradient(135deg, rgba(124,77,234,0.42) 0%, rgba(90,59,196,0.2) 100%);
          border: 1px solid rgba(167,139,250,0.35);
          color: #D4C4FF;
          align-items: center; justify-content: center;
          margin-bottom: 14px;
          backdrop-filter: blur(8px);
          -webkit-backdrop-filter: blur(8px);
          box-shadow: inset 0 1px 0 rgba(255,255,255,0.1), 0 10px 24px -10px rgba(124,77,234,0.65);
        }
        .academy-bento-title {
          font-size: 18px;
          font-weight: 700;
          margin: 0 0 8px;
          color: #fff;
          letter-spacing: -0.005em;
        }
        .academy-bento-desc {
          font-size: 12.5px;
          line-height: 1.55;
          color: rgba(255,255,255,0.68);
          margin: 0;
          max-width: 420px;
        }

        /* Feature project card */
        .academy-project-card {
          position: relative;
          display: grid;
          grid-template-columns: 1.1fr 1fr;
          border-radius: 14px;
          overflow: hidden;
          background: linear-gradient(135deg, #1B1330 0%, #0E0A18 100%);
          border: 1px solid rgba(255,255,255,0.07);
          min-height: 260px;
          transition: border-color 0.35s ease, box-shadow 0.35s ease;
        }
        .academy-project-card:hover {
          border-color: rgba(167,139,250,0.3);
          box-shadow: 0 30px 80px -30px rgba(124,77,234,0.45);
        }
        .academy-project-card-content {
          padding: 44px 48px;
          display: flex;
          flex-direction: column;
          justify-content: center;
        }
        .academy-project-card-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 0.18em;
          text-transform: uppercase;
          color: #B79CFF;
          margin-bottom: 16px;
        }
        .academy-project-card-eyebrow::before {
          content: '';
          width: 20px; height: 1px; background: #B79CFF;
        }
        .academy-project-card-title {
          font-size: clamp(20px, 2vw, 26px);
          font-weight: 700;
          line-height: 1.2;
          letter-spacing: -0.01em;
          margin: 0 0 14px;
          color: #fff;
          max-width: 460px;
        }
        .academy-project-card-desc {
          font-size: 13px;
          line-height: 1.6;
          color: rgba(255,255,255,0.55);
          margin: 0 0 26px;
          max-width: 460px;
        }
        .academy-project-link {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          font-size: 12px;
          font-weight: 700;
          color: #fff;
          text-decoration: none;
          padding: 11px 20px;
          border-radius: 24px;
          background: linear-gradient(135deg, #7C4DEA 0%, #4A2FC0 100%);
          box-shadow: 0 12px 32px -10px rgba(124,77,234,0.7);
          width: fit-content;
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }
        .academy-project-link:hover {
          transform: translateY(-1px);
          box-shadow: 0 16px 40px -12px rgba(124,77,234,0.9);
        }
        .academy-project-card-image {
          position: relative;
          background-size: cover;
          background-position: center;
          min-height: 240px;
        }
        .academy-project-card-image::before {
          content: '';
          position: absolute;
          inset: 0;
          background: linear-gradient(90deg, #0E0A18 0%, rgba(14,10,24,0.55) 40%, rgba(14,10,24,0.1) 100%);
        }
        .academy-project-card-image::after {
          content: '';
          position: absolute;
          inset: 0;
          background: linear-gradient(180deg, transparent 0%, rgba(124,77,234,0.12) 100%);
          mix-blend-mode: screen;
        }

        /* ── PROOF (stats + testimonials) ── */
        .academy-proof {
          background:
            radial-gradient(900px 500px at 80% 0%, rgba(124,77,234,0.1), transparent 60%),
            #080610;
          padding: 96px 32px 112px;
          border-top: 1px solid rgba(255,255,255,0.04);
        }
        .academy-proof-inner {
          max-width: 1280px;
          margin: 0 auto;
        }
        .academy-stats-row {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 1px;
          background: rgba(255,255,255,0.06);
          border: 1px solid rgba(255,255,255,0.06);
          border-radius: 14px;
          overflow: hidden;
          margin-bottom: 96px;
        }
        .academy-stat {
          background: linear-gradient(180deg, #0F0B1A 0%, #0A0713 100%);
          padding: 34px 28px;
          text-align: center;
          transition: background 0.3s ease;
        }
        .academy-stat:hover {
          background: linear-gradient(180deg, #16102A 0%, #0D0918 100%);
        }
        .academy-stat-value {
          font-size: clamp(34px, 3.6vw, 48px);
          font-weight: 700;
          letter-spacing: -0.03em;
          line-height: 1;
          margin-bottom: 10px;
          background: linear-gradient(180deg, #ffffff 0%, #B79CFF 130%);
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
        }
        .academy-stat-label {
          font-size: 11.5px;
          font-weight: 500;
          letter-spacing: 0.02em;
          color: rgba(255,255,255,0.5);
        }

        .academy-testimonials-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 16px;
        }
        .academy-testimonial {
          position: relative;
          background: linear-gradient(180deg, #14101F 0%, #0D0918 100%);
          border: 1px solid rgba(255,255,255,0.07);
          border-radius: 14px;
          padding: 28px 26px 24px;
          display: flex;
          flex-direction: column;
          transition: transform 0.35s cubic-bezier(0.22,1,0.36,1), border-color 0.35s ease, box-shadow 0.35s ease;
        }
        .academy-testimonial:hover {
          transform: translateY(-4px);
          border-color: rgba(167,139,250,0.3);
          box-shadow: 0 24px 60px -22px rgba(124,77,234,0.5);
        }
        .academy-testimonial-stars {
          display: flex;
          gap: 3px;
          margin-bottom: 18px;
          color: #F5B544;
        }
        .academy-testimonial-quote-mark {
          position: absolute;
          top: 20px; right: 24px;
          font-size: 54px;
          line-height: 1;
          font-family: Georgia, serif;
          color: rgba(167,139,250,0.18);
          pointer-events: none;
        }
        .academy-testimonial-text {
          font-size: 13.5px;
          line-height: 1.65;
          color: rgba(255,255,255,0.78);
          margin: 0 0 24px;
          flex: 1;
          letter-spacing: -0.003em;
        }
        .academy-testimonial-author {
          display: flex;
          align-items: center;
          gap: 12px;
          padding-top: 18px;
          border-top: 1px solid rgba(255,255,255,0.07);
        }
        .academy-testimonial-avatar {
          width: 42px; height: 42px;
          border-radius: 50%;
          object-fit: cover;
          border: 2px solid rgba(167,139,250,0.35);
          flex-shrink: 0;
        }
        .academy-testimonial-name {
          font-size: 13px;
          font-weight: 700;
          color: #fff;
          margin-bottom: 2px;
          letter-spacing: -0.005em;
        }
        .academy-testimonial-role {
          font-size: 11px;
          color: rgba(255,255,255,0.45);
        }

        /* ── FAQ ── */
        .academy-faq {
          background:
            radial-gradient(900px 500px at 15% 0%, rgba(124,77,234,0.1), transparent 60%),
            #0A0714;
          padding: 96px 32px 104px;
          border-top: 1px solid rgba(255,255,255,0.04);
        }
        .academy-faq-inner {
          max-width: 900px;
          margin: 0 auto;
        }
        .academy-faq-list {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .academy-faq-item {
          background: linear-gradient(180deg, #14101F 0%, #0D0918 100%);
          border: 1px solid rgba(255,255,255,0.07);
          border-radius: 12px;
          overflow: hidden;
          transition: border-color 0.3s ease, background 0.3s ease;
        }
        .academy-faq-item:hover {
          border-color: rgba(167,139,250,0.25);
        }
        .academy-faq-item.is-open {
          border-color: rgba(167,139,250,0.4);
          background: linear-gradient(180deg, #17122A 0%, #100B1E 100%);
          box-shadow: 0 20px 50px -25px rgba(124,77,234,0.55);
        }
        .academy-faq-question {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          padding: 20px 22px;
          background: transparent;
          border: none;
          color: #fff;
          font-family: inherit;
          font-size: 14px;
          font-weight: 600;
          text-align: left;
          letter-spacing: -0.005em;
          cursor: pointer;
          transition: color 0.2s ease;
        }
        .academy-faq-question:hover { color: #D4C4FF; }
        .academy-faq-toggle {
          flex-shrink: 0;
          width: 30px; height: 30px;
          border-radius: 8px;
          background: rgba(139,92,246,0.14);
          border: 1px solid rgba(167,139,250,0.28);
          color: #B79CFF;
          display: flex; align-items: center; justify-content: center;
          transition: background 0.25s ease, color 0.25s ease;
        }
        .academy-faq-item.is-open .academy-faq-toggle {
          background: linear-gradient(135deg, #7C4DEA 0%, #4A2FC0 100%);
          color: #fff;
          border-color: rgba(184,156,255,0.6);
        }
        .academy-faq-answer {
          max-height: 0;
          overflow: hidden;
          transition: max-height 0.4s cubic-bezier(0.22,1,0.36,1);
        }
        .academy-faq-item.is-open .academy-faq-answer {
          max-height: 400px;
        }
        .academy-faq-answer p {
          padding: 0 22px 22px;
          margin: 0;
          font-size: 13px;
          line-height: 1.7;
          color: rgba(255,255,255,0.6);
          max-width: 720px;
        }

        /* ── CONTACT ── */
        .academy-contact {
          background:
            radial-gradient(1000px 500px at 50% 0%, rgba(124,77,234,0.16), transparent 60%),
            #080610;
          padding: 96px 32px 104px;
          border-top: 1px solid rgba(255,255,255,0.04);
        }
        .academy-contact-inner {
          max-width: 1100px;
          margin: 0 auto;
        }
        .academy-contact-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 14px;
        }
        .academy-contact-card {
          position: relative;
          background: linear-gradient(180deg, #14101F 0%, #0D0918 100%);
          border: 1px solid rgba(255,255,255,0.07);
          border-radius: 14px;
          padding: 28px 26px;
          display: flex;
          flex-direction: column;
          transition: transform 0.35s cubic-bezier(0.22,1,0.36,1), border-color 0.35s ease, box-shadow 0.35s ease;
          text-decoration: none;
          color: inherit;
        }
        .academy-contact-card:hover {
          transform: translateY(-4px);
          border-color: rgba(167,139,250,0.35);
          box-shadow: 0 24px 60px -22px rgba(124,77,234,0.55);
        }
        .academy-contact-icon {
          width: 42px; height: 42px;
          border-radius: 10px;
          background: linear-gradient(135deg, rgba(124,77,234,0.32) 0%, rgba(90,59,196,0.16) 100%);
          border: 1px solid rgba(167,139,250,0.32);
          color: #D4C4FF;
          display: flex; align-items: center; justify-content: center;
          margin-bottom: 20px;
          box-shadow: inset 0 1px 0 rgba(255,255,255,0.08), 0 10px 24px -12px rgba(124,77,234,0.6);
        }
        .academy-contact-label {
          font-size: 10.5px;
          font-weight: 700;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: rgba(255,255,255,0.45);
          margin-bottom: 8px;
        }
        .academy-contact-value {
          font-size: 15px;
          font-weight: 600;
          color: #fff;
          letter-spacing: -0.005em;
          margin-bottom: 6px;
          word-break: break-word;
        }
        .academy-contact-hint {
          font-size: 12px;
          color: rgba(255,255,255,0.45);
          line-height: 1.5;
        }
        .academy-contact-arrow {
          position: absolute;
          top: 26px; right: 26px;
          color: rgba(183,156,255,0.5);
          transition: transform 0.3s ease, color 0.3s ease;
        }
        .academy-contact-card:hover .academy-contact-arrow {
          transform: translate(3px, -3px);
          color: #B79CFF;
        }

        /* ── BACK HOME ── */
        .academy-back-home {
          background: #080610;
          padding: 40px 32px 56px;
          border-top: 1px solid rgba(255,255,255,0.04);
          display: flex;
          justify-content: center;
        }
        .academy-back-home-btn {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          padding: 12px 22px;
          border-radius: 30px;
          background: rgba(139,92,246,0.08);
          border: 1px solid rgba(167,139,250,0.22);
          color: rgba(255,255,255,0.75);
          font-family: inherit;
          font-size: 12px;
          font-weight: 600;
          text-decoration: none;
          letter-spacing: 0.005em;
          transition: background 0.25s ease, border-color 0.25s ease, color 0.25s ease, transform 0.25s ease;
        }
        .academy-back-home-btn:hover {
          background: rgba(139,92,246,0.16);
          border-color: rgba(167,139,250,0.5);
          color: #fff;
          transform: translateY(-1px);
        }

        @media (max-width: 980px) {
          .academy-hero { height: auto; min-height: 560px; }
          .academy-hero-bg-desktop { display: none; }
          .academy-hero-bg-mobile { display: block; object-position: 60% 15%; }
          .academy-hero-inner { padding: 128px 20px 16px; max-height: none; overflow: visible; }
          .academy-hero-content { max-width: 100%; }
          .academy-program { padding: 56px 20px 0; }
          .academy-timeline-row .label { display: none; }
          .academy-module-block { grid-template-columns: 1fr; }
          .academy-module-grid { grid-template-columns: 1fr; }

          .academy-skills { padding: 64px 20px 72px; }

          /* Bento : passage en 6 colonnes pour conserver la logique bento */
          .academy-bento {
            grid-template-columns: repeat(6, 1fr);
            gap: 12px;
            margin-bottom: 12px;
          }
          .academy-bento-item { min-height: 300px; }
          .academy-bento-item:nth-child(1) { grid-column: span 4; }
          .academy-bento-item:nth-child(2) { grid-column: span 2; }
          .academy-bento-item:nth-child(3) { grid-column: span 2; }
          .academy-bento-item:nth-child(4) { grid-column: span 4; }

          .academy-project-card { grid-template-columns: 1fr; }
          .academy-project-card-content { padding: 32px 28px; order: 2; }
          .academy-project-card-image { min-height: 200px; order: 1; }
          .academy-project-card-image::before {
            background: linear-gradient(180deg, rgba(14,10,24,0.1) 0%, rgba(14,10,24,0.95) 100%);
          }

          .academy-proof { padding: 72px 20px 88px; }
          .academy-stats-row {
            grid-template-columns: 1fr 1fr;
            margin-bottom: 72px;
          }
          .academy-testimonials-grid { grid-template-columns: 1fr; gap: 14px; }

          .academy-faq { padding: 72px 20px 80px; }
          .academy-contact { padding: 72px 20px 80px; }
          .academy-contact-grid { grid-template-columns: 1fr; }
        }
        @media (max-width: 560px) {
          .academy-meta-row { gap: 18px; }
          .academy-timeline-stage .label { display: none; }
          .academy-eyebrow { font-size: 9px; white-space: normal; }

          /* Bento mobile : retour à un seul span par item, mais toujours bento (full width) */
          .academy-bento { grid-template-columns: repeat(2, 1fr); }
          .academy-bento-item:nth-child(1),
          .academy-bento-item:nth-child(2),
          .academy-bento-item:nth-child(3),
          .academy-bento-item:nth-child(4) { grid-column: span 2; }
          .academy-bento-item { min-height: 260px; }

          .academy-project-card-content { padding: 28px 22px; }
          .academy-stat { padding: 26px 18px; }
          .academy-faq-question { padding: 18px 18px; font-size: 13px; }
          .academy-faq-answer p { padding: 0 18px 20px; }
          .academy-contact-card { padding: 24px 22px; }
        }
      `}</style>

      <section className="academy-hero">
        {!imgError && (
          <>
            <img
              className="academy-hero-bg academy-hero-bg-desktop"
              src="/academy-hero-desktop.webp"
              alt=""
              onError={() => setImgError(true)}
            />
            <img
              className="academy-hero-bg academy-hero-bg-mobile"
              src="/academy-hero-mobile-head-up.webp"
              alt=""
            />
          </>
        )}
        <div className="academy-hero-scrim" />
        <div className="academy-hero-inner">
          <div className="academy-hero-content">
            <div className="academy-eyebrow">
              <span>Programme académique</span>
              <span className="dot" />
              <span>Contenu débloqué à l'achat</span>
            </div>
            <h1 className="academy-title">
              <span className="line-1">Formation en</span>
              <span className="line-2">{product.nom || 'gestion d\u2019entreprise'}</span>
            </h1>
            <p className="academy-degree-tag">DEGREE 01</p>
            <p className="academy-desc">
              {product.description_courte ||
                'Construisez les fondamentaux nécessaires pour comprendre, piloter et développer une entreprise.'}
            </p>

            <div className="academy-meta-row">
              <div className="academy-meta-item">
                <span className="academy-meta-icon"><Icon>{BADGE_ICONS.modules}</Icon></span>
                <span className="academy-meta-text">
                  <span className="academy-meta-value">{totalModules} modules</span><br />
                  <span className="academy-meta-label">Le programme</span>
                </span>
              </div>
              <div className="academy-meta-item">
                <span className="academy-meta-icon"><Icon>{BADGE_ICONS.duration}</Icon></span>
                <span className="academy-meta-text">
                  <span className="academy-meta-value">1 an</span><br />
                  <span className="academy-meta-label">Progression complète</span>
                </span>
              </div>
              <div className="academy-meta-item">
                <span className="academy-meta-icon"><Icon>{BADGE_ICONS.certificate}</Icon></span>
                <span className="academy-meta-text">
                  <span className="academy-meta-value">Certification</span><br />
                  <span className="academy-meta-label">Afrignity Academy</span>
                </span>
              </div>
              <div className="academy-meta-item">
                <span className="academy-meta-icon"><Icon>{BADGE_ICONS.community}</Icon></span>
                <span className="academy-meta-text">
                  <span className="academy-meta-value">Accompagnement</span><br />
                  <span className="academy-meta-label">Mentors dédiés</span>
                </span>
              </div>
            </div>

            {alreadyOwned ? (
              <div className="academy-owned-card">
                <p className="academy-owned-text">
                  <CheckBadge />
                  <span>Vous aviez déjà souscrit à ce module</span>
                </p>
                <button className="academy-cta-primary academy-cta-full" onClick={goToPurchasedContent}>
                  <Icon size={16}>{BADGE_ICONS.unlock}</Icon>
                  <span>Accéder à mon contenu</span>
                </button>
              </div>
            ) : (
              <div className="academy-cta-row">
                <button className="academy-cta-primary" onClick={onBuyNow} disabled={buying}>
                  {buying ? 'Chargement…' : `Postuler à la formation — ${formattedPrice} FCFA`} <span aria-hidden="true">→</span>
                </button> 
                <button className="academy-cta-ghost" onClick={scrollToProgram}>
                  <span className="play-circle"><Icon size={14}>{BADGE_ICONS.scrollDown}</Icon></span>
                  Découvrir le parcours
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      <section id="academy-program" className="academy-program">
        <div className="academy-program-inner">
          <div className="academy-section-label">Le parcours académique</div>
          <h2 className="academy-program-title">Votre progression au sein de l'Académie</h2>
          <p className="academy-program-desc academy-program-desc--primary">
            La formation en gestion d'entreprise proposée par Afrignity Academy est conçue pour
            renforcer la posture entrepreneuriale et fournir aux apprenants les capacités
            nécessaires pour bâtir des entreprises solides, durables et compétitives. Pensée pour
            les salariés, étudiants, freelances et dirigeants, elle repose sur des cours 100 % en
            ligne, accessibles partout et sans connexion permanente. Chaque apprenant progresse à
            son rythme grâce à une méthodologie d'étude structurée, et bénéficie d'un
            accompagnement stratégique personnalisé.
          </p>
          <p className="academy-program-desc academy-program-desc--last">
            Le parcours académique s'étend sur dix ans et se structure en quatre Degrees
            progressifs. Chaque Degree marque une étape décisive : le premier pose les fondations
            de votre projet entrepreneurial, le deuxième vous consolide au niveau national, le
            troisième accompagne votre expansion régionale, et le quatrième vous projette vers une
            envergure continentale et mondiale.
          </p>

          <div className="academy-timeline-row">
            {DEGREE_STAGES.map((stage) => (
              <div className="academy-timeline-stage" key={stage.code}>
                <span className="code">{stage.code}</span>
                <span className="label">{stage.label}</span>
              </div>
            ))}
          </div>
          <div className="academy-timeline-track">
            <div className="academy-timeline-fill" />
            <div className="academy-timeline-dots">
              {DEGREE_STAGES.map((stage, i) => (
                <div className={`academy-timeline-dot ${i === 0 ? 'active' : ''}`} key={stage.code} />
              ))}
            </div>
          </div>

          <div className="academy-module-block">
            <div className="academy-degree-card">
              <div>
                <div className="academy-degree-card-top">DEGREE 01</div>
                <div className="academy-degree-card-title">{product.nom || 'Gestion d\u2019entreprise'}</div>
              </div>
              <div className="academy-degree-card-meta">
                <div className="academy-degree-card-meta-item">
                  <Icon size={14}>{BADGE_ICONS.modules}</Icon> {totalModules} modules
                </div>
                <div className="academy-degree-card-meta-item">
                  <Icon size={14}>{BADGE_ICONS.duration}</Icon> 1 an
                </div>
                <div className="academy-degree-card-meta-item">
                  <Icon size={14}>{BADGE_ICONS.certificate}</Icon> Certification
                </div>
              </div>
            </div>

            <div>
              <div className="academy-module-list-label">Les {totalModules} modules du Degree 01</div>
              <div className="academy-module-grid">
                {PLACEHOLDER_MODULES.map((mod, i) => (
                  <div className="academy-module-row" key={mod}>
                    <div className="academy-module-row-left">
                      <span className="academy-module-num">{String(i + 1).padStart(2, '0')}</span>
                      <span>{mod}</span>
                    </div>
                    <span className="academy-module-chevron" aria-hidden="true">›</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="academy-skills">
        <div className="academy-skills-inner">
          <div className="academy-section-header">
            <div className="academy-section-label">Compétences clés</div>
            <h2 className="academy-section-title">Ce que vous maîtriserez</h2>
            <p className="academy-section-subtitle">
              Quatre piliers de compétences développés tout au long du parcours académique,
              pour penser, structurer et diriger comme un véritable entrepreneur.
            </p>
          </div>

          <div className="academy-bento">
            {PLACEHOLDER_SKILLS.map((skill, i) => (
              <article className="academy-bento-card academy-bento-item" key={skill.title}>
                <div
                  className="academy-bento-bg"
                  style={{ backgroundImage: `url(${skill.image})` }}
                />
                <div className="academy-bento-overlay" />
                <span className="academy-bento-num">{String(i + 1).padStart(2, '0')}</span>
                <div className="academy-bento-content">
                  <span className="academy-bento-icon"><Icon size={20}>{skill.icon}</Icon></span>
                  <h3 className="academy-bento-title">{skill.title}</h3>
                  <p className="academy-bento-desc">{skill.desc}</p>
                </div>
              </article>
            ))}
          </div>

          <div className="academy-project-card">
            <div className="academy-project-card-content">
              <div className="academy-project-card-eyebrow">Projet final</div>
              <h3 className="academy-project-card-title">
                Un projet concret pour valider vos compétences
              </h3>
              <p className="academy-project-card-desc">
                Mettez en pratique l'ensemble des acquis sur un cas réel, structuré et évalué
                par nos mentors. Une mise en situation professionnelle qui prépare à la création
                ou au développement de votre entreprise.
              </p>
              <a className="academy-project-link" href="#" onClick={(e) => e.preventDefault()}>
                Découvrir le projet
                <Icon size={14}>{BADGE_ICONS.arrowRight}</Icon>
              </a>
            </div>
            <div
              className="academy-project-card-image"
              style={{
                backgroundImage:
                  'url(https://images.unsplash.com/photo-1556761175-b413da4baf72?w=1200&q=80&auto=format&fit=crop)',
              }}
            />
          </div>
        </div>
      </section>

      <section className="academy-proof">
        <div className="academy-proof-inner">
          <div className="academy-stats-row">
            {STATS.map((s) => (
              <div className="academy-stat" key={s.label}>
                <div className="academy-stat-value">{s.value}</div>
                <div className="academy-stat-label">{s.label}</div>
              </div>
            ))}
          </div>

          <div className="academy-section-header">
            <div className="academy-section-label">Témoignages</div>
            <h2 className="academy-section-title">Ils ont rejoint l'Academy</h2>
            <p className="academy-section-subtitle">
              Des entrepreneurs africains qui ont choisi de structurer, développer et faire
              grandir leur projet avec méthode.
            </p>
          </div>

          <div className="academy-testimonials-grid">
            {TESTIMONIALS.map((t) => (
              <article className="academy-testimonial" key={t.name}>
                <span className="academy-testimonial-quote-mark" aria-hidden="true">”</span>
                <div className="academy-testimonial-stars" aria-label="5 étoiles">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="m12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2Z" />
                  </svg>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="m12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2Z" />
                  </svg>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="m12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2Z" />
                  </svg>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="m12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2Z" />
                  </svg>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="m12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2Z" />
                  </svg>
                </div>
                <p className="academy-testimonial-text">{t.quote}</p>
                <div className="academy-testimonial-author">
                  <img className="academy-testimonial-avatar" src={t.avatar} alt="" loading="lazy" />
                  <div>
                    <div className="academy-testimonial-name">{t.name}</div>
                    <div className="academy-testimonial-role">{t.role}</div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="academy-faq">
        <div className="academy-faq-inner">
          <div className="academy-section-header">
            <div className="academy-section-label">Questions fréquentes</div>
            <h2 className="academy-section-title">Tout ce qu'il faut savoir</h2>
            <p className="academy-section-subtitle">
              Les réponses aux questions les plus posées sur la formation, la méthodologie
              et le déroulement du parcours.
            </p>
          </div>

          <div className="academy-faq-list">
            {FAQ_ITEMS.map((item, i) => (
              <div
                className={`academy-faq-item ${openFaq === i ? 'is-open' : ''}`}
                key={item.q}
              >
                <button
                  type="button"
                  className="academy-faq-question"
                  onClick={() => toggleFaq(i)}
                  aria-expanded={openFaq === i}
                >
                  <span>{item.q}</span>
                  <span className="academy-faq-toggle" aria-hidden="true">
                    <Icon size={16}>{openFaq === i ? BADGE_ICONS.minus : BADGE_ICONS.plus}</Icon>
                  </span>
                </button>
                <div className="academy-faq-answer">
                  <p>{item.a}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="academy-contact">
        <div className="academy-contact-inner">
          <div className="academy-section-header">
            <div className="academy-section-label">Contact</div>
            <h2 className="academy-section-title">Parlons de votre projet</h2>
            <p className="academy-section-subtitle">
              Une question sur la formation ou sur votre projet entrepreneurial ?
              Notre équipe vous répond directement.
            </p>
          </div>

          <div className="academy-contact-grid">
            <a className="academy-contact-card" href="tel:+2290148677317">
              <span className="academy-contact-arrow"><Icon size={16}>{BADGE_ICONS.arrowRight}</Icon></span>
              <span className="academy-contact-icon"><Icon size={20}>{BADGE_ICONS.phone}</Icon></span>
              <span className="academy-contact-label">Téléphone</span>
              <span className="academy-contact-value">+229 01 48 67 73 17</span>
              <span className="academy-contact-hint">Appel direct — du lundi au samedi</span>
            </a>

            <a className="academy-contact-card" href="mailto:lamaisondelentrepreneur0@gmail.com">
              <span className="academy-contact-arrow"><Icon size={16}>{BADGE_ICONS.arrowRight}</Icon></span>
              <span className="academy-contact-icon"><Icon size={20}>{BADGE_ICONS.mail}</Icon></span>
              <span className="academy-contact-label">E-mail</span>
              <span className="academy-contact-value">lamaisondelentrepreneur0@gmail.com</span>
              <span className="academy-contact-hint">Réponse sous 24 à 48 heures</span>
            </a>

            <a
              className="academy-contact-card"
              href="https://wa.me/2290148677317"
              target="_blank"
              rel="noopener noreferrer"
            >
              <span className="academy-contact-arrow"><Icon size={16}>{BADGE_ICONS.arrowRight}</Icon></span>
              <span className="academy-contact-icon"><Icon size={20}>{BADGE_ICONS.chat}</Icon></span>
              <span className="academy-contact-label">WhatsApp</span>
              <span className="academy-contact-value">Discutons maintenant</span>
              <span className="academy-contact-hint">Échange direct et personnalisé</span>
            </a>
          </div>
        </div>
      </section>

      <div className="academy-back-home">
        <a className="academy-back-home-btn" href="/">
          <Icon size={16}>{BADGE_ICONS.arrowLeft}</Icon>
          <Icon size={16}>{BADGE_ICONS.home}</Icon>
          <span>Retour à l'accueil</span>
        </a>
      </div>
    </div>
  )
}