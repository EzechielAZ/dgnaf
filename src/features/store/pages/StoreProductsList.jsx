import useStoreProducts from '../hooks/useStoreProducts'
import StoreProductCard from '../components/StoreProductCard'

export default function StoreProductsList() {
  const { items, total, loading } = useStoreProducts({ limit: 48 })

  return (
    <div style={{ maxWidth: 1280, margin: '0 auto', padding: '40px 32px' }}>
      <h1 style={{ fontSize: 26, fontWeight: 800 }}>Tous les produits ({total})</h1>
      {loading ? <p>Chargement…</p> : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 16, marginTop: 24 }}>
          {items.map((p) => <StoreProductCard key={p.id} product={p} />)}
        </div>
      )}
    </div>
  )
}