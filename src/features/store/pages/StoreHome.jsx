import { Link } from 'react-router-dom'
import useStoreStats from '../hooks/useStoreStats'
import usePublicShops from '../hooks/usePublicShops'
import useStoreProducts from '../hooks/useStoreProducts'
import ShopCard from '../components/ShopCard'
import StoreProductCard from '../components/StoreProductCard'

export default function StoreHome() {
  const { shopsCount, productsCount } = useStoreStats()
  const { items: shops } = usePublicShops({ limit: 8 })
  const { items: products } = useStoreProducts({ limit: 8 })

  return (
    <div style={{ maxWidth: 1280, margin: '0 auto', padding: '48px 32px' }}>
      {/* Hero */}
      <section style={{ textAlign: 'center', marginBottom: 60 }}>
        <h1 style={{ fontSize: 40, fontWeight: 800, margin: 0, letterSpacing: '-0.03em' }}>
          Le marché des entrepreneurs africains
        </h1>
        <p style={{ fontSize: 16, color: '#6B7280', marginTop: 12 }}>
          {shopsCount} boutiques · {productsCount} produits
        </p>
        <div style={{ marginTop: 24, display: 'flex', gap: 12, justifyContent: 'center' }}>
          <Link to="/boutiques" style={{ padding: '12px 24px', background: '#7C4DEA', color: '#fff', textDecoration: 'none', borderRadius: 10, fontWeight: 700 }}>
            Explorer les boutiques
          </Link>
          <Link to="/vendeur/creer" style={{ padding: '12px 24px', background: '#fff', color: '#111', border: '1px solid #E5E7EB', textDecoration: 'none', borderRadius: 10, fontWeight: 700 }}>
            Devenir vendeur
          </Link>
        </div>
      </section>

      {/* Boutiques */}
      <section style={{ marginBottom: 60 }}>
        <h2 style={{ fontSize: 22, fontWeight: 800, marginBottom: 20 }}>Boutiques à découvrir</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16 }}>
          {shops.map((s) => <ShopCard key={s.id} shop={s} />)}
        </div>
      </section>

      {/* Produits */}
      <section>
        <h2 style={{ fontSize: 22, fontWeight: 800, marginBottom: 20 }}>Produits populaires</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 16 }}>
          {products.map((p) => <StoreProductCard key={p.id} product={p} />)}
        </div>
      </section>
    </div>
  )
}