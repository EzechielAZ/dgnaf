import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import useShopProducts from '../hooks/useShopProducts'
import ProductTable from '../components/ProductTable'
import { deleteMyProduct } from '../services/shopService'

export default function ShopProductsPage() {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [statut, setStatut] = useState(null)

  const { items, total, loading, refresh } = useShopProducts({
    limit: 50,
    statut,
    search: search || null,
  })

  async function handleDelete(product) {
    if (!confirm(`Supprimer "${product.nom}" ? Il sera marqué inactif mais conservé en base.`)) return
    try {
      await deleteMyProduct(product.id)
      refresh()
    } catch (err) {
      alert(err.message)
    }
  }

  return (
    <div style={styles.root}>
      <header style={styles.header}>
        <div>
          <h2 style={styles.title}>Mes produits</h2>
          <p style={styles.subtitle}>
            {total} produit{total > 1 ? 's' : ''} dans ta boutique
          </p>
        </div>
        <Link to="/vendeur/produits/nouveau" style={styles.cta}>
          + Ajouter un produit
        </Link>
      </header>

      <div style={styles.filters}>
        <input
          type="text"
          placeholder="Rechercher un produit…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={styles.search}
        />
        <select
          value={statut || ''}
          onChange={(e) => setStatut(e.target.value || null)}
          style={styles.select}
        >
          <option value="">Tous les statuts</option>
          <option value="actif">Actifs</option>
          <option value="inactif">Inactifs</option>
        </select>
      </div>

      <ProductTable
        items={items}
        loading={loading}
        onEdit={(id) => navigate(`/vendeur/produits/${id}`)}
        onDelete={handleDelete}
      />
    </div>
  )
}

const styles = {
  root: { display: 'flex', flexDirection: 'column', gap: 20 },
  header: { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' },
  title: { margin: 0, fontSize: 22, fontWeight: 700, color: '#111827', letterSpacing: '-0.015em' },
  subtitle: { margin: '6px 0 0', fontSize: 13.5, color: '#6B7280' },
  cta: { display: 'inline-flex', alignItems: 'center', padding: '11px 18px', background: 'linear-gradient(135deg, #7C4DEA 0%, #4A2FC0 100%)', color: '#fff', textDecoration: 'none', borderRadius: 10, fontSize: 13.5, fontWeight: 700, letterSpacing: '-0.005em' },
  filters: { display: 'flex', gap: 10, flexWrap: 'wrap' },
  search: { flex: '1 1 240px', padding: '10px 14px', fontSize: 13.5, border: '1px solid #D1D5DB', borderRadius: 8, background: '#fff', outline: 'none' },
  select: { padding: '10px 14px', fontSize: 13.5, border: '1px solid #D1D5DB', borderRadius: 8, background: '#fff', outline: 'none', cursor: 'pointer' },
}