import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import ProductForm from '../components/ProductForm'
import {
  createMyProduct,
  updateMyProduct,
  getMyProduct,
  replaceProductImages,
} from '../services/shopService'

export default function ShopProductEditPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEdit = !!id && id !== 'nouveau'

  const [loading, setLoading] = useState(isEdit)
  const [product, setProduct] = useState(null)
  const [images, setImages] = useState([])
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!isEdit) return
    let mounted = true
    setLoading(true)
    getMyProduct(id)
      .then((res) => {
        if (!mounted) return
        setProduct(res.product)
        setImages(res.images || [])
      })
      .catch((err) => mounted && setError(err.message))
      .finally(() => mounted && setLoading(false))
    return () => { mounted = false }
  }, [id, isEdit])

  async function handleSave({ payload, images: cleanImages, statut }) {
    setSubmitting(true)
    setError(null)
    try {
      if (isEdit) {
        // 1) Update champs
        await updateMyProduct({
          p_product_id: id,
          p_nom: payload.p_nom,
          p_prix_vente: payload.p_prix_vente,
          p_prix_revient: payload.p_prix_revient,
          p_stock: payload.p_stock,
          p_description_courte: payload.p_description_courte,
          p_description_detaillee: payload.p_description_detaillee,
          p_full_description: payload.p_full_description,
          p_image_principale: payload.p_image_principale,
          p_statut: statut,
          p_tags: payload.p_tags,
          p_frais_livraison: payload.p_frais_livraison,
          p_livraison_gratuite: payload.p_livraison_gratuite,
        })
        // 2) Remplace les images
        await replaceProductImages(id, cleanImages)
      } else {
        await createMyProduct({
          ...payload,
          p_images: cleanImages,
        })
      }
      navigate('/vendeur/produits')
    } catch (err) {
      setError(err.message || 'Erreur lors de l\'enregistrement')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return <div style={styles.state}>Chargement du produit…</div>
  }

  if (isEdit && !product) {
    return (
      <div style={styles.state}>
        <p>Produit introuvable.</p>
        <button onClick={() => navigate('/vendeur/produits')} style={styles.backBtn}>
          Retour à mes produits
        </button>
      </div>
    )
  }

  return (
    <div style={styles.root}>
      <header style={styles.header}>
        <button onClick={() => navigate('/vendeur/produits')} style={styles.backLink}>← Retour</button>
        <h2 style={styles.title}>
          {isEdit ? 'Modifier le produit' : 'Nouveau produit'}
        </h2>
      </header>

      {error && <div style={styles.error}>{error}</div>}

      <ProductForm
        mode={isEdit ? 'edit' : 'create'}
        initialProduct={product}
        initialImages={images}
        onSave={handleSave}
        submitting={submitting}
      />
    </div>
  )
}

const styles = {
  root: { display: 'flex', flexDirection: 'column', gap: 20 },
  header: { display: 'flex', flexDirection: 'column', gap: 8 },
  backLink: { alignSelf: 'flex-start', padding: 0, background: 'transparent', border: 'none', color: '#7C4DEA', fontSize: 13, fontWeight: 700, cursor: 'pointer' },
  title: { margin: 0, fontSize: 22, fontWeight: 700, color: '#111827', letterSpacing: '-0.015em' },
  state: { padding: 60, textAlign: 'center', color: '#6B7280', fontSize: 14 },
  backBtn: { marginTop: 16, padding: '10px 18px', background: '#EDE9FE', color: '#7C4DEA', border: '1px solid #DDD6FE', borderRadius: 8, fontSize: 13, fontWeight: 700, cursor: 'pointer' },
  error: { padding: '12px 16px', background: '#FEE2E2', color: '#991B1B', borderRadius: 8, fontSize: 13, fontWeight: 600 },
}