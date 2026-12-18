import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import useStoreStats from '../hooks/useStoreStats'
import usePublicShops from '../hooks/usePublicShops'
import useStoreProducts from '../hooks/useStoreProducts'
import ShopCard from '../components/ShopCard'
import StoreProductCard from '../components/StoreProductCard'
import theme from '../styles/theme.module.css'
import '../styles/StoreHomeLanding.css'

const CREATE_PATH = '/vendeur/creer'
const PAYMENT_METHODS = ['MTN MoMo', 'Moov Money', 'Wave', 'Orange Money', 'WhatsApp']
const STATUS_LABELS = ['Nouvelle', 'En préparation', 'Livrée']

const DEMO_ORDERS = [
  { id: 1, name: 'Aïcha K.', item: '2 pagnes wax', amount: 25000, status: 2 },
  { id: 2, name: 'Koffi D.', item: 'Beurre de karité x3', amount: 9000, status: 1 },
  { id: 3, name: 'Fatou S.', item: 'Sac en raphia', amount: 13500, status: 0 },
]
const DEMO_NEW_ORDER = { id: 4, name: 'Yao M.', item: 'Pack 3 savons', amount: 7500, status: 0, isNew: true }

const PLANS = [
  {
    name: 'Gratuit',
    price: 0,
    sub: 'Pour lancer ta première vente',
    features: ['1 boutique, 20 produits', 'Lien WhatsApp', 'Suivi des commandes'],
    cta: 'Commencer',
  },
  {
    name: 'Pro',
    price: 5000,
    tag: 'Recommandé',
    features: ['Produits illimités', 'Paiements Mobile Money', 'Alertes de stock', 'Reçus et statistiques'],
    cta: 'Choisir Pro',
  },
  {
    name: 'Business',
    price: 15000,
    features: ['Plusieurs boutiques', 'Équipe et rôles', 'Nom de domaine perso', 'Support prioritaire'],
    cta: 'Choisir Business',
  },
]

const fmt = (n) => n.toLocaleString('fr-FR')

/* ---------- Arrondi "nice" : < 50 → 50, < 100 → 100, < 200 → 200, < 500 → 500… ---------- */
function roundUpNice(n) {
  if (!n || n <= 0) return 50
  if (n <= 50) return 50
  if (n <= 100) return 100
  if (n <= 200) return 200
  if (n <= 500) return 500
  if (n <= 1000) return 1000
  if (n <= 2000) return 2000
  if (n <= 5000) return 5000
  if (n <= 10000) return 10000
  return Math.ceil(n / 1000) * 1000
}

/* ---------- Aperçu interactif du tableau de bord vendeur ---------- */
function OrdersDemo() {
  const [orders, setOrders] = useState(DEMO_ORDERS)

  useEffect(() => {
    const timer = setTimeout(() => {
      setOrders((prev) => (prev.some((o) => o.id === DEMO_NEW_ORDER.id) ? prev : [DEMO_NEW_ORDER, ...prev]))
    }, 1900)
    return () => clearTimeout(timer)
  }, [])

  const advance = (id) =>
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status: (o.status + 1) % 3 } : o)))

  const total = orders.reduce((sum, o) => sum + o.amount, 0)

  return (
    <div className="afh-phone afh-dash" role="group" aria-label="Aperçu du tableau de bord des commandes">
      <div className="afh-ph-top">
        <b>Commandes</b>
        <div className="afh-dot">K</div>
      </div>
      <div className="afh-kpi">
        <div>
          <small>Aujourd'hui</small>
          <strong>{orders.length} commandes</strong>
        </div>
        <div>
          <small>Encaissé</small>
          <strong>{fmt(total)} F</strong>
        </div>
      </div>
      <div className="afh-feed">
        {orders.map((o) => (
          <div key={o.id} className={o.isNew ? 'afh-order afh-new' : 'afh-order'}>
            <b>{o.name}</b>
            <b className="afh-amt">{fmt(o.amount)} F</b>
            <span className="afh-it">{o.item}</span>
            <button
              type="button"
              className="afh-st"
              data-s={o.status}
              onClick={() => advance(o.id)}
              aria-label={`Statut : ${STATUS_LABELS[o.status]}. Toucher pour changer.`}
            >
              <span>{STATUS_LABELS[o.status]}</span>
              <span aria-hidden="true">›</span>
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}

/* ---------- Hero ---------- */
function Hero({ heroRef }) {
  return (
    <header className="afh-hero" ref={heroRef}>
      <div>
        <a className="afh-pill" href="#outils">
          <i />
          Paiements Mobile Money inclus <span>→</span>
        </a>
        <h1>
          Ta boutique ouvre <em>ce soir.</em> Les commandes arrivent déjà.
        </h1>
        <p className="afh-lead">
          Crée ta boutique en ligne, reçois les paiements Mobile Money et suis chaque commande depuis ton
          téléphone. Sans développeur, sans stress.
        </p>
        <div className="afh-cta">
          <Link className="afh-btn afh-gold" to={CREATE_PATH}>
            Créer ma boutique gratuitement
          </Link>
          <Link className="afh-btn" to="/boutiques">
            Explorer les boutiques
          </Link>
        </div>
        <div className="afh-proof">
          <i />
          <span>Aucune carte bancaire pour commencer. Ta boutique est prête en quelques minutes.</span>
        </div>
      </div>

      <div className="afh-stage">
        <div className="afh-stage-bg" aria-hidden="true">
          <img src="/store-home/stage-bg.jpg" alt="" decoding="async" />
        </div>
        <div className="afh-notif" aria-hidden="true">
          <div className="afh-mo">MoMo</div>
          <div>
            <b>Paiement reçu : 7 500 F</b>
            <span>Yao M. · Pack 3 savons</span>
          </div>
        </div>
        <div className="afh-duo">
          <div className="afh-phone afh-shop" aria-hidden="true">
            <div className="afh-sh-head">
              <div className="afh-dot">K</div>
              <div>
                <b>Karité &amp; Co</b>
                <small>Cotonou</small>
              </div>
            </div>
            <div className="afh-grid2">
              <div className="afh-prod">
                <div className="afh-im" style={{ background: 'var(--gold)' }}>
                  <img
                    src="/store-home/produit-karite.jpg"
                    alt="Pot de beurre de karité avec noix de karité"
                  />
                </div>
                <b>Beurre de karité</b>
                <small>3 000 F</small>
              </div>
              <div className="afh-prod">
                <div className="afh-im" style={{ background: 'var(--leaf)' }}>
                  <img src="/store-home/produit-wax.jpg" alt="Pile de tissus wax colorés" />
                </div>
                <b>Pagne wax</b>
                <small>12 500 F</small>
              </div>
              <div className="afh-prod">
                <div className="afh-im" style={{ background: 'var(--ink)' }}>
                  <img
                    src="/store-home/produit-raphia.jpg"
                    alt="Sac en raphia tressé vert et jaune avec anses en cuir"
                  />
                </div>
                <b>Sac en raphia</b>
                <small>13 500 F</small>
              </div>
              <div className="afh-prod">
                <div
                  className="afh-im"
                  style={{ background: 'var(--sand)', border: '1px solid var(--line)' }}
                >
                  <img
                    src="/store-home/produit-savon.jpg"
                    alt="Pack de trois savons artisanaux noués avec de la ficelle"
                  />
                </div>
                <b>Pack 3 savons</b>
                <small>7 500 F</small>
              </div>
            </div>
            <button className="afh-buy" tabIndex="-1">
              Payer avec Mobile Money
            </button>
          </div>
          <OrdersDemo />
        </div>
        <div className="afh-hint">
          <span className="afh-m">Touche un statut pour avancer la commande</span>
          <span className="afh-w">À gauche, ce que voit ton client. À droite, ce que tu gères.</span>
        </div>
      </div>
    </header>
  )
}

/* ---------- Bandeau paiements + chiffres ---------- */
function PaymentStrip() {
  const row = (key) => (
    <div key={key}>
      {PAYMENT_METHODS.map((m) => (
        <span key={m}>{m}</span>
      ))}
    </div>
  )
  return (
    <div className="afh-pay">
      <b>Paiements acceptés</b>
      <div className="afh-mq" role="img" aria-label={PAYMENT_METHODS.join(', ')}>
        <div className="afh-mq-t" aria-hidden="true">
          {row('a')}
          {row('b')}
        </div>
      </div>
    </div>
  )
}

/* ---------- Stats bento ---------- */
function Stats({ shopsCount, productsCount }) {
  const shopVal = roundUpNice(shopsCount)
  const prodVal = roundUpNice(productsCount)

  return (
    <div className="afh-stats-bento" role="group" aria-label="Chiffres clés">
      <div className="afh-stat-card afh-stat-feat">
        <div className="afh-stat-ic" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 9l1.5-5h15L21 9" />
            <path d="M4 9v11h16V9" />
            <path d="M9 20v-6h6v6" />
          </svg>
        </div>
        <div className="afh-stat-num">+{shopVal}</div>
        <div className="afh-stat-lbl">boutiques sur le marché</div>
        <div className="afh-stat-arrow" aria-hidden="true">→</div>
      </div>

      <div className="afh-stat-card">
        <div className="afh-stat-num">+{prodVal}</div>
        <div className="afh-stat-lbl">produits en vente</div>
      </div>

      <div className="afh-stat-card">
        <div className="afh-stat-num">4</div>
        <div className="afh-stat-lbl">moyens Mobile Money acceptés</div>
      </div>

      <div className="afh-stat-card afh-stat-wide">
        <div className="afh-stat-num">3</div>
        <div className="afh-stat-lbl">étapes pour ouvrir ta boutique</div>
      </div>
    </div>
  )
}

/* ---------- Données réelles : boutiques et produits ---------- */
function DiscoverSection({ id, eyebrow, title, to, children }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`}>
      <p className="afh-eyebrow">{eyebrow}</p>
      <div className="afh-head">
        <h2 id={`${id}-title`} className="afh-sec-h">
          {title}
        </h2>
        <Link to={to} className="afh-more">
          Tout voir
        </Link>
      </div>
      {children}
    </section>
  )
}

/* ---------- Tarifs ---------- */
function Pricing() {
  const [annual, setAnnual] = useState(false)
  return (
    <section id="tarifs">
      <p className="afh-eyebrow">Tarifs</p>
      <h2 className="afh-sec-h">Commence gratuitement, change de plan quand tu grandis.</h2>
      <div className="afh-price-top">
        <div className="afh-tog" role="group" aria-label="Période de facturation">
          <button type="button" aria-pressed={!annual} onClick={() => setAnnual(false)}>
            Mensuel
          </button>
          <button type="button" aria-pressed={annual} onClick={() => setAnnual(true)}>
            Annuel
          </button>
        </div>
        <span className="afh-badge">-20 % avec le plan annuel</span>
      </div>
      <div className="afh-plans">
        {PLANS.map((plan) => {
          const shown = annual ? Math.round(plan.price * 0.8) : plan.price
          const sub =
            plan.sub ??
            (annual
              ? `Facturé ${fmt(Math.round(plan.price * 0.8 * 12))} F par an`
              : `soit ${fmt(Math.round(plan.price / 30))} F par jour`)
          return (
            <div key={plan.name} className={plan.tag ? 'afh-plan afh-rec' : 'afh-plan'}>
              {plan.tag && <span className="afh-tag">{plan.tag}</span>}
              <h3>{plan.name}</h3>
              <div className="afh-p">
                {fmt(shown)} F <small>/ mois</small>
              </div>
              <div className="afh-sub">{sub}</div>
              <ul>
                {plan.features.map((feature) => (
                  <li key={feature}>{feature}</li>
                ))}
              </ul>
              <Link className={plan.tag ? 'afh-btn afh-solid' : 'afh-btn'} to={CREATE_PATH}>
                {plan.cta}
              </Link>
            </div>
          )
        })}
      </div>
    </section>
  )
}

function Steps() {
  return (
    <section id="etapes">
      <p className="afh-eyebrow">Démarrer</p>
      <h2 className="afh-sec-h">Trois étapes, et tu vends.</h2>
      <div className="afh-steps">
        <div className="afh-step">
          <div className="afh-n">1</div>
          <div>
            <h3>Nomme ta boutique</h3>
            <p>
              Choisis ton nom, ton logo et tes couleurs. Ton lien est prêt à partager sur WhatsApp et
              Instagram.
            </p>
          </div>
        </div>
        <div className="afh-step">
          <div className="afh-n">2</div>
          <div>
            <h3>Ajoute tes produits</h3>
            <p>Photo, prix, stock. Depuis ton téléphone, en quelques secondes par article.</p>
          </div>
        </div>
        <div className="afh-step">
          <div className="afh-n">3</div>
          <div>
            <h3>Encaisse et livre</h3>
            <p>Le client paie par Mobile Money. Tu reçois la commande et tu la suis jusqu'à la livraison.</p>
          </div>
        </div>
      </div>
    </section>
  )
}

function Tools() {
  return (
    <section id="outils">
      <p className="afh-eyebrow">Outils</p>
      <h2 className="afh-sec-h">Tout ce qu'il faut pour vendre, et grandir.</h2>
      <div className="afh-bento">
        <div className="afh-tile afh-t-ink">
          <div>
            <h3>Paiements Mobile Money</h3>
            <p>
              Tes clients paient avec le moyen qu'ils utilisent tous les jours. L'argent arrive dans ton
              portefeuille Afrignity.
            </p>
          </div>
          <div className="afh-chips">
            <span>MTN MoMo</span>
            <span>Moov Money</span>
            <span>Wave</span>
            <span>Orange Money</span>
          </div>
        </div>
        <div className="afh-tile afh-t-gold">
          <div>
            <h3>Commande par WhatsApp</h3>
            <p>Chaque produit a son lien. Un message, et la commande est enregistrée.</p>
          </div>
          <div className="afh-chat" aria-hidden="true">
            <p className="afh-c">Bonjour, je prends 2 pagnes wax 🙂</p>
            <p className="afh-s">Commande #128 enregistrée ✓</p>
          </div>
        </div>
        <div className="afh-tile afh-t-sand">
          <div>
            <h3>Stock sous contrôle</h3>
            <p>Une alerte quand un article va manquer.</p>
          </div>
          <div className="afh-stock">
            <div>
              Pagne wax<b>24</b>
            </div>
            <div>
              Beurre de karité<b className="afh-low">3</b>
            </div>
            <div>
              Sac en raphia<b>11</b>
            </div>
          </div>
        </div>
        <div className="afh-tile afh-t-leaf">
          <div>
            <h3>Tes chiffres, chaque jour</h3>
            <p>Ventes, meilleurs produits, clients fidèles.</p>
          </div>
          <div className="afh-bars" aria-hidden="true">
            <i style={{ height: '30%' }}></i>
            <i style={{ height: '48%' }}></i>
            <i style={{ height: '38%' }}></i>
            <i style={{ height: '66%' }}></i>
            <i style={{ height: '58%' }}></i>
            <i style={{ height: '82%' }}></i>
            <i style={{ height: '100%' }}></i>
          </div>
        </div>
        <div className="afh-tile afh-t-card">
          <div>
            <h3>Reçus automatiques</h3>
            <p>Chaque vente génère un reçu propre pour ton client.</p>
          </div>
          <div className="afh-ticket" aria-hidden="true">
            <div className="afh-r">
              <span>Pack 3 savons</span>
              <span>7 500 F</span>
            </div>
            <div className="afh-r">
              <span>Livraison</span>
              <span>1 000 F</span>
            </div>
            <hr />
            <div className="afh-r afh-tot">
              <span>Total</span>
              <span>8 500 F</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function Trust() {
  return (
    <section>
      <div className="afh-trust">
        <figure className="afh-t-photo">
          <img src="/store-home/conseillere.jpg" alt="Conseillère Afrignity souriante tenant son téléphone" />
        </figure>
        <div className="afh-t-body">
          <p className="afh-eyebrow">Confiance</p>
          <h2>Ton argent, ta boutique, tes règles.</h2>
          <div className="afh-t-grid">
            <div className="afh-t-it">
              <svg viewBox="0 0 24 24">
                <path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6l-8-3Z" />
                <path d="m9 12 2 2 4-4" />
              </svg>
              <h3>Paiements protégés</h3>
              <p>Chaque transaction est chiffrée et vérifiée avant d'être validée.</p>
            </div>
            <div className="afh-t-it">
              <svg viewBox="0 0 24 24">
                <path d="M4 12a8 8 0 1 0 3-6.2" />
                <path d="M4 4v5h5" />
              </svg>
              <h3>Remboursement simple</h3>
              <p>Un client annule ? Tu rembourses en un geste depuis la commande.</p>
            </div>
            <div className="afh-t-it">
              <svg viewBox="0 0 24 24">
                <path d="M4 5h16v11H9l-5 4V5Z" />
              </svg>
              <h3>Support humain, en français</h3>
              <p>Une vraie personne te répond sur WhatsApp, pas un robot.</p>
            </div>
            <div className="afh-t-it">
              <svg viewBox="0 0 24 24">
                <rect x="5" y="11" width="14" height="9" rx="2" />
                <path d="M8 11V8a4 4 0 0 1 8 0v3" />
              </svg>
              <h3>Tes données t'appartiennent</h3>
              <p>Clients, ventes, produits : tu peux tout exporter à tout moment.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function Faq() {
  return (
    <section id="faq">
      <p className="afh-eyebrow">Questions</p>
      <h2 className="afh-sec-h">Les questions qu'on nous pose.</h2>
      <div className="afh-faq">
        <details>
          <summary>Combien ça coûte pour commencer ?</summary>
          <p>
            Rien. Le plan Gratuit te permet de publier ta boutique et de recevoir tes premières commandes.
          </p>
        </details>
        <details>
          <summary>Mes clients doivent-ils créer un compte ?</summary>
          <p>
            Non. Ils commandent depuis ton lien en quelques secondes et paient avec leur numéro Mobile Money.
          </p>
        </details>
        <details>
          <summary>Quand est-ce que je reçois mon argent ?</summary>
          <p>
            Le montant arrive dans ton portefeuille Afrignity dès que le paiement est confirmé. Tu le retires
            vers ton Mobile Money quand tu veux.
          </p>
        </details>
        <details>
          <summary>Puis-je vendre sans site web ?</summary>
          <p>Oui. Ta boutique a son propre lien, à partager sur WhatsApp, Instagram ou Facebook.</p>
        </details>
        <details>
          <summary>Et si je veux arrêter ?</summary>
          <p>Tu peux changer de plan ou fermer ta boutique à tout moment, et exporter tes données.</p>
        </details>
      </div>
    </section>
  )
}

function FinalCta() {
  return (
    <div className="afh-final">
      <img
        className="afh-final-bg"
        src="/store-home/atelier.jpg"
        alt="Entrepreneur souriant qui prépare une commande dans son atelier"
      />
      <h2>Ton indépendance commence par une vente.</h2>
      <div>
        <p style={{ marginBottom: '22px' }}>
          Rejoins les entrepreneurs qui construisent leur autonomie financière avec Afrignity.
        </p>
        <Link to={CREATE_PATH} className="afh-btn afh-gold">
          Créer ma boutique
        </Link>
      </div>
    </div>
  )
}

/* ---------- Page ---------- */
export default function StoreHome() {
  const { shopsCount = 0, productsCount = 0 } = useStoreStats()
  const { items: shops = [] } = usePublicShops({ limit: 8 })
  const { items: products = [] } = useStoreProducts({ limit: 8 })

  const heroRef = useRef(null)
  const finalRef = useRef(null)
  const [dockVisible, setDockVisible] = useState(false)

  // Barre d'action mobile : visible une fois le hero passé, masquée sur le bloc final
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return undefined
    let heroOut = false
    let finalIn = false
    const update = () => setDockVisible(heroOut && !finalIn)
    const heroObs = new IntersectionObserver(([e]) => {
      heroOut = !e.isIntersecting
      update()
    })
    const finalObs = new IntersectionObserver(([e]) => {
      finalIn = e.isIntersecting
      update()
    })
    if (heroRef.current) heroObs.observe(heroRef.current)
    if (finalRef.current) finalObs.observe(finalRef.current)
    return () => {
      heroObs.disconnect()
      finalObs.disconnect()
    }
  }, [])

  return (
    <div className={theme.storeTheme}>
      <div className="afh">
        <div className="afh-wrap">
          <Hero heroRef={heroRef} />
          <PaymentStrip />
          <Stats shopsCount={shopsCount} productsCount={productsCount} />

          <DiscoverSection id="boutiques" eyebrow="Boutiques" title="Boutiques à découvrir" to="/boutiques">
            {shops.length > 0 ? (
              <div className="afh-grid-shops">
                {shops.map((shop) => (
                  <ShopCard key={shop.id} shop={shop} />
                ))}
              </div>
            ) : (
              <p className="afh-empty">Aucune boutique à afficher pour le moment.</p>
            )}
          </DiscoverSection>

          <DiscoverSection id="produits" eyebrow="Marché" title="Produits populaires" to="/produits">
            {products.length > 0 ? (
              <div className="afh-bento-products">
                {products.map((product) => (
                  <div key={product.id} className="afh-bento-product">
                    <StoreProductCard product={product} />
                  </div>
                ))}
              </div>
            ) : (
              <p className="afh-empty">Aucun produit à afficher pour le moment.</p>
            )}
          </DiscoverSection>

          <Steps />
          <Tools />
          <Trust />
          <Pricing />
          <Faq />
          <div ref={finalRef}>
            <FinalCta />
          </div>
        </div>

        <div className={dockVisible ? 'afh-dock afh-on' : 'afh-dock'}>
          <span>Ta boutique, gratuite</span>
          <Link className="afh-btn afh-gold afh-sm" to={CREATE_PATH}>
            Commencer
          </Link>
        </div>
      </div>
    </div>
  )
}