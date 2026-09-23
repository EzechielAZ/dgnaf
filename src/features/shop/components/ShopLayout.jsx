import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useEffect } from 'react'
import useMyShop from '../hooks/useMyShop'
import ShopStatusBadge from './ShopStatusBadge'

const TABS = [
  { to: '/vendeur',            label: 'Tableau de bord', end: true },
  { to: '/vendeur/produits',   label: 'Produits' },
  { to: '/vendeur/commandes',  label: 'Commandes' },
  { to: '/vendeur/revenus',    label: 'Revenus' },
  { to: '/vendeur/references', label: 'Références MES' },
  { to: '/vendeur/parametres', label: 'Paramètres' },
]

export default function ShopLayout() {
  const navigate = useNavigate()
  const { loading, hasShop, shop, primaryCategory, refresh } = useMyShop()

  useEffect(() => {
    if (!loading && !hasShop) navigate('/vendeur/creer', { replace: true })
  }, [loading, hasShop, navigate])

  if (loading) {
    return <div style={styles.loading}>Chargement de ta boutique…</div>
  }

  if (!hasShop) return null

  return (
    <div style={styles.root}>
      {/* ── Header boutique ── */}
      <header style={styles.header}>
        <div style={styles.headerInner}>
          <div style={styles.identity}>
            {shop.logo_url ? (
              <img src={shop.logo_url} alt="" style={styles.logo} />
            ) : (
              <div style={styles.logoPlaceholder}>
                {shop.nom.charAt(0).toUpperCase()}
              </div>
            )}
            <div style={styles.identityText}>
              <h1 style={styles.shopName}>{shop.nom}</h1>
              <p style={styles.shopMeta}>
                {primaryCategory?.nom || 'Sans catégorie'}
                <span style={styles.dot}>·</span>
                <span style={styles.slug}>/{shop.slug}</span>
              </p>
            </div>
          </div>
          <div style={styles.headerRight}>
            <ShopStatusBadge statut={shop.statut} />
            <button onClick={refresh} style={styles.refreshBtn} title="Rafraîchir">
              ↻
            </button>
          </div>
        </div>
      </header>

      {/* ── Bandeau statut ── */}
      {shop.statut === 'pending' && (
        <div style={styles.noticePending}>
          <strong>Ta boutique est en attente de validation.</strong>
          <span> Complète tes informations et prépare tes produits. Notre équipe la validera sous 24-48h.</span>
        </div>
      )}
      {shop.statut === 'paused' && (
        <div style={styles.noticePaused}>
          <strong>Ta boutique est en pause.</strong>
          <span> Elle n'est pas visible publiquement. Tu peux la réactiver dans les paramètres.</span>
        </div>
      )}
      {shop.statut === 'suspended' && (
        <div style={styles.noticeSuspended}>
          <strong>Ta boutique est suspendue.</strong>
          <span> Contacte le support pour plus d'informations.</span>
        </div>
      )}

      {/* ── Navigation ── */}
      <nav style={styles.nav}>
        <div style={styles.navInner}>
          {TABS.map((t) => (
            <NavLink
              key={t.to}
              to={t.to}
              end={t.end}
              style={({ isActive }) => ({
                ...styles.tab,
                ...(isActive ? styles.tabActive : {}),
              })}
            >
              {t.label}
            </NavLink>
          ))}
        </div>
      </nav>

      {/* ── Contenu ── */}
      <main style={styles.main}>
        <Outlet />
      </main>
    </div>
  )
}

const styles = {
  root: { background: '#F9FAFB', minHeight: '100vh' },
  loading: { padding: 80, textAlign: 'center', color: '#6B7280', fontSize: 14 },
  header: { background: '#fff', borderBottom: '1px solid #E5E7EB' },
  headerInner: { maxWidth: 1200, margin: '0 auto', padding: '20px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' },
  identity: { display: 'flex', alignItems: 'center', gap: 14, minWidth: 0 },
  logo: { width: 48, height: 48, borderRadius: 10, objectFit: 'cover', border: '1px solid #E5E7EB', flexShrink: 0 },
  logoPlaceholder: { width: 48, height: 48, borderRadius: 10, background: 'linear-gradient(135deg, #7C4DEA, #4A2FC0)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, fontWeight: 800, flexShrink: 0 },
  identityText: { minWidth: 0 },
  shopName: { margin: 0, fontSize: 18, fontWeight: 700, color: '#111827', letterSpacing: '-0.01em', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  shopMeta: { margin: '3px 0 0', fontSize: 12, color: '#6B7280', display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
  dot: { opacity: 0.4 },
  slug: { fontFamily: 'monospace', fontSize: 11, color: '#9CA3AF' },
  headerRight: { display: 'flex', alignItems: 'center', gap: 10 },
  refreshBtn: { width: 32, height: 32, borderRadius: 8, border: '1px solid #E5E7EB', background: '#fff', color: '#6B7280', fontSize: 16, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' },

  noticePending: { maxWidth: 1200, margin: '16px auto 0', padding: '14px 18px', background: '#FEF3C7', border: '1px solid #FCD34D', borderRadius: 10, fontSize: 13, color: '#92400E', display: 'flex', gap: 8, flexWrap: 'wrap' },
  noticePaused: { maxWidth: 1200, margin: '16px auto 0', padding: '14px 18px', background: '#E0E7FF', border: '1px solid #A5B4FC', borderRadius: 10, fontSize: 13, color: '#3730A3', display: 'flex', gap: 8, flexWrap: 'wrap' },
  noticeSuspended: { maxWidth: 1200, margin: '16px auto 0', padding: '14px 18px', background: '#FEE2E2', border: '1px solid #FCA5A5', borderRadius: 10, fontSize: 13, color: '#991B1B', display: 'flex', gap: 8, flexWrap: 'wrap' },

  nav: { background: '#fff', borderBottom: '1px solid #E5E7EB', marginTop: 16 },
  navInner: { maxWidth: 1200, margin: '0 auto', padding: '0 24px', display: 'flex', gap: 4, overflowX: 'auto' },
  tab: { padding: '14px 16px', fontSize: 13, fontWeight: 600, color: '#6B7280', textDecoration: 'none', borderBottom: '2px solid transparent', whiteSpace: 'nowrap', transition: 'color 0.15s, border-color 0.15s' },
  tabActive: { color: '#7C4DEA', borderBottomColor: '#7C4DEA' },

  main: { maxWidth: 1200, margin: '0 auto', padding: '24px 24px 80px' },
}