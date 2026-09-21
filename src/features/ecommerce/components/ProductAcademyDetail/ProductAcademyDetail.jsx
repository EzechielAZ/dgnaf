import { useEffect, useRef, useState } from 'react'

const DEGREE_01_DATA = {
  code: 'DEGREE 01',
  title: "Comprendre l'entreprise et l'entrepreneuriat",
  moduleCount: 36,
  duration: '3 ans',
  yearsData: [
    {
      label: 'Année 1 — Penser et comprendre',
      range: 'M1–M12',
      modules: [
        { num: '01', title: 'Lexique stratégique pour penser et parler en entrepreneur', subtitle: "Acquérez le vocabulaire de base de l'entreprise" },
        { num: '02', title: "Le mindset de l'entrepreneur sérieux", subtitle: "Adoptez les attitudes et la discipline mentale d'un bâtisseur" },
        { num: '03', title: 'Développer un revenu mensuel pouvant aller jusqu\u2019à 500 000 FCFA grâce à AFRIGNITY Market', subtitle: 'Commencez à générer des revenus concrets dès les premiers mois' },
        { num: '04', title: "Comprendre l'entreprise : définition, rôle et raison d'être", subtitle: "Sachez ce qu'est une entreprise et pourquoi elle existe" },
        { num: '05', title: "L'entreprise comme système", subtitle: "Comprenez l'entreprise comme un ensemble de parties interdépendantes" },
        { num: '06', title: "L'architecture globale de l'entreprise et ses fonctions", subtitle: "Cartographiez les grandes fonctions d'une organisation" },
        { num: '07', title: 'Stratégique, tactique et opérationnel', subtitle: 'Distinguez les trois niveaux de décision dans une entreprise' },
        { num: '08', title: 'Organisation, organigramme et responsabilités', subtitle: 'Structurez les rôles et les responsabilités' },
        { num: '09', title: "Processus, procédures et flux de l'entreprise", subtitle: "Comprenez comment le travail circule dans l'entreprise" },
        { num: '10', title: "Les parties prenantes de l'entreprise", subtitle: "Identifiez tous les acteurs qui influencent l'entreprise" },
        { num: '11', title: 'Marché, clients, concurrence et création de valeur', subtitle: 'Comprenez son environnement économique' },
        { num: '12', title: "Le modèle économique et le modèle d'affaires (Business model & Business Plan)", subtitle: 'Comprenez comment une entreprise crée et capte de la valeur' },
      ],
    },
    {
      label: 'Année 2 — Créer et structurer',
      range: 'M13–M24',
      modules: [
        { num: '13', title: "De l'idée à l'opportunité entrepreneuriale", subtitle: 'Transformez une idée en opportunité réelle' },
        { num: '14', title: 'Besoins, problèmes, solutions et proposition de valeur', subtitle: 'Construisez une offre pertinente' },
        { num: '15', title: 'Étude de marché et validation du projet', subtitle: "Vérifiez la viabilité d'un projet avant de vous lancer" },
        { num: '16', title: 'Business plan et planification stratégique', subtitle: 'Formalisez un plan de création cohérent' },
        { num: '17', title: "Création juridique et structuration de l'entreprise", subtitle: 'Choisissez et créez la bonne structure juridique' },
        { num: '18', title: 'Droit des affaires et contrats fondamentaux', subtitle: "Comprenez les bases juridiques de l'activité économique" },
        { num: '19', title: "Gouvernance, associés, actionnaires et conseil d'administration", subtitle: 'Organisez le pouvoir de décision' },
        { num: '20', title: "Comptabilité : comprendre le langage financier de l'entreprise", subtitle: 'Lisez et comprenez les états financiers' },
        { num: '21', title: "Finance d'entreprise et gestion de trésorerie", subtitle: "Pilotez l'argent au quotidien" },
        { num: '22', title: 'Budget et contrôle de gestion', subtitle: 'Planifiez et suivez les dépenses de votre entreprise' },
        { num: '23', title: "Fiscalité de l'entreprise : principes fondamentaux", subtitle: 'Comprenez les obligations fiscales de base' },
        { num: '24', title: 'Ressources humaines, recrutement et management des équipes', subtitle: 'Constituez et gérez une équipe' },
      ],
    },
    {
      label: 'Année 3 — Vendre, financer et diriger',
      range: 'M25–M36',
      modules: [
        { num: '25', title: 'Marketing, communication et développement commercial', subtitle: "Se faire connaître et développer son activité" },
        { num: '26', title: 'Vente et techniques de négociation commerciale', subtitle: 'Convaincre et conclure des ventes' },
        { num: '27', title: 'Leadership et posture du dirigeant', subtitle: "Incarner le rôle de chef d'entreprise" },
        { num: '28', title: 'Prise de décision et résolution des problèmes', subtitle: "Décider efficacement en situation d'incertitude" },
        { num: '29', title: 'Financement, investisseurs et levée de fonds', subtitle: 'Comprendre les mécanismes de financement externe' },
        { num: '30', title: 'Actions, obligations et marchés financiers', subtitle: 'Comprendre les instruments financiers fondamentaux' },
        { num: '31', title: "Introduction à la bourse et à la valorisation d'entreprise", subtitle: 'Comprendre comment une entreprise est valorisée et cotée' },
        { num: '32', title: 'Capital-investissement et grands financements', subtitle: 'Comprendre le fonctionnement du private equity' },
        { num: '33', title: 'Opérations, production, achats et approvisionnement', subtitle: 'Organiser la chaîne de production' },
        { num: '34', title: "Systèmes d'information, données et intelligence artificielle", subtitle: "Utiliser la donnée et l'IA au service de l'entreprise" },
        { num: '35', title: 'Cybersécurité et gestion des risques numériques', subtitle: "Protéger l'entreprise des risques numériques" },
        { num: '36', title: 'Innovation, créativité et transformation technologique', subtitle: 'Innover et intégrer les nouvelles technologies' },
      ],
    },
  ],
}

const DEGREES_DATA = [
  {
    code: 'DEGREE 02',
    title: "Maîtriser l'entreprise et dominer le marché national",
    moduleCount: 24,
    duration: '2 ans',
    yearsData: [
      {
        label: 'Année 4 — Structurer la croissance',
        range: 'M37–M48',
        modules: [
          { num: '37', title: "Diagnostic stratégique de l'entreprise", subtitle: "Savoir évaluer la situation réelle de son entreprise" },
          { num: '38', title: 'Positionnement et avantage concurrentiel', subtitle: 'Savoir se différencier durablement' },
          { num: '39', title: 'Stratégie commerciale et conquête du marché', subtitle: 'Savoir construire une stratégie de conquête' },
          { num: '40', title: 'Systèmes de vente et performance commerciale', subtitle: 'Structurer une force de vente performante' },
          { num: '41', title: 'Management par objectifs et performance', subtitle: 'Piloter une équipe par les résultats' },
          { num: '42', title: 'Tableaux de bord et indicateurs clés', subtitle: 'Suivre les bons indicateurs' },
          { num: '43', title: "Optimisation des processus et productivité", subtitle: "Savoir améliorer l'efficacité opérationnelle" },
          { num: '44', title: 'Culture organisationnelle et développement des talents', subtitle: "Savoir construire une culture d'entreprise forte" },
          { num: '45', title: 'Gestion avancée de la trésorerie et du financement', subtitle: "Savoir sécuriser la santé financière de l'entreprise" },
          { num: '46', title: "Stratégie d'investissement et allocation du capital", subtitle: 'Savoir décider où investir les ressources disponibles' },
          { num: '47', title: 'Fusions-acquisitions : principes et mécanismes fondamentaux', subtitle: "Comprendre les bases du rachat et de la fusion d'entreprises" },
          { num: '48', title: "Croissance, diversification et développement de l'entreprise", subtitle: 'Choisir ses axes de croissance' },
        ],
      },
      {
        label: 'Année 5 — Dominer durablement son marché national',
        range: 'M49–M60',
        modules: [
          { num: '49', title: 'Stratégie de croissance nationale', subtitle: "Comment déployer une stratégie de croissance à l'échelle du pays" },
          { num: '50', title: 'Expansion géographique et implantation', subtitle: "Comment s'implanter dans de nouvelles zones" },
          { num: '51', title: 'Marque, réputation et capital de confiance', subtitle: 'Comment construire une marque forte' },
          { num: '52', title: 'Fidélisation et gestion stratégique des clients', subtitle: 'Comment retenir et valoriser sa clientèle' },
          { num: '53', title: 'Partenariats stratégiques et alliances', subtitle: 'Comment construire des alliances utiles' },
          { num: '54', title: "Achats, fournisseurs et chaîne d'approvisionnement", subtitle: 'Comment sécuriser sa chaîne de valeur' },
          { num: '55', title: 'Management de la qualité et excellence opérationnelle', subtitle: "Comment garantir un haut niveau de qualité" },
          { num: '56', title: 'Audit, conformité et maîtrise des risques', subtitle: "Comment contrôler et sécuriser l'entreprise" },
          { num: '57', title: "Gestion des crises et restructuration d'entreprise", subtitle: 'Comment faire face aux difficultés et se redresser' },
          { num: '58', title: 'Pérennité, transmission et vision du dirigeant', subtitle: "Comment penser la durabilité de l'entreprise" },
          { num: '59', title: 'Intelligence économique et veille concurrentielle', subtitle: "Comment anticiper les évolutions du marché" },
          { num: '60', title: 'Comment construire une entreprise nationale durable et dominante', subtitle: '' },
        ],
      },
    ],
  },
  {
    code: 'DEGREE 03',
    title: "Étendre son entreprise à l'échelle africaine",
    moduleCount: 24,
    duration: '2 ans',
    yearsData: [
      {
        label: "Année 6 — Préparer l'expansion",
        range: 'M61–M72',
        modules: [
          { num: '61', title: "Penser l'entreprise à l'échelle régionale", subtitle: "Changer d'échelle de réflexion" },
          { num: '62', title: 'Analyse comparative des marchés africains', subtitle: 'Comparer les opportunités par pays' },
          { num: '63', title: "Sélection des marchés d'expansion", subtitle: 'Comment choisir où se développer en priorité' },
          { num: '64', title: "Adaptation du modèle économique à différents marchés", subtitle: 'Comment ajuster son offre à chaque contexte' },
          { num: '65', title: "Stratégie d'entrée sur un marché étranger", subtitle: 'Comment réussir son implantation initiale' },
          { num: '66', title: 'Études interculturelles et management multiculturel', subtitle: 'Comment manager au-delà des frontières culturelles' },
          { num: '67', title: 'Commerce régional et intégration économique africaine', subtitle: 'Comment tirer parti des accords commerciaux africains' },
          { num: '68', title: "Logistique et chaînes d'approvisionnement régionales", subtitle: 'Comment organiser la circulation des biens entre pays' },
          { num: '69', title: "Partenariats et réseaux d'affaires africains", subtitle: 'Comment construire un réseau panafricain' },
          { num: '70', title: "Financement de l'expansion régionale", subtitle: "Comment mobiliser les capitaux nécessaires à l'expansion" },
          { num: '71', title: 'Gestion des risques pays et risques géopolitiques', subtitle: "Comment anticiper l'instabilité régionale" },
          { num: '72', title: "Conception d'un plan d'expansion régionale", subtitle: "Comment formaliser une stratégie d'expansion complète" },
        ],
      },
      {
        label: 'Année 7 — Piloter un groupe régional',
        range: 'M73–M84',
        modules: [
          { num: '73', title: 'Création et gestion de filiales africaines', subtitle: 'Comment structurer ses implantations locales' },
          { num: '74', title: "Gouvernance d'un groupe régional", subtitle: "Comment organiser le pouvoir à l'échelle du groupe" },
          { num: '75', title: 'Centralisation, décentralisation et autonomie des filiales', subtitle: 'Répartir les décisions dans le groupe' },
          { num: '76', title: "Pilotage financier d'un groupe régional", subtitle: 'Comment consolider et piloter les finances du groupe' },
          { num: '77', title: "Gestion des talents à l'échelle régionale", subtitle: 'Comment manager des équipes dans plusieurs pays' },
          { num: '78', title: 'Marketing et marque panafricaine', subtitle: 'Comment construire une marque reconnue dans toute la région' },
          { num: '79', title: 'Stratégie digitale régionale', subtitle: 'Déployer une présence numérique régionale' },
          { num: '80', title: 'Innovation et adaptation locale', subtitle: 'Comment innover tout en restant pertinent localement' },
          { num: '81', title: 'Fusions-acquisitions et joint-ventures en Afrique', subtitle: "Comment croître par le rachat ou l'association en contexte africain" },
          { num: '82', title: "Intelligence économique appliquée à l'Afrique", subtitle: 'Comment anticiper les opportunités du continent' },
          { num: '83', title: "Leadership multiculturel et diplomatie d'affaires", subtitle: "Comment diriger et représenter son groupe à l'échelle régionale" },
          { num: '84', title: 'Construire un groupe panafricain solide', subtitle: 'Synthèse et consolidation du Degree 3' },
        ],
      },
    ],
  },
  {
    code: 'DEGREE 04',
    title: 'Dominer le marché mondial',
    moduleCount: 36,
    duration: '3 ans',
    yearsData: [
      {
        label: 'Année 8 — Stratégie continentale et internationale',
        range: 'M85–M96',
        modules: [
          { num: '85', title: 'Vision stratégique continentale et internationale', subtitle: "Penser son organisation à l'échelle mondiale" },
          { num: '86', title: 'Géopolitique économique et intelligence mondiale', subtitle: 'Comprendre les grands équilibres économiques mondiaux' },
          { num: '87', title: 'Analyse des marchés internationaux', subtitle: "Comment évaluer les opportunités hors d'Afrique" },
          { num: '88', title: "Stratégies d'internationalisation", subtitle: "Comment choisir sa méthode d'entrée à l'international" },
          { num: '89', title: 'Implantation sur les marchés mondiaux', subtitle: "Comment s'installer durablement à l'étranger" },
          { num: '90', title: 'Commerce international', subtitle: 'Maîtriser les mécanismes des échanges internationaux' },
          { num: '91', title: 'Finance internationale', subtitle: "Gérer les flux financiers à l'échelle mondiale" },
          { num: '92', title: 'Change, monnaies et risques financiers internationaux', subtitle: 'Gérer le risque de change' },
          { num: '93', title: 'Fiscalité internationale et structuration des groupes', subtitle: "Comment optimiser la structure fiscale d'un groupe mondial" },
          { num: '94', title: 'Droit des affaires internationales', subtitle: 'Sécuriser juridiquement ses opérations mondiales' },
          { num: '95', title: 'Management interculturel avancé', subtitle: 'Comment diriger des équipes globales et diverses' },
          { num: '96', title: 'Construire une stratégie mondiale', subtitle: "Synthèse stratégique de l'Année 8" },
        ],
      },
      {
        label: 'Année 9 — Diriger des organisations complexes',
        range: 'M97–M108',
        modules: [
          { num: '97', title: 'Gouvernance des grands groupes', subtitle: "Comment organiser la gouvernance d'une multinationale" },
          { num: '98', title: "Conseil d'administration et gouvernance internationale", subtitle: "Comment structurer un conseil à l'échelle mondiale" },
          { num: '99', title: 'Leadership exécutif de haut niveau', subtitle: "Diriger comme un dirigeant de grand groupe" },
          { num: '100', title: 'Architecture organisationnelle des multinationales', subtitle: "Concevoir l'organisation d'un grand groupe" },
          { num: '101', title: 'Management des grandes transformations', subtitle: 'Comment piloter le changement à grande échelle' },
          { num: '102', title: 'Fusions-acquisitions internationales', subtitle: "Comment réaliser des opérations de M&A à l'échelle mondiale" },
          { num: '103', title: 'Private equity et grands financements internationaux', subtitle: 'Comment mobiliser des capitaux internationaux majeurs' },
          { num: '104', title: 'Introduction en bourse et création de valeur actionnariale', subtitle: 'Comment conduire une entrée en bourse' },
          { num: '105', title: 'Gestion internationale des risques', subtitle: "Comment maîtriser les risques d'une organisation mondiale" },
          { num: '106', title: 'Cybersécurité et résilience des grandes organisations', subtitle: 'Comment protéger une organisation complexe' },
          { num: '107', title: 'Innovation de rupture et technologies émergentes', subtitle: 'Comment anticiper les ruptures technologiques' },
          { num: '108', title: 'Intelligence artificielle et transformation des multinationales', subtitle: "Comment déployer l'IA à l'échelle d'un grand groupe" },
        ],
      },
      {
        label: 'Année 10 — Construire des organisations durables',
        range: 'M109–M120',
        modules: [
          { num: '109', title: 'Stratégies de domination et de différenciation à long terme', subtitle: 'Comment pérenniser son avantage concurrentiel mondial' },
          { num: '110', title: "Création et gestion d'écosystèmes économiques", subtitle: 'Comment construire un écosystème autour de son organisation' },
          { num: '111', title: 'Plateformes, réseaux et modèles économiques à grande échelle', subtitle: 'Comment déployer des modèles économiques de plateforme' },
          { num: '112', title: 'Constitution et gestion de conglomérats', subtitle: 'Diriger plusieurs entreprises liées' },
          { num: '113', title: 'Stratégies de transmission et de pérennité mondiale', subtitle: "Assurer la continuité de l'organisation" },
          { num: '114', title: 'Responsabilité économique, sociale et environnementale', subtitle: 'Intégrer une responsabilité globale' },
          { num: '115', title: 'Éthique, intégrité et responsabilité du dirigeant', subtitle: 'Comment diriger avec exemplarité' },
          { num: '116', title: "Influence économique et diplomatie d'affaires", subtitle: "Peser sur la scène économique mondiale" },
          { num: '117', title: 'Création de valeur pour les actionnaires et parties prenantes', subtitle: 'Concilier performance et intérêts de toutes les parties' },
          { num: '118', title: 'Gestion des crises systémiques et résilience mondiale', subtitle: 'Faire face aux crises majeures' },
          { num: '119', title: "Conception d'une organisation africaine à rayonnement international", subtitle: "Synthèse finale de l'ambition du programme" },
          { num: '120', title: 'Grand Projet : concevoir, construire et diriger une entreprise internationale', subtitle: "Projet final intégrant l'ensemble des compétences acquises" },
        ],
      },
    ],
  },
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
  { value: '120', label: 'Modules structurés' },
  { value: '30', label: 'Places par pays' },
  { value: '10', label: 'Années de parcours' },
]

const TESTIMONIALS = [
  {
    name: 'Aïcha Dossou',
    role: 'Fondatrice — AgriTech, Bénin',
    quote: "L'Academy m'a donné bien plus que des cours : une méthode, une discipline et une vision claire. J'ai structuré mon projet agricole et lancé ma première production en six mois.",
    avatar: 'https://api.dicebear.com/9.x/initials/svg?seed=Aïcha%20Dossou&backgroundType=gradientLinear',
  },
  {
    name: 'Ivonne QUENUM',
    role: 'CEO — MeshUP2, Abomey-Calavi',
    quote: "Le parcours est exigeant mais remarquablement structuré. Chaque module m'a rapproché de mon objectif avec MeshUP2: bâtir une entreprise solide, rentable et pensée pour durer.",
    avatar: 'https://api.dicebear.com/9.x/initials/svg?seed=Ivonne%20QUENUM&backgroundType=gradientLinear',
  },
  {
    name: 'Sylvestre AMOUSSOU',
    role: 'Directeur — Studio Créatif, Cotonou',
    quote: "L'accompagnement stratégique change tout. On ne se sent jamais seul face aux décisions difficiles. C'est une véritable école de dirigeants, pas juste une formation.",
    avatar: 'https://api.dicebear.com/9.x/initials/svg?seed=Sylvestre%20AMOUSSOU&backgroundType=gradientLinear',
  },
]

const FAQ_ITEMS = [
  {
    q: 'Comment se déroule le processus d\u2019admission ?',
    a: "L'admission se fait en plusieurs étapes : vous soumettez votre candidature et vous réglez les frais d'inscription.Vous recevez le premier cours et disposez d'un mois pour l'étudier. A l'issue de cette période, vous passez un test de sélection. Si vos résultats sont satisfaisants, votre admission est officiellement validée et vous intégrez la cohorte. En cas de non-sélection, vos frais d'inscription vous sont intégralement remboursés.",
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
    a: "Le parcours académique complet s'étend sur dix ans et se structure en quatre Degrees progressifs : fondations, consolidation naturelle, expansion régionale, puis envergure continentale. Dès le troisième mois, vous accédez à AFRIGNITY Market, qui vous permet de vendre vos produits  travers l'Afrique et de commencer à générer vos premiers revenus, avec un potentiel pouvant atteindre 500 000 FCFA par mois selon vos résultats. Vous n'attendez pas jusqu'à la fin du parcours pour entreprendre : vous apprenez en entreprenant",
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
  chevronDown: (
    <path d="m6 9 6 6 6-6" />
  ),
  warning: (
    <path d="M12 9v4m0 4h.01M10.3 3.3 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.3a2 2 0 0 0-3.4 0Z" />
  ),
  users: (
    <>
      <path d="M17 21v-2a4 4 0 0 0-3-3.87M7 21v-2a4 4 0 0 1 3-3.87" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </>
  ),
}

/* ────────────────────────────────────────────────
   Cohortes d'apprenants (persistées dans le navigateur)
   ──────────────────────────────────────────────── */
const COHORT_STORAGE_KEY = 'mes_academy_cohort_counts_v1'

const COHORT_CONFIG = {
  'DEGREE 01': { initialRange: [462, 484], growRange: [0, 2], max: 499 },
  'DEGREE 02': { initialRange: [172, 194], growRange: [0, 1], max: 218 },
  'DEGREE 03': { initialRange: [ 58,  76], growRange: [0, 0], max:  82 },
  'DEGREE 04': { initialRange: [ 19,  29], growRange: [0, 0], max:  34 },
}

const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min

function seedCohortCounts() {
  const out = {}
  for (const [code, conf] of Object.entries(COHORT_CONFIG)) {
    out[code] = randInt(conf.initialRange[0], conf.initialRange[1])
  }
  return out
}

function loadCohortCounts() {
  if (typeof window === 'undefined') return seedCohortCounts()

  try {
    const raw = window.localStorage.getItem(COHORT_STORAGE_KEY)
    if (!raw) {
      const seeded = seedCohortCounts()
      window.localStorage.setItem(COHORT_STORAGE_KEY, JSON.stringify(seeded))
      return seeded
    }
    const parsed = JSON.parse(raw)
    const next = {}
    for (const [code, conf] of Object.entries(COHORT_CONFIG)) {
      let val = Number(parsed?.[code])
      if (!Number.isFinite(val)) {
        val = randInt(conf.initialRange[0], conf.initialRange[1])
      } else {
        const [gMin, gMax] = conf.growRange
        if (gMax > 0) {
          val = Math.min(conf.max, val + randInt(gMin, gMax))
        } else {
          val = Math.min(conf.max, val)
        }
      }
      next[code] = val
    }
    window.localStorage.setItem(COHORT_STORAGE_KEY, JSON.stringify(next))
    return next
  } catch {
    return seedCohortCounts()
  }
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
  const [openDegree, setOpenDegree] = useState(null)
  const [cohortCounts] = useState(() => loadCohortCounts())
  const formattedPrice = new Intl.NumberFormat('fr-FR').format(product.prix_vente)
  const numberFmt = new Intl.NumberFormat('fr-FR')

  const scrollToProgram = () => {
    document.getElementById('academy-program')?.scrollIntoView({ behavior: 'smooth' })
  }

  const toggleFaq = (i) => setOpenFaq((prev) => (prev === i ? -1 : i))
  const toggleDegree = (code) =>
    setOpenDegree((prev) => (prev === code ? null : code))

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
          display: block;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.08em;
          color: rgba(255,255,255,0.45);
        }
        .academy-degree-card-title {
          display: block;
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
          width: 24px;
          flex-shrink: 0;
        }
        .academy-module-chevron { color: rgba(16,11,28,0.25); flex-shrink: 0; }

        /* ── Cohort badge (apprenants inscrits) ── */
        .academy-cohort-dot {
          display: inline-block;
          width: 7px; height: 7px;
          border-radius: 50%;
          background: #16A34A;
          box-shadow: 0 0 0 3px rgba(22,163,74,0.18);
          animation: academyCohortPulse 2.4s ease-in-out infinite;
          flex-shrink: 0;
        }
        @keyframes academyCohortPulse {
          0%, 100% { box-shadow: 0 0 0 3px rgba(22,163,74,0.18); }
          50%      { box-shadow: 0 0 0 6px rgba(22,163,74,0.05); }
        }

        /* Small pill (used inside collapsible toggle headers) */
        .academy-cohort-pill {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          margin-top: 8px;
          padding: 5px 11px 5px 9px;
          background: rgba(22,163,74,0.08);
          border: 1px solid rgba(22,163,74,0.22);
          border-radius: 999px;
          font-size: 11px;
          font-weight: 700;
          color: #0F7A3A;
          line-height: 1;
          letter-spacing: -0.005em;
          width: fit-content;
        }
        .academy-cohort-pill strong {
          font-weight: 800;
          color: #0B5E2C;
        }

        /* Banner (used at bottom of Degree 01, always visible) */
        .academy-cohort-banner {
          display: inline-flex;
          align-items: center;
          gap: 12px;
          margin-top: 26px;
          padding: 12px 20px;
          background: linear-gradient(135deg, rgba(22,163,74,0.08) 0%, rgba(22,163,74,0.02) 100%);
          border: 1px solid rgba(22,163,74,0.24);
          border-radius: 999px;
          font-size: 12.5px;
          line-height: 1.3;
          color: rgba(16,11,28,0.75);
        }
        .academy-cohort-banner strong {
          font-weight: 800;
          color: #100B1C;
        }
        .academy-cohort-banner .academy-cohort-dot {
          width: 8px; height: 8px;
        }

        @media (prefers-reduced-motion: reduce) {
          .academy-cohort-dot { animation: none; }
        }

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

        /* ── DEGREES COLLAPSIBLES (02 à 04) ── */
        .academy-degree-collapsible {
          border-top: 1px solid rgba(16,11,28,0.08);
          margin-top: 4px;
        }
        .academy-degree-toggle {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          padding: 22px 4px;
          background: transparent;
          border: none;
          font-family: inherit;
          cursor: pointer;
          text-align: left;
        }
        .academy-degree-toggle-left {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 5px;
          min-width: 0;
          flex: 1;
        }
        .academy-degree-toggle-code {
          display: block;
          font-size: 10.5px;
          font-weight: 800;
          letter-spacing: 0.14em;
          color: #7C4DEA;
          line-height: 1;
        }
        .academy-degree-toggle-title {
          display: block;
          font-size: 15px;
          font-weight: 700;
          color: #100B1C;
          letter-spacing: -0.005em;
          line-height: 1.3;
          transition: color 0.2s ease;
        }
        .academy-degree-toggle:hover .academy-degree-toggle-title { color: #4A2FC0; }
        .academy-degree-toggle-right {
          display: flex;
          align-items: center;
          gap: 16px;
          flex-shrink: 0;
        }
        .academy-degree-toggle-meta {
          font-size: 11.5px;
          color: rgba(16,11,28,0.5);
          font-weight: 500;
        }
        .academy-degree-toggle-chevron {
          width: 32px; height: 32px;
          border-radius: 50%;
          background: rgba(124,77,234,0.08);
          border: 1px solid rgba(124,77,234,0.22);
          color: #7C4DEA;
          display: flex; align-items: center; justify-content: center;
          flex-shrink: 0;
          transition: transform 0.35s cubic-bezier(0.22,1,0.36,1),
                      background 0.25s ease, color 0.25s ease, border-color 0.25s ease;
        }
        .academy-degree-collapsible.is-open .academy-degree-toggle-chevron {
          transform: rotate(180deg);
          background: linear-gradient(135deg, #7C4DEA 0%, #4A2FC0 100%);
          color: #fff;
          border-color: rgba(184,156,255,0.6);
        }
        .academy-degree-content {
          display: grid;
          grid-template-rows: 0fr;
          transition: grid-template-rows 0.45s cubic-bezier(0.22,1,0.36,1);
        }
        .academy-degree-collapsible.is-open .academy-degree-content {
          grid-template-rows: 1fr;
        }
        .academy-degree-content-inner {
          overflow: hidden;
          min-height: 0;
        }
        .academy-degree-content-pad {
          padding: 8px 0 56px;
        }

        /* Warning band */
        .academy-degree-warning {
          display: flex;
          align-items: flex-start;
          gap: 14px;
          padding: 16px 20px;
          margin-bottom: 32px;
          background: linear-gradient(135deg, rgba(245,181,68,0.12) 0%, rgba(245,181,68,0.04) 100%);
          border: 1px solid rgba(245,181,68,0.38);
          border-radius: 12px;
          font-size: 12.5px;
          line-height: 1.6;
        }
        .academy-degree-warning-icon {
          flex-shrink: 0;
          width: 26px; height: 26px;
          border-radius: 50%;
          background: rgba(245,181,68,0.22);
          color: #B87A0B;
          display: flex; align-items: center; justify-content: center;
        }
        .academy-degree-warning-text {
          color: rgba(16,11,28,0.75);
        }
        .academy-degree-warning-text strong {
          font-weight: 800;
          color: #100B1C;
        }

        /* Year blocks inside module list */
        .academy-year-block + .academy-year-block { margin-top: 32px; }
        .academy-year-label {
          display: flex;
          align-items: baseline;
          gap: 10px;
          flex-wrap: wrap;
          font-size: 12.5px;
          font-weight: 800;
          color: #100B1C;
          letter-spacing: -0.005em;
          margin-bottom: 10px;
          padding-bottom: 8px;
          border-bottom: 1px solid rgba(16,11,28,0.1);
        }
        .academy-year-range {
          font-size: 10.5px;
          font-weight: 700;
          letter-spacing: 0.1em;
          color: #7C4DEA;
          text-transform: uppercase;
        }
        .academy-module-title { color: #100B1C; font-weight: 600; }
        .academy-module-subtitle { color: rgba(16,11,28,0.5); font-weight: 400; }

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

          .academy-degree-toggle { padding: 18px 0; }
          .academy-degree-toggle-title { font-size: 13.5px; }
          .academy-degree-toggle-meta { display: none; }
          .academy-degree-content-pad { padding: 4px 0 40px; }

          .academy-cohort-banner { font-size: 12px; padding: 11px 16px; }
        }
        @media (max-width: 560px) {
          .academy-meta-row { gap: 18px; }
          .academy-timeline-stage .label { display: none; }
          .academy-eyebrow { font-size: 9px; white-space: normal; }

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

          .academy-degree-toggle-title { font-size: 12.5px; }
          .academy-degree-toggle-code { font-size: 10px; }

          .academy-cohort-banner { font-size: 11.5px; padding: 10px 14px; gap: 9px; }
          .academy-cohort-pill { font-size: 10px; padding: 4px 9px 4px 8px; }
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
              {product.description_courte_ ||
                'Maîtrisez l\'art de bâtir des entreprises perfomantes'}
            </p>

            <div className="academy-meta-row">
              <div className="academy-meta-item">
                <span className="academy-meta-icon"><Icon>{BADGE_ICONS.modules}</Icon></span>
                <span className="academy-meta-text">
                  <span className="academy-meta-value">120 modules</span><br />
                  <span className="academy-meta-label">Le programme</span>
                </span>
              </div>
              <div className="academy-meta-item">
                <span className="academy-meta-icon"><Icon>{BADGE_ICONS.duration}</Icon></span>
                <span className="academy-meta-text">
                  <span className="academy-meta-value">10 ans</span><br />
                  <span className="academy-meta-label">Progression complète</span>
                </span>
              </div>
              <div className="academy-meta-item">
                <span className="academy-meta-icon"><Icon>{BADGE_ICONS.certificate}</Icon></span>
                <span className="academy-meta-text">
                  <span className="academy-meta-value">Certification</span><br />
                  <span className="academy-meta-label">MES</span>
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
                  {buying ? 'Chargement…' : 'Postuler à la formation'} <span aria-hidden="true">→</span>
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
            La formation en gestion d'entreprise proposée par <i><strong>Maison de l'entrepreneur sérieux</strong></i> est conçue pour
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

          {/* ── DEGREE 01 (toujours visible) ── */}
          <div className="academy-module-block">
            <div className="academy-degree-card">
              <div>
                <div className="academy-degree-card-top">{DEGREE_01_DATA.code}</div>
                <div className="academy-degree-card-title">{DEGREE_01_DATA.title}</div>
              </div>
              <div className="academy-degree-card-meta">
                <div className="academy-degree-card-meta-item">
                  <Icon size={14}>{BADGE_ICONS.modules}</Icon> {DEGREE_01_DATA.moduleCount} modules
                </div>
                <div className="academy-degree-card-meta-item">
                  <Icon size={14}>{BADGE_ICONS.duration}</Icon> {DEGREE_01_DATA.duration}
                </div>
                <div className="academy-degree-card-meta-item">
                  <Icon size={14}>{BADGE_ICONS.certificate}</Icon> Certification
                </div>
              </div>
            </div>

            <div>
              <div className="academy-module-list-label">
                Les {DEGREE_01_DATA.moduleCount} modules du {DEGREE_01_DATA.code}
              </div>

              {DEGREE_01_DATA.yearsData.map((year) => (
                <div className="academy-year-block" key={year.label}>
                  <div className="academy-year-label">
                    <span>{year.label}</span>
                    <span className="academy-year-range">{year.range}</span>
                  </div>
                  <div className="academy-module-grid">
                    {year.modules.map((m) => (
                      <div className="academy-module-row" key={m.num}>
                        <div className="academy-module-row-left">
                          <span className="academy-module-num">{m.num}</span>
                          <span>
                            <span className="academy-module-title">{m.title}</span>
                            {m.subtitle && (
                              <span className="academy-module-subtitle"> — {m.subtitle}</span>
                            )}
                          </span>
                        </div>
                        <span className="academy-module-chevron" aria-hidden="true">›</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}

              <div className="academy-cohort-banner">
                <span className="academy-cohort-dot" aria-hidden="true" />
                <span>
                  <strong>{numberFmt.format(cohortCounts['DEGREE 01'])} apprenants</strong>{' '}
                  suivent actuellement ce Degree
                </span>
              </div>
            </div>
          </div>

          {/* ── DEGREES 02 à 04 (accordéon) ── */}
          {DEGREES_DATA.map((degree) => {
            const isOpen = openDegree === degree.code
            const cohort = cohortCounts[degree.code]
            return (
              <div
                key={degree.code}
                className={`academy-degree-collapsible ${isOpen ? 'is-open' : ''}`}
              >
                <button
                  type="button"
                  className="academy-degree-toggle"
                  onClick={() => toggleDegree(degree.code)}
                  aria-expanded={isOpen}
                >
                  <span className="academy-degree-toggle-left">
                    <span className="academy-degree-toggle-code">{degree.code}</span>
                    <span className="academy-degree-toggle-title">{degree.title}</span>
                    {cohort ? (
                      <span className="academy-cohort-pill">
                        <span className="academy-cohort-dot" aria-hidden="true" />
                        <strong>{numberFmt.format(cohort)}</strong>&nbsp;apprenants
                      </span>
                    ) : null}
                  </span>
                  <span className="academy-degree-toggle-right">
                    <span className="academy-degree-toggle-meta">
                      {degree.moduleCount} modules · {degree.duration}
                    </span>
                    <span className="academy-degree-toggle-chevron" aria-hidden="true">
                      <Icon size={16}>{BADGE_ICONS.chevronDown}</Icon>
                    </span>
                  </span>
                </button>

                <div className="academy-degree-content">
                  <div className="academy-degree-content-inner">
                    <div className="academy-degree-content-pad">
                      <div className="academy-degree-warning">
                        <span className="academy-degree-warning-icon">
                          <Icon size={14}>{BADGE_ICONS.warning}</Icon>
                        </span>
                        <span className="academy-degree-warning-text">
                          <strong>Prérequis obligatoire.</strong> Avant de passer à ce Degree,
                          vous devez avoir <strong>validé successivement tous les Degrees précédents</strong>.
                          L'accès à ce niveau est conditionné à la réussite complète du parcours antérieur.
                        </span>
                      </div>

                      <div className="academy-module-block">
                        <div className="academy-degree-card">
                          <div>
                            <div className="academy-degree-card-top">{degree.code}</div>
                            <div className="academy-degree-card-title">{degree.title}</div>
                          </div>
                          <div className="academy-degree-card-meta">
                            <div className="academy-degree-card-meta-item">
                              <Icon size={14}>{BADGE_ICONS.modules}</Icon> {degree.moduleCount} modules
                            </div>
                            <div className="academy-degree-card-meta-item">
                              <Icon size={14}>{BADGE_ICONS.duration}</Icon> {degree.duration}
                            </div>
                            <div className="academy-degree-card-meta-item">
                              <Icon size={14}>{BADGE_ICONS.certificate}</Icon> Certification
                            </div>
                          </div>
                        </div>

                        <div>
                          <div className="academy-module-list-label">
                            Les {degree.moduleCount} modules du {degree.code}
                          </div>

                          {degree.yearsData.map((year) => (
                            <div className="academy-year-block" key={year.label}>
                              <div className="academy-year-label">
                                <span>{year.label}</span>
                                <span className="academy-year-range">{year.range}</span>
                              </div>
                              <div className="academy-module-grid">
                                {year.modules.map((m) => (
                                  <div className="academy-module-row" key={m.num}>
                                    <div className="academy-module-row-left">
                                      <span className="academy-module-num">{m.num}</span>
                                      <span>
                                        <span className="academy-module-title">{m.title}</span>
                                        {m.subtitle && (
                                          <span className="academy-module-subtitle"> — {m.subtitle}</span>
                                        )}
                                      </span>
                                    </div>
                                    <span className="academy-module-chevron" aria-hidden="true">›</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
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