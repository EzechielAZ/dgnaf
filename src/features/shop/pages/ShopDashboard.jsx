import { Link } from 'react-router-dom'
import useMyShop from '../hooks/useMyShop'
import useShopStats from '../hooks/useShopStats'
import ShopStatsCards from '../components/ShopStatsCards'

export default function ShopDashboard() {
  const { shop, primaryCategory } = useMyShop()
  const { totals, topProducts, loading } = useShopStats('30d')

  const isPending = shop?.statut === 'pending'

  return (
    <div style={styles.root}>
      <header style={styles.pageHeader}>
        <div>
          <h2 style={styles.title}>Bonjour 👋</h2>
          <p style={styles.subtitle}>
            Voici un aperçu de ton activité sur les 30 derniers jours.
          </p>
        </div>
      </header>

      {/* ── Stats ── */}
      <ShopStatsCards totals={totals} loading={loading} />

      {/* ── Actions rapides ── */}
      <section style={styles.actionsSection}>
        <h3 style={styles.sectionTitle}>Actions rapides</h3>
        <div style={styles.actionsGrid}>
          <Link to="/vendeur/produits/nouveau" style={styles.actionCard}>
            <span style={styles.actionIcon}>+</span>
            <span style={styles.actionText}>
              <strong>Ajouter un produit</strong>
              <span style={styles.actionHint}>Publie un nouvel article dans ta boutique</span>
            </span>
          </Link>
          <Link to="/vendeur/parametres" style={styles.actionCard}>
            <span style={styles.actionIcon}>⚙</span>
            <span style={styles.actionText}>
              <strong>Compléter mes infos</strong>
              <span style={styles.actionHint}>Logo, bannière, description, contact</span>
            </span>
          </Link>
          {isPending && (
            <div style={{ ...styles.actionCard, ...styles.actionInfo }}>
              <span style={{ ...styles.actionIcon, background: '#FEF3C7', color: '#B45309' }}>⏳</span>
              <span style={styles.actionText}>
                <strong>En attente de validation</strong>
                <span style={styles.actionHint}>Notre équipe examine ta boutique sous 24-48h</span>
              </span>
            </div>
          )}
        </div>
      </section>

      {/* ── Top produits ── */}
      <section style={styles.section}>
        <h3 style={styles.sectionTitle}>Top 5 produits (30 j)</h3>
        {loading ? (
          <p style={styles.empty}>Chargement…</p>
        ) : topProducts.length === 0 ? (
          <p style={styles.empty}>Aucune vente sur cette période. Publie des produits pour commencer à vendre.</p>
        ) : (
          <div style={styles.topList}>
            {topProducts.map((p, i) => (
              <div key={p.id} style={styles.topRow}>
                <span style={styles.topRank}>#{i + 1}</span>
                {p.image_principale ? (
                  <img src={p.image_principale} alt="" style={styles.topImg} />
                ) : (
                  <div style={styles.topImgPlaceholder} />
                )}
                <div style={styles.topInfo}>
                  <span style={styles.topName}>{p.nom}</span>
                  <span style={styles.topMeta}>{p.total_vendus} vendu(s)</span>
                </div>
                <span style={styles.topRevenue}>
                  {new Intl.NumberFormat('fr-FR').format(Math.round(p.total_revenu || 0))} F
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

const styles = {
  root: { display: 'flex', flexDirection: 'column', gap: 28 },
  pageHeader: { marginBottom: 4 },
  title: { margin: 0, fontSize: 22, fontWeight: 700, color: '#111827', letterSpacing: '-0.015em' },
  subtitle: { margin: '6px 0 0', fontSize: 13.5, color: '#6B7280' },

  actionsSection: { display: 'flex', flexDirection: 'column', gap: 12 },
  section: { display: 'flex', flexDirection: 'column', gap: 12 },
  sectionTitle: { margin: 0, fontSize: 14, fontWeight: 700, color: '#111827' },

  actionsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 12 },
  actionCard: { display: 'flex', alignItems: 'center', gap: 14, padding: '16px 18px', background: '#fff', border: '1px solid #E5E7EB', borderRadius: 12, textDecoration: 'none', color: 'inherit', transition: 'border-color 0.15s, transform 0.15s' },
  actionInfo: { background: '#FFFBEB', borderColor: '#FDE68A', cursor: 'default' },
  actionIcon: { width: 40, height: 40, borderRadius: 10, background: '#EDE9FE', color: '#7C4DEA', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, fontWeight: 700, flexShrink: 0 },
  actionText: { display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 },
  actionHint: { fontSize: 12, color: '#6B7280' },

  topList: { background: '#fff', border: '1px solid #E5E7EB', borderRadius: 12, overflow: 'hidden' },
  topRow: { display: 'flex', alignItems: 'center', gap: 14, padding: '14px 18px', borderBottom: '1px solid #F3F4F6' },
  topRank: { fontSize: 12, fontWeight: 800, color: '#7C4DEA', width: 26, flexShrink: 0 },
  topImg: { width: 40, height: 40, borderRadius: 8, objectFit: 'cover', border: '1px solid #E5E7EB', flexShrink: 0 },
  topImgPlaceholder: { width: 40, height: 40, borderRadius: 8, background: '#F3F4F6', flexShrink: 0 },
  topInfo: { display: 'flex', flexDirection: 'column', gap: 2, flex: 1, minWidth: 0 },
  topName: { fontSize: 13.5, fontWeight: 600, color: '#111827', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  topMeta: { fontSize: 11.5, color: '#6B7280' },
  topRevenue: { fontSize: 13.5, fontWeight: 700, color: '#16A34A', flexShrink: 0 },

  empty: { padding: '20px 18px', background: '#fff', border: '1px solid #E5E7EB', borderRadius: 12, fontSize: 13, color: '#6B7280', margin: 0, textAlign: 'center' },
}