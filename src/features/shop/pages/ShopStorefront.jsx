import { Link } from 'react-router-dom'
import useShopBySlug from '../hooks/useShopBySlug'
import useShopPublicProducts from '../hooks/useShopPublicProducts'

const fmt = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 })

export default function ShopStorefront({ slug }) {
  const { shop, primaryCategory, secondaryCategories, productsCount, found, loading } = useShopBySlug(slug)
  const { items: products, loading: loadingProducts } = useShopPublicProducts(shop?.id, { limit: 48 })

  // ── Boutique introuvable ──
  if (loading) {
    return (
      <div style={styles.page}>
        <div style={styles.state}>Chargement de la boutique…</div>
      </div>
    )
  }

  if (!found || !shop) {
    return (
      <div style={styles.page}>
        <div style={styles.empty}>
          <h1 style={styles.emptyTitle}>Boutique introuvable</h1>
          <p style={styles.emptyText}>
            Aucune boutique active ne correspond à <code style={styles.code}>{slug}</code>.
          </p>
          <a href={`https://afrignity-market.online`} style={styles.emptyBtn}>
            Retour à l'accueil
          </a>
        </div>
      </div>
    )
  }

  // ── Vitrine ──
  return (
    <div style={styles.page}>
      {/* Bannière */}
      <div style={styles.banner}>
        {shop.banner_url ? (
          <img src={shop.banner_url} alt="" style={styles.bannerImg} />
        ) : (
          <div style={styles.bannerFallback} />
        )}
        <div style={styles.bannerOverlay} />
      </div>

      {/* En-tête */}
      <header style={styles.header}>
        <div style={styles.headerMain}>
          <div style={styles.identity}>
            {shop.logo_url ? (
              <img src={shop.logo_url} alt={shop.nom} style={styles.logo} />
            ) : (
              <div style={styles.logoPlaceholder}>{shop.nom.charAt(0).toUpperCase()}</div>
            )}
            <div style={styles.identityText}>
              <h1 style={styles.shopName}>{shop.nom}</h1>
              <p style={styles.shopMeta}>
                {primaryCategory && (
                  <>
                    <span style={styles.metaStrong}>{primaryCategory.nom}</span>
                    {primaryCategory.parent_nom && (
                      <span style={styles.metaMuted}> · {primaryCategory.parent_nom}</span>
                    )}
                  </>
                )}
                {shop.ville && <span style={styles.metaMuted}> · {shop.ville}</span>}
                {shop.pays && <span style={styles.metaMuted}>, {shop.pays}</span>}
              </p>
            </div>
          </div>

          {shop.whatsapp && (
            <a
              href={`https://wa.me/${shop.whatsapp.replace(/[^0-9]/g, '')}`}
              target="_blank"
              rel="noopener noreferrer"
              style={styles.whatsappBtn}
            >
              Contacter sur WhatsApp
            </a>
          )}
        </div>

        {shop.description && (
          <p style={styles.description}>{shop.description}</p>
        )}

        {secondaryCategories.length > 0 && (
          <div style={styles.tagsRow}>
            {secondaryCategories.map((c) => (
              <span key={c.id} style={styles.tag}>{c.nom}</span>
            ))}
          </div>
        )}
      </header>

      {/* Produits */}
      <section style={styles.section}>
        <div style={styles.sectionHeader}>
          <h2 style={styles.sectionTitle}>Nos produits</h2>
          <span style={styles.sectionCount}>{productsCount} article{productsCount > 1 ? 's' : ''}</span>
        </div>

        {loadingProducts ? (
          <div style={styles.state}>Chargement…</div>
        ) : products.length === 0 ? (
          <div style={styles.state}>
            Cette boutique n'a pas encore publié de produits.
          </div>
        ) : (
          <div style={styles.grid}>
            {products.map((p) => (
              <Link
                key={p.id}
                to={`/produit/${p.id}`}
                style={styles.card}
              >
                <div style={styles.cardImgWrap}>
                  {p.image_principale ? (
                    <img src={p.image_principale} alt={p.nom} style={styles.cardImg} />
                  ) : (
                    <div style={styles.cardImgFallback} />
                  )}
                  {p.is_digital && <span style={styles.badgeDigital}>Numérique</span>}
                </div>
                <div style={styles.cardBody}>
                  <h3 style={styles.cardName}>{p.nom}</h3>
                  {p.categorie_nom && (
                    <span style={styles.cardCat}>{p.categorie_nom}</span>
                  )}
                  <div style={styles.cardFooter}>
                    <span style={styles.cardPrice}>{fmt.format(Math.round(p.prix_vente))} F</span>
                    {p.stock === 0 && !p.is_digital && (
                      <span style={styles.cardStock}>Rupture</span>
                    )}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Footer */}
      <footer style={styles.footer}>
        <p style={styles.footerText}>
          {shop.nom} — propulsé par{' '}
          <a href="https://afrignity-market.online" style={styles.footerLink}>
            AFRIGNITY Market
          </a>
        </p>
      </footer>
    </div>
  )
}

const styles = {
  page: { maxWidth: 1200, margin: '0 auto', padding: '0 20px 60px', fontFamily: "'Bricolage Grotesque', system-ui, sans-serif" },

  state: { padding: 60, textAlign: 'center', color: '#6B7280', fontSize: 14 },

  // Introuvable
  empty: { maxWidth: 480, margin: '80px auto', textAlign: 'center', padding: 40, background: '#fff', border: '1px solid #E5E7EB', borderRadius: 16 },
  emptyTitle: { margin: 0, fontSize: 24, fontWeight: 800, color: '#111827', letterSpacing: '-0.02em' },
  emptyText: { margin: '12px 0 24px', fontSize: 14, color: '#6B7280', lineHeight: 1.6 },
  code: { fontFamily: 'monospace', background: '#F3F4F6', padding: '2px 8px', borderRadius: 4, fontSize: 13, color: '#7C4DEA' },
  emptyBtn: { display: 'inline-block', padding: '11px 22px', background: 'linear-gradient(135deg, #7C4DEA, #4A2FC0)', color: '#fff', textDecoration: 'none', borderRadius: 10, fontSize: 13, fontWeight: 700 },

  // Bannière
  banner: { position: 'relative', height: 220, margin: '0 -20px 0', overflow: 'hidden', background: '#F3F4F6' },
  bannerImg: { width: '100%', height: '100%', objectFit: 'cover', display: 'block' },
  bannerFallback: { width: '100%', height: '100%', background: 'linear-gradient(135deg, #7C4DEA 0%, #4A2FC0 100%)' },
  bannerOverlay: { position: 'absolute', inset: 0, background: 'linear-gradient(180deg, transparent 40%, rgba(0,0,0,0.25) 100%)' },

  // En-tête
  header: { marginTop: -50, position: 'relative', zIndex: 1 },
  headerMain: { display: 'flex', alignItems: 'flex-end', gap: 20, justifyContent: 'space-between', flexWrap: 'wrap' },
  identity: { display: 'flex', alignItems: 'flex-end', gap: 18, flex: 1, minWidth: 0 },
  logo: { width: 100, height: 100, borderRadius: 18, objectFit: 'cover', border: '4px solid #fff', boxShadow: '0 8px 24px rgba(0,0,0,0.12)', flexShrink: 0, background: '#fff' },
  logoPlaceholder: { width: 100, height: 100, borderRadius: 18, background: 'linear-gradient(135deg, #7C4DEA, #4A2FC0)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40, fontWeight: 800, border: '4px solid #fff', boxShadow: '0 8px 24px rgba(0,0,0,0.12)', flexShrink: 0 },
  identityText: { paddingBottom: 8, minWidth: 0 },
  shopName: { margin: 0, fontSize: 28, fontWeight: 800, color: '#111827', letterSpacing: '-0.025em', lineHeight: 1.15 },
  shopMeta: { margin: '6px 0 0', fontSize: 13.5, display: 'flex', flexWrap: 'wrap', gap: 0 },
  metaStrong: { color: '#7C4DEA', fontWeight: 700 },
  metaMuted: { color: '#6B7280' },
  whatsappBtn: { padding: '11px 20px', background: '#25D366', color: '#fff', textDecoration: 'none', borderRadius: 10, fontSize: 13, fontWeight: 700, alignSelf: 'flex-end', marginBottom: 8 },

  description: { margin: '20px 0 0', fontSize: 14, color: '#4B5563', lineHeight: 1.65, maxWidth: 720 },

  tagsRow: { display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 16 },
  tag: { padding: '5px 12px', background: '#F5F3FF', color: '#7C4DEA', border: '1px solid #DDD6FE', borderRadius: 999, fontSize: 12, fontWeight: 600 },

  // Section produits
  section: { marginTop: 48 },
  sectionHeader: { display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 20, flexWrap: 'wrap', gap: 8 },
  sectionTitle: { margin: 0, fontSize: 20, fontWeight: 800, color: '#111827', letterSpacing: '-0.015em' },
  sectionCount: { fontSize: 13, color: '#6B7280', fontWeight: 500 },

  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 16 },

  card: { display: 'flex', flexDirection: 'column', background: '#fff', border: '1px solid #E5E7EB', borderRadius: 12, overflow: 'hidden', textDecoration: 'none', color: 'inherit', transition: 'transform 0.15s, box-shadow 0.15s' },
  cardImgWrap: { position: 'relative', aspectRatio: '1 / 1', background: '#F9FAFB', overflow: 'hidden' },
  cardImg: { width: '100%', height: '100%', objectFit: 'cover', display: 'block' },
  cardImgFallback: { width: '100%', height: '100%', background: '#F3F4F6' },
  badgeDigital: { position: 'absolute', top: 8, left: 8, padding: '4px 8px', background: 'rgba(124,77,234,0.95)', color: '#fff', fontSize: 10, fontWeight: 800, letterSpacing: '0.05em', textTransform: 'uppercase', borderRadius: 5 },
  cardBody: { padding: '12px 14px 14px', display: 'flex', flexDirection: 'column', gap: 6, flex: 1 },
  cardName: { margin: 0, fontSize: 13.5, fontWeight: 700, color: '#111827', lineHeight: 1.3, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' },
  cardCat: { fontSize: 11, color: '#6B7280' },
  cardFooter: { display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginTop: 'auto', paddingTop: 6 },
  cardPrice: { fontSize: 15, fontWeight: 800, color: '#111827', letterSpacing: '-0.01em' },
  cardStock: { fontSize: 10.5, color: '#B91C1C', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' },

  // Footer
  footer: { marginTop: 60, paddingTop: 24, borderTop: '1px solid #E5E7EB', textAlign: 'center' },
  footerText: { margin: 0, fontSize: 12.5, color: '#9CA3AF' },
  footerLink: { color: '#7C4DEA', textDecoration: 'none', fontWeight: 700 },
}