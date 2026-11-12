import { useState, useEffect } from 'react'
import { toast } from 'sonner'
import { Plus, MoreVertical, Edit2, Trash2, Building2, ChevronLeft, ChevronRight } from 'lucide-react'
import { useAdminAdvertisers } from '../hooks/useAdminAds'
import AdminToolbar from '../components/AdminToolbar'
import ConfirmDialog from '../components/ConfirmDialog'
import AdvertiserFormModal from '../components/AdvertiserFormModal'
import styles from './AdminAdvertisers.module.css'

const STATUS_TABS = [
  { value: '', label: 'Tous' },
  { value: 'active', label: 'Actifs' },
  { value: 'inactive', label: 'Inactifs' },
]

export default function AdminAdvertisers() {
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [filterStatut, setFilterStatut] = useState('')
  
  // Modales
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingAdvertiser, setEditingAdvertiser] = useState(null)
  const [confirmDelete, setConfirmDelete] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [menuOpen, setMenuOpen] = useState(null)

  useEffect(() => { setPage(1) }, [search, filterStatut])

  const {
    advertisers, total, pageSize, totalPages, loading, error,
    create, update, remove, reload
  } = useAdminAdvertisers({ page, search, statut: filterStatut })

  // ── Création / Édition ──
  const handleSubmit = async (formData) => {
    setIsSubmitting(true)
    let res
    if (editingAdvertiser) {
      res = await update(editingAdvertiser.id, formData)
    } else {
      res = await create(formData)
    }
    setIsSubmitting(false)

    if (res.data?.success) {
      toast.success(editingAdvertiser ? 'Annonceur mis à jour' : 'Annonceur créé avec succès')
      setIsFormOpen(false)
      setEditingAdvertiser(null)
    } else {
      toast.error(res.data?.errors?.[0] || res.error?.message || 'Une erreur est survenue')
    }
  }

  const handleDelete = async () => {
    if (!confirmDelete) return
    const res = await remove(confirmDelete.id)
    setConfirmDelete(null)
    if (res.data?.success) {
      toast.success('Annonceur supprimé')
    } else {
      toast.error(res.data?.errors?.[0] || 'Erreur lors de la suppression')
    }
  }

  const openEdit = (adv) => {
    setEditingAdvertiser(adv)
    setIsFormOpen(true)
    setMenuOpen(null)
  }

  const openCreate = () => {
    setEditingAdvertiser(null)
    setIsFormOpen(true)
  }

  // Menu contextuel simplifié
  const toggleMenu = (id) => {
    setMenuOpen(prev => prev === id ? null : id)
  }

  const hasFilters = Boolean(search || filterStatut)
  const resetFilters = () => { setSearch(''); setFilterStatut('') }

  return (
    <div className={styles.page} onClick={() => menuOpen && setMenuOpen(null)}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Annonceurs</h1>
          <p className={styles.subtitle}>Gérez les marques et entreprises qui diffusent des publicités.</p>
        </div>
        <button className={styles.btnCreate} onClick={openCreate}>
          <Plus size={16} /> Nouvel annonceur
        </button>
      </header>

      <AdminToolbar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Rechercher un annonceur..."
      />

      <div className={styles.metaBar}>
        <div className={styles.tabs} role="group">
          {STATUS_TABS.map(t => (
            <button
              key={t.value}
              type="button"
              onClick={() => setFilterStatut(t.value)}
              className={`${styles.tab} ${filterStatut === t.value ? styles.tabActive : ''}`}
            >
              {t.label}
            </button>
          ))}
        </div>
        {total > 0 && !loading && (
          <span className={styles.count}>{total} annonceur{total > 1 ? 's' : ''}</span>
        )}
      </div>

      {error && <div className={styles.stateError}>{error}</div>}

      {loading && advertisers.length === 0 && (
        <div className={styles.card}>
          {[1, 2, 3].map(i => <div key={i} className={styles.skeleton} />)}
        </div>
      )}

      {!loading && advertisers.length === 0 && (
        <div className={styles.emptyState}>
          <Building2 size={32} className={styles.emptyIcon} />
          <h3 className={styles.emptyTitle}>Aucun annonceur</h3>
          <p className={styles.emptyDesc}>
            {hasFilters ? 'Aucun résultat pour ces filtres.' : 'Commencez par ajouter votre premier annonceur.'}
          </p>
          {hasFilters && <button className={styles.linkBtn} onClick={resetFilters}>Réinitialiser les filtres</button>}
        </div>
      )}

      {advertisers.length > 0 && (
        <div className={styles.card}>
          <div className={styles.head}>
            <span>Annonceur</span>
            <span>Contact</span>
            <span>Statut</span>
            <span>Ajouté le</span>
            <span />
          </div>
          <ul className={styles.list}>
            {advertisers.map(adv => (
              <li key={adv.id} className={styles.row}>
                <div className={styles.cellMain}>
                  <div className={styles.avatar}>
                    {adv.logo_url ? (
                      <img src={adv.logo_url} alt={adv.nom} />
                    ) : (
                      adv.nom.charAt(0).toUpperCase()
                    )}
                  </div>
                  <div className={styles.mainText}>
                    <span className={styles.mainName}>{adv.nom}</span>
                    {adv.site_url && (
                      <a href={adv.site_url} target="_blank" rel="noopener noreferrer" className={styles.mainLink}>
                        {adv.site_url.replace(/^https?:\/\//, '')}
                      </a>
                    )}
                  </div>
                </div>

                <div className={styles.cellContact}>
                  <span>{adv.email_contact || '—'}</span>
                  <span className={styles.subText}>{adv.telephone_contact || ''}</span>
                </div>

                <div className={styles.cellStatus}>
                  <span className={`${styles.badge} ${adv.statut === 'active' ? styles.badgeActive : styles.badgeInactive}`}>
                    {adv.statut === 'active' ? 'Actif' : 'Inactif'}
                  </span>
                </div>

                <div className={styles.cellDate}>
                  {new Date(adv.created_at).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })}
                </div>

                <div className={styles.cellAction}>
                  <button 
                    className={styles.kebab} 
                    onClick={(e) => { e.stopPropagation(); toggleMenu(adv.id); }}
                  >
                    <MoreVertical size={18} />
                  </button>
                  
                  {menuOpen === adv.id && (
                    <div className={styles.menu} onClick={e => e.stopPropagation()}>
                      <button onClick={() => openEdit(adv)} className={styles.menuItem}>
                        <Edit2 size={15} /> Modifier
                      </button>
                      <button onClick={() => { setConfirmDelete(adv); setMenuOpen(null); }} className={`${styles.menuItem} ${styles.toneDanger}`}>
                        <Trash2 size={15} /> Supprimer
                      </button>
                    </div>
                  )}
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

      <AdvertiserFormModal
        open={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSubmit={handleSubmit}
        initialData={editingAdvertiser}
        loading={isSubmitting}
      />

      <ConfirmDialog
        open={!!confirmDelete}
        title="Supprimer cet annonceur ?"
        message={confirmDelete ? `L'annonceur "${confirmDelete.nom}" sera désactivé et masqué de la liste. Ses campagnes existantes seront conservées mais ne pourront plus tourner.` : ''}
        confirmLabel="Supprimer"
        danger
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(null)}
      />
    </div>
  )
}