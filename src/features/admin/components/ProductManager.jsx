import { useState, useEffect } from 'react'
import { toast } from 'sonner'
import { ExternalLink, ArrowUpDown } from 'lucide-react'
import { useAdminProducts } from '../hooks/useAdmin'
import AdminToolbar from './AdminToolbar'
import ConfirmDialog from './ConfirmDialog'
import ProductEditor from './ProductEditor'
import ProductEditorSkeleton from './ProductEditorSkeleton'
import FeaturedOrderEditor from './FeaturedOrderEditor'
import styles from './ProductManager.module.css'

const fmt = (n) => Number(n || 0).toLocaleString('fr-FR')

function Badge({ status }) {
  const cls = status === 'actif' ? styles.badgeSuccess : styles.badgeNeutral
  return <span className={`${styles.badge} ${cls}`}>{status === 'actif' ? 'Actif' : 'Inactif'}</span>
}

const STATUT_OPTIONS = [
  { value: '', label: 'Statut' },
  { value: 'actif', label: 'Actifs' },
  { value: 'inactif', label: 'Inactifs' },
]
const FEATURED_OPTIONS = [
  { value: '', label: 'Épinglés' },
  { value: 'true', label: 'Épinglés uniquement' },
  { value: 'false', label: 'Non épinglés' },
]

export default function ProductManager() {
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [filterStatut, setFilterStatut] = useState('')
  const [filterFeatured, setFilterFeatured] = useState('')

  const featuredFilter = filterFeatured === 'true' ? true
    : filterFeatured === 'false' ? false
    : null

  useEffect(() => { setPage(1) }, [search, filterStatut, filterFeatured])

  const {
    products, total, pageSize, totalPages,
    loading, error, reload, publish, remove, getById,
  } = useAdminProducts({
    page, search, statut: filterStatut, featured: featuredFilter, pageSize: 20,
  })

  const [editing, setEditing] = useState(null)
  const [editorOpen, setEditorOpen] = useState(false)
  const [opening, setOpening] = useState(null)
  const [orderOpen, setOrderOpen] = useState(false)
  const [confirm, setConfirm] = useState(null)

  const featuredCount = products.filter(p => p.featured).length

  const openCreate = () => { setEditing(null); setEditorOpen(true) }

  const openEdit = async (product) => {
    setOpening(product.id)
    try {
      const { data, error } = await getById(product.id)
      if (error) throw new Error(error.message)
      setEditing(data)
      setEditorOpen(true)
    } catch (e) {
      toast.error(e.message)
    } finally {
      setOpening(null)
    }
  }

  const handlePublish = async (id) => {
    const { data } = await publish(id)
    if (data?.success) toast.success('Produit activé')
    else toast.error(data?.errors?.[0] || 'Erreur')
  }

  const handleDeactivate = (id) => {
    setConfirm({
      title: 'Désactiver ce produit ?',
      message: 'Il ne sera plus visible dans la boutique mais pourra être réactivé.',
      confirmLabel: 'Désactiver',
      onConfirm: async () => {
        setConfirm(null)
        const { data } = await remove(id, false)
        if (data?.success) toast.success('Produit désactivé')
        else toast.error(data?.errors?.[0] || 'Erreur')
      },
    })
  }

  const handleDelete = (id) => {
    setConfirm({
      title: 'Supprimer définitivement ?',
      message: 'Cette action est irréversible.',
      confirmLabel: 'Supprimer',
      danger: true,
      onConfirm: async () => {
        setConfirm(null)
        const { data } = await remove(id, true)
        if (!data?.success) {
          const msg = (data?.errors?.[0] || 'Erreur') + (data?.blockers ? ` (${data.blockers.join(', ')})` : '')
          toast.error(msg)
        } else {
          toast.success('Produit supprimé')
          if (products.length === 1 && page > 1) setPage(page - 1)
        }
      },
    })
  }

  const busy = !!opening

  return (
    <div className={styles.page}>
      <header className={styles.pageHeader}>
        <div className={styles.pageHeaderText}>
          <h1 className={styles.title}>Produits</h1>
          <p className={styles.subtitle}>Gérez le catalogue produits</p>
        </div>
        <div className={styles.pageActions}>
          {featuredCount > 0 && (
            <button
              onClick={() => setOrderOpen(true)}
              className={styles.btnIcon}
              title="Réordonner les produits épinglés"
              aria-label={`Réordonner les ${featuredCount} produits épinglés`}
            >
              <ArrowUpDown size={15} strokeWidth={2} />
              <span className={styles.btnIconCount}>{featuredCount}</span>
            </button>
          )}
          <button onClick={openCreate} className={styles.btnCreate}>+ Produit</button>
        </div>
      </header>

      <AdminToolbar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Rechercher un produit…"
        filters={[
          { key: 'statut', label: 'Statut', value: filterStatut, onChange: setFilterStatut, options: STATUT_OPTIONS },
          { key: 'featured', label: 'Épinglés', value: filterFeatured, onChange: setFilterFeatured, options: FEATURED_OPTIONS },
        ]}
      />

      {loading && (
        <div className={styles.grid}>
          {[0, 1, 2, 3].map(i => <div key={i} className={styles.skeleton} />)}
        </div>
      )}
      {error && <div className={styles.stateError}>{error}</div>}
      {!loading && !error && products.length === 0 && (
        <div className={styles.state}>
          {search || filterStatut || filterFeatured
            ? 'Aucun produit ne correspond à ces critères.'
            : 'Aucun produit. Créez le premier avec le bouton + Produit.'}
        </div>
      )}

      {!loading && products.length > 0 && (
        <>
          <div className={styles.grid}>
            {products.map(p => {
              const hasPromo = p.real_price != null && p.promo_price != null && Number(p.real_price) > Number(p.promo_price)
              const isActive = p.statut === 'actif'
              return (
                <article key={p.id} className={styles.card}>
                  <div className={styles.media}>
                    {p.image_principale
                      ? <img src={p.image_principale} alt="" className={styles.mediaImg} loading="lazy" />
                      : <span className={styles.mediaEmpty}>▢</span>}
                  </div>

                  <div className={styles.body}>
                    <h3 className={styles.name}>{p.nom}</h3>
                    <div className={styles.price}>
                      {hasPromo && <span className={styles.priceOld}>{fmt(p.real_price)} F</span>}
                      <span className={styles.priceNew}>{fmt(p.prix_vente)} FCFA</span>
                    </div>
                    <div className={styles.meta}>Marge {fmt(p.marge)} F · Stock {p.stock}</div>
                    <div className={styles.chips}>
                      <Badge status={p.statut} />
                      {p.featured && <span className={styles.pinnedTag}>Épinglé</span>}
                      {p.is_digital && <span className={styles.tag}>Digital</span>}
                      {p.is_unlock_product && <span className={styles.tag}>Academy</span>}
                      {Number(p.sales_count) > 0 && (
                        <span className={styles.salesTag}>{p.sales_count} vente{Number(p.sales_count) > 1 ? 's' : ''}</span>
                      )}
                    </div>
                  </div>

                  {isActive ? (
                    <a
                      href={`/produit/${p.id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.preview}
                    >
                      <ExternalLink size={13} strokeWidth={2} />
                      Voir le produit
                    </a>
                  ) : (
                    <div className={`${styles.preview} ${styles.previewDisabled}`}>
                      <ExternalLink size={13} strokeWidth={2} />
                      Activez pour prévisualiser
                    </div>
                  )}

                  <div className={styles.actions}>
                    <button className={styles.act} onClick={() => openEdit(p)} disabled={busy}>
                      {opening === p.id ? <span className={styles.actSpinner} /> : 'Modifier'}
                    </button>
                    {p.statut === 'inactif' && (
                      <button className={`${styles.act} ${styles.actPrimary}`} onClick={() => handlePublish(p.id)}>
                        Activer
                      </button>
                    )}
                    {p.statut === 'actif' && (
                      <button className={`${styles.act} ${styles.actMuted}`} onClick={() => handleDeactivate(p.id)}>
                        Désactiver
                      </button>
                    )}
                    <button className={`${styles.act} ${styles.actDanger}`} onClick={() => handleDelete(p.id)}>
                      Supprimer
                    </button>
                  </div>
                </article>
              )
            })}
          </div>

          {totalPages > 1 && (
            <div className={styles.pagination}>
              <span className={styles.pageInfo}>
                {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, total)} sur {total}
              </span>
              <div className={styles.pageBtns}>
                <button className={styles.pageBtn} disabled={page <= 1} onClick={() => setPage(page - 1)}>←</button>
                <span className={styles.pageCurrent}>{page} / {totalPages}</span>
                <button className={styles.pageBtn} disabled={page >= totalPages} onClick={() => setPage(page + 1)}>→</button>
              </div>
            </div>
          )}
        </>
      )}

      {opening && <ProductEditorSkeleton onClose={() => setOpening(null)} />}

      {editorOpen && (
        <ProductEditor
          key={editing?.id || 'new'}
          initial={editing}
          onClose={() => setEditorOpen(false)}
          onSaved={reload}
        />
      )}

      {orderOpen && (
        <FeaturedOrderEditor
          products={products.filter(p => p.featured)}
          onClose={() => setOrderOpen(false)}
          onSaved={reload}
        />
      )}

      <ConfirmDialog
        open={!!confirm}
        title={confirm?.title}
        message={confirm?.message}
        confirmLabel={confirm?.confirmLabel}
        danger={confirm?.danger}
        onConfirm={confirm?.onConfirm || (() => {})}
        onCancel={() => setConfirm(null)}
      />
    </div>
  )
}