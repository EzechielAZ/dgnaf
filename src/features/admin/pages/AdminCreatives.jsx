import { useState, useEffect } from 'react'
import { toast } from 'sonner'
import { Plus, Edit2, Video, PlaySquare, ChevronLeft, ChevronRight } from 'lucide-react'
import { useAdminCreatives, useAdminAdvertisers } from '../hooks/useAdminAds'
import AdminToolbar from '../components/AdminToolbar'
import CreativeFormModal from '../components/CreativeFormModal'
import styles from './AdminCreatives.module.css'

export default function AdminCreatives() {
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [filterAdvertiser, setFilterAdvertiser] = useState('')
  
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingCreative, setEditingCreative] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Hook pour la liste des annonceurs (pour le filtre)
  const { advertisers } = useAdminAdvertisers({ pageSize: 100 })

  useEffect(() => { setPage(1) }, [search, filterAdvertiser])

  const {
    creatives, total, pageSize, totalPages, loading, error,
    create, update
  } = useAdminCreatives({ page, search, advertiserId: filterAdvertiser || null })

  const handleSubmit = async (formData) => {
    setIsSubmitting(true)
    let res
    if (editingCreative) {
      res = await update(editingCreative.id, formData)
    } else {
      res = await create(formData)
    }
    setIsSubmitting(false)

    if (res.data?.success) {
      toast.success(editingCreative ? 'Création mise à jour' : 'Création ajoutée avec succès')
      setIsFormOpen(false)
      setEditingCreative(null)
    } else {
      toast.error(res.data?.errors?.[0] || res.error?.message || 'Une erreur est survenue')
    }
  }

  const openEdit = (c) => {
    setEditingCreative(c)
    setIsFormOpen(true)
  }

  const openCreate = () => {
    setEditingCreative(null)
    setIsFormOpen(true)
  }

  const hasFilters = Boolean(search || filterAdvertiser)
  const resetFilters = () => { setSearch(''); setFilterAdvertiser('') }

  const advertiserOptions = [
    { value: '', label: 'Tous les annonceurs' },
    ...advertisers.map(a => ({ value: a.id, label: a.nom }))
  ]

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Créations Vidéo</h1>
          <p className={styles.subtitle}>Gérez les vidéos publicitaires et leurs boutons d'appel à l'action.</p>
        </div>
        <button className={styles.btnCreate} onClick={openCreate}>
          <Plus size={16} /> Nouvelle création
        </button>
      </header>

      <AdminToolbar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Rechercher une création par titre..."
        filters={[
          { key: 'advertiser', label: 'Annonceur', value: filterAdvertiser, onChange: setFilterAdvertiser, options: advertiserOptions }
        ]}
      />

      {error && <div className={styles.stateError}>{error}</div>}

      {loading && creatives.length === 0 && (
        <div className={styles.card}>
          {[1, 2, 3].map(i => <div key={i} className={styles.skeleton} />)}
        </div>
      )}

      {!loading && creatives.length === 0 && (
        <div className={styles.emptyState}>
          <PlaySquare size={32} className={styles.emptyIcon} />
          <h3 className={styles.emptyTitle}>Aucune création</h3>
          <p className={styles.emptyDesc}>
            {hasFilters ? 'Aucun résultat pour ces filtres.' : 'Ajoutez votre première vidéo publicitaire.'}
          </p>
          {hasFilters && <button className={styles.linkBtn} onClick={resetFilters}>Réinitialiser les filtres</button>}
        </div>
      )}

      {creatives.length > 0 && (
        <div className={styles.card}>
          <div className={styles.head}>
            <span>Création</span>
            <span>Annonceur</span>
            <span>CTA</span>
            <span>Statut</span>
            <span />
          </div>
          <ul className={styles.list}>
            {creatives.map(c => (
              <li key={c.id} className={styles.row}>
                <div className={styles.cellMain}>
                  <div className={styles.thumbnail}>
                    {c.thumbnail_url ? (
                      <img src={c.thumbnail_url} alt={c.titre} />
                    ) : (
                      <Video size={18} className={styles.placeholderIcon} />
                    )}
                  </div>
                  <div className={styles.mainText}>
                    <span className={styles.mainName}>{c.titre}</span>
                    <span className={styles.subText}>{c.duration_seconds}s • {new Date(c.created_at).toLocaleDateString('fr-FR')}</span>
                  </div>
                </div>

                <div className={styles.cellAdvertiser}>
                  {c.advertiser_nom}
                </div>

                <div className={styles.cellCta}>
                  <span className={styles.ctaLabel}>{c.cta_label || 'En savoir plus'}</span>
                  <span className={styles.ctaUrl}>{c.cta_url.replace(/^https?:\/\//, '')}</span>
                </div>

                <div className={styles.cellStatus}>
                  <span className={`${styles.badge} ${c.statut === 'active' ? styles.badgeActive : styles.badgeInactive}`}>
                    {c.statut === 'active' ? 'Active' : 'Archivée'}
                  </span>
                </div>

                <div className={styles.cellAction}>
                  <button className={styles.iconBtn} onClick={() => openEdit(c)} title="Modifier">
                    <Edit2 size={16} />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {totalPages > 1 && (
        <nav className={styles.pagination}>
          <span className={styles.pageInfo}>
            {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, total)} sur {total}
          </span>
          <div className={styles.pageBtns}>
            <button className={styles.pageBtn} disabled={page <= 1} onClick={() => setPage(p => p - 1)}>
              <ChevronLeft size={16} />
            </button>
            <span className={styles.pageCurrent}>{page} / {totalPages}</span>
            <button className={styles.pageBtn} disabled={page >= totalPages} onClick={() => setPage(p => p + 1)}>
              <ChevronRight size={16} />
            </button>
          </div>
        </nav>
      )}

      <CreativeFormModal
        open={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSubmit={handleSubmit}
        initialData={editingCreative}
        loading={isSubmitting}
      />
    </div>
  )
}