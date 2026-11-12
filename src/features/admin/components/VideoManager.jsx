import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { ExternalLink, ChevronRight, ListOrdered } from 'lucide-react'
import { useAdminVideos } from '../hooks/useAdmin'
import AdminToolbar from './AdminToolbar'
import ConfirmDialog from './ConfirmDialog'
import VideoEditor from './VideoEditor'
import VideoEditorSkeleton from './VideoEditorSkeleton'
import styles from './VideoManager.module.css'

const TYPES = {
  permanente: 'Permanente',
  hebdomadaire: 'Hebdomadaire',
  presentation_produit: 'Présentation produit',
  marketing_affilie: 'Marketing affilié',
}
const STATUS = { brouillon: 'Brouillon', publie: 'Publiée', archive: 'Archivée' }

const STATUT_OPTIONS = [
  { value: '', label: 'Statut' },
  { value: 'brouillon', label: 'Brouillons' },
  { value: 'publie', label: 'Publiées' },
  { value: 'archive', label: 'Archivées' },
]
const TYPE_OPTIONS = [
  { value: '', label: 'Type' },
  { value: 'permanente', label: 'Permanentes' },
  { value: 'hebdomadaire', label: 'Hebdomadaires' },
  { value: 'presentation_produit', label: 'Présentations produit' },
  { value: 'marketing_affilie', label: 'Marketing affilié' },
]
const MODULE_OPTIONS = [
  { value: '', label: 'Module' },
  { value: 'ecommerce', label: 'E-commerce' },
  { value: 'fondation', label: 'Fondation' },
]

function Badge({ status }) {
  const cls = status === 'publie' ? styles.badgeSuccess
    : status === 'brouillon' ? styles.badgeWarning
    : styles.badgeNeutral
  return <span className={`${styles.badge} ${cls}`}>{STATUS[status] || status}</span>
}

export default function VideoManager() {
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [filterStatut, setFilterStatut] = useState('')
  const [filterType, setFilterType] = useState('')
  const [filterModule, setFilterModule] = useState('')

  useEffect(() => {
    setPage(1)
  }, [search, filterStatut, filterType, filterModule])

  const {
    videos, total, pageSize, totalPages,
    loading, error, reload, publish, update, remove, getById,
  } = useAdminVideos({
    page, search, statut: filterStatut, type: filterType, module: filterModule, pageSize: 20,
  })

  const [editing, setEditing] = useState(null)
  const [editorOpen, setEditorOpen] = useState(false)
  const [opening, setOpening] = useState(null)
  const [confirm, setConfirm] = useState(null)

  // Vérifie s'il y a au moins une vidéo hebdomadaire dans la liste actuelle
  const hasWeeklyVideos = videos.some(v => v.type === 'hebdomadaire')

  const openCreate = () => { setEditing(null); setEditorOpen(true) }

  const openEdit = async (video) => {
    setOpening(video.id)
    try {
      const { data, error } = await getById(video.id)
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
    if (data?.success) toast.success('Vidéo publiée')
    else toast.error(data?.errors?.[0] || 'Erreur')
  }

  const handleArchive = (id) => {
    setConfirm({
      title: 'Archiver cette vidéo ?',
      message: 'Elle ne sera plus visible sur la plateforme mais pourra être restaurée.',
      confirmLabel: 'Archiver',
      onConfirm: async () => {
        setConfirm(null)
        const { data } = await remove(id, false)
        if (data?.success) toast.success('Vidéo archivée')
        else toast.error(data?.errors?.[0] || 'Erreur')
      },
    })
  }

  const handleUnarchive = async (id) => {
    const { data } = await update(id, { statut: 'brouillon' })
    if (data?.success) toast.success('Vidéo désarchivée')
    else toast.error(data?.errors?.[0] || 'Erreur')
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
        if (data?.success) {
          toast.success('Vidéo supprimée')
          if (videos.length === 1 && page > 1) setPage(page - 1)
        } else {
          const msg = (data?.errors?.[0] || 'Erreur') + (data?.blockers ? ` (${data.blockers.join(', ')})` : '')
          toast.error(msg)
        }
      },
    })
  }

  const busy = !!opening

  return (
    <div className={styles.page}>
      <header className={styles.pageHeader}>
        <div className={styles.pageHeaderText}>
          <h1 className={styles.title}>Vidéos</h1>
          <p className={styles.subtitle}>Gérez le catalogue vidéo de la plateforme</p>
        </div>
        <div className={styles.pageActions}>
          <button onClick={openCreate} className={styles.btnCreate}>+ Vidéo</button>
        </div>
      </header>

      <AdminToolbar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Rechercher une vidéo…"
        filters={[
          { key: 'statut', label: 'Statut', value: filterStatut, onChange: setFilterStatut, options: STATUT_OPTIONS },
          { key: 'type', label: 'Type', value: filterType, onChange: setFilterType, options: TYPE_OPTIONS },
          { key: 'module', label: 'Module', value: filterModule, onChange: setFilterModule, options: MODULE_OPTIONS },
        ]}
      />

      {/* ── Bannière Parcours Séquentiel ── */}
      {!loading && hasWeeklyVideos && (
        <Link to="/admin/sequence" className={styles.sequenceBanner}>
          <div className={styles.sequenceBannerIcon}>
            <ListOrdered size={20} />
          </div>
          <div className={styles.sequenceBannerText}>
            <span className={styles.sequenceBannerTitle}>Gérer le parcours des vidéos hebdomadaires</span>
            <span className={styles.sequenceBannerSubtitle}>Définissez l'ordre de lecture et les délais de déblocage</span>
          </div>
          <ChevronRight size={18} className={styles.sequenceBannerArrow} />
        </Link>
      )}

      {loading && (
        <div className={styles.grid}>
          {[0, 1, 2, 3].map(i => <div key={i} className={styles.skeleton} />)}
        </div>
      )}
      {error && <div className={styles.stateError}>{error}</div>}
      {!loading && !error && videos.length === 0 && (
        <div className={styles.state}>
          {search || filterStatut || filterType || filterModule
            ? 'Aucune vidéo ne correspond à ces critères.'
            : 'Aucune vidéo. Créez la première avec le bouton + Vidéo.'}
        </div>
      )}

      {!loading && videos.length > 0 && (
        <>
          <div className={styles.grid}>
            {videos.map(v => {
              const isPublished = v.statut === 'publie'
              return (
                <article key={v.id} className={styles.card}>
                  <div className={styles.media}>
                    {v.thumbnail_url
                      ? <img src={v.thumbnail_url} alt="" className={styles.mediaImg} loading="lazy" />
                      : <span className={styles.mediaEmpty}>▶</span>}
                    {v.duree && <span className={styles.duration}>{v.duree}</span>}
                  </div>

                  <div className={styles.body}>
                    <h3 className={styles.name}>{v.titre}</h3>
                    <div className={styles.meta}>{TYPES[v.type] || v.type} — {v.module}</div>
                    <div className={styles.chips}>
                      <Badge status={v.statut} />
                      {v.restricted && <span className={styles.ageTag}>18+</span>}
                    </div>
                  </div>

                  {isPublished ? (
                    <a
                      href={`/video-rewards/play/${v.id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.preview}
                    >
                      <ExternalLink size={13} strokeWidth={2} />
                      Voir la vidéo
                    </a>
                  ) : (
                    <div className={`${styles.preview} ${styles.previewDisabled}`}>
                      <ExternalLink size={13} strokeWidth={2} />
                      Publiez pour prévisualiser
                    </div>
                  )}

                  <div className={styles.actions}>
                    <button className={styles.act} onClick={() => openEdit(v)} disabled={busy}>
                      {opening === v.id ? <span className={styles.actSpinner} /> : 'Modifier'}
                    </button>
                    {v.statut === 'brouillon' && (
                      <button className={`${styles.act} ${styles.actPrimary}`} onClick={() => handlePublish(v.id)}>Publier</button>
                    )}
                    {v.statut === 'publie' && (
                      <button className={`${styles.act} ${styles.actMuted}`} onClick={() => handleArchive(v.id)}>Archiver</button>
                    )}
                    {v.statut === 'archive' && (
                      <button className={`${styles.act} ${styles.actPrimary}`} onClick={() => handleUnarchive(v.id)}>Désarchiver</button>
                    )}
                    <button className={`${styles.act} ${styles.actDanger}`} onClick={() => handleDelete(v.id)}>Supprimer</button>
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

      {opening && <VideoEditorSkeleton onClose={() => setOpening(null)} />}

      {editorOpen && (
        <VideoEditor
          key={editing?.id || 'new'}
          initial={editing}
          onClose={() => setEditorOpen(false)}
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