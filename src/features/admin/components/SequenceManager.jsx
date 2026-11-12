import { useState, useMemo, useEffect } from 'react'
import { toast } from 'sonner'
import { Reorder, useDragControls } from 'framer-motion'
import { GripVertical, ChevronUp, ChevronDown, Clock, ChevronRight } from 'lucide-react'
import { useAdminSequence } from '../hooks/useAdmin'
import ConfirmDialog from './ConfirmDialog'
import styles from './SequenceManager.module.css'

function SequenceItem({ video, index, total, onMoveUp, onMoveDown, onOpenDelay }) {
    const controls = useDragControls()
    const hasCustomDelay = video.unlock_after_hours != null

    return (
        <Reorder.Item
            value={video}
            dragListener={false}
            dragControls={controls}
            className={styles.item}
            whileDrag={{ scale: 1.02, boxShadow: '0 12px 32px rgba(0, 0, 0, 0.15)' }}
        >
            <button
                type="button"
                className={styles.handle}
                onPointerDown={(e) => controls.start(e)}
                aria-label="Glisser pour réordonner"
            >
                <GripVertical size={16} />
            </button>

            <div className={styles.position}>#{index + 1}</div>

            <div className={styles.thumb}>
                {video.thumbnail_url
                    ? <img src={video.thumbnail_url} alt="" />
                    : <span>▶</span>}
            </div>

            <div className={styles.info}>
                <span className={styles.title}>{video.titre}</span>
                <span className={styles.meta}>
                    {video.duree || '—'}
                    {hasCustomDelay && (
                        <> · <strong>{video.unlock_after_hours}h</strong></>
                    )}
                </span>
            </div>

            <button
                type="button"
                className={styles.delayBtn}
                onClick={() => onOpenDelay(video)}
                title="Configurer le délai de déblocage"
            >
                <Clock size={13} />
                <span>{hasCustomDelay ? `${video.unlock_after_hours}h` : 'Défaut'}</span>
            </button>

            <div className={styles.arrows}>
                <button
                    type="button"
                    className={styles.arrowBtn}
                    onClick={onMoveUp}
                    disabled={index === 0}
                    aria-label="Monter"
                >
                    <ChevronUp size={14} />
                </button>
                <button
                    type="button"
                    className={styles.arrowBtn}
                    onClick={onMoveDown}
                    disabled={index === total - 1}
                    aria-label="Descendre"
                >
                    <ChevronDown size={14} />
                </button>
            </div>
        </Reorder.Item>
    )
}

function DelayModal({ video, onClose, onSave }) {
    const [hours, setHours] = useState(video.unlock_after_hours ?? '')
    const [saving, setSaving] = useState(false)

    const handleSave = async () => {
        setSaving(true)
        const value = hours === '' ? null : parseInt(hours, 10)
        if (value !== null && (isNaN(value) || value < 0)) {
            toast.error('Le délai doit être un nombre positif')
            setSaving(false)
            return
        }
        await onSave(video.id, value)
        setSaving(false)
    }

    return (
        <div className={styles.modalOverlay} onClick={onClose}>
            <div className={styles.modal} onClick={e => e.stopPropagation()}>
                <h3 className={styles.modalTitle}>Délai de déblocage</h3>
                <p className={styles.modalSub}>{video.titre}</p>

                <label className={styles.modalLabel}>
                    Délai en heures (vide = utilise le défaut global)
                    <input
                        type="number"
                        min="0"
                        className={styles.modalInput}
                        value={hours}
                        onChange={e => setHours(e.target.value)}
                        placeholder="Ex: 168 pour 7 jours"
                        autoFocus
                    />
                </label>

                <p className={styles.modalHint}>
                    Rappel : 24h = journalier · 168h = hebdomadaire · 0h = immédiat
                </p>

                <div className={styles.modalActions}>
                    <button type="button" className={styles.btnGhost} onClick={onClose} disabled={saving}>
                        Annuler
                    </button>
                    <button type="button" className={styles.btnPrimary} onClick={handleSave} disabled={saving}>
                        {saving ? 'Enregistrement…' : 'Enregistrer'}
                    </button>
                </div>
            </div>
        </div>
    )
}

export default function SequenceManager() {
    const { videos, loading, error, reload, reorder, setDelay } = useAdminSequence()
    const [items, setItems] = useState(null)
    const [dirty, setDirty] = useState(false)
    const [saving, setSaving] = useState(false)
    const [delayVideo, setDelayVideo] = useState(null)
    const [confirmReorder, setConfirmReorder] = useState(false)

    // Sync state local quand les données arrivent
    useEffect(() => {
        if (videos) {
            setItems(videos)
            setDirty(false)
        }
    }, [videos])

    const unpositioned = useMemo(() => {
        if (!items) return []
        return items.filter(v => v.sequence_position == null)
    }, [items])

    const moveUp = (i) => {
        if (i === 0) return
        const next = items.slice()
            ;[next[i - 1], next[i]] = [next[i], next[i - 1]]
        setItems(next)
        setDirty(true)
    }

    const moveDown = (i) => {
        if (i === items.length - 1) return
        const next = items.slice()
            ;[next[i], next[i + 1]] = [next[i + 1], next[i]]
        setItems(next)
        setDirty(true)
    }

    const handleReorder = (newItems) => {
        setItems(newItems)
        setDirty(true)
    }

    const handleSaveOrder = async () => {
        setSaving(true)
        const ids = items.map(v => v.id)
        const { data, error } = await reorder(ids)
        setSaving(false)
        setConfirmReorder(false)
        if (error) { toast.error(error.message); return }
        if (data?.success) {
            toast.success(`Parcours mis à jour (${data.count} vidéos)`)
            setDirty(false)
            reload()
        } else {
            ; (data?.errors || ['Erreur']).forEach(m => toast.error(m))
        }
    }

    const handleDelaySave = async (videoId, hours) => {
        const { data, error } = await setDelay(videoId, hours)
        if (error) { toast.error(error.message); return }
        if (data?.success) {
            toast.success('Délai mis à jour')
            setDelayVideo(null)
            reload()
            // Reset local state pour forcer le re-render avec nouvelles valeurs
            setItems(null)
        } else {
            toast.error(data?.errors?.[0] || 'Erreur')
        }
    }

    if (loading) {
        return (
            <div className={styles.state}>
                <div className={styles.skeleton} />
                <div className={styles.skeleton} />
                <div className={styles.skeleton} />
            </div>
        )
    }

    if (error) {
        return <div className={styles.stateError}>{error}</div>
    }

    if (!items || items.length === 0) {
        return (
            <div className={styles.state}>
                Aucune vidéo hebdomadaire publiée. Créez et publiez des vidéos hebdo pour les organiser en parcours.
            </div>
        )
    }

    return (
        <>
            <div className={styles.header}>
                <div className={styles.headerInfo}>
                    <span className={styles.count}>{items.length}</span>
                    <span className={styles.countLabel}>
                        vidéos dans le parcours
                        {unpositioned.length > 0 && (
                            <span className={styles.warning}> · {unpositioned.length} non positionnée{unpositioned.length > 1 ? 's' : ''}</span>
                        )}
                    </span>
                </div>

                <div className={styles.headerActions}>
                    {dirty && <span className={styles.unsavedBadge}>Modifications non enregistrées</span>}
                    <button
                        className={styles.btnSave}
                        onClick={() => setConfirmReorder(true)}
                        disabled={!dirty || saving}
                    >
                        {saving ? 'Enregistrement…' : 'Enregistrer l’ordre'}
                    </button>
                </div>
            </div>

            <Reorder.Group axis="y" values={items} onReorder={handleReorder} className={styles.list}>
                {items.map((v, i) => (
                    <SequenceItem
                        key={v.id}
                        video={v}
                        index={i}
                        total={items.length}
                        onMoveUp={() => moveUp(i)}
                        onMoveDown={() => moveDown(i)}
                        onOpenDelay={setDelayVideo}
                    />
                ))}
            </Reorder.Group>

            {delayVideo && (
                <DelayModal
                    video={delayVideo}
                    onClose={() => setDelayVideo(null)}
                    onSave={handleDelaySave}
                />
            )}

            <ConfirmDialog
                open={confirmReorder}
                title="Enregistrer l’ordre du parcours ?"
                message={`Les ${items.length} vidéos seront renumérotées de 1 à ${items.length} dans l’ordre actuel. Les utilisateurs verront la V1 en premier.`}
                confirmLabel="Enregistrer"
                onConfirm={handleSaveOrder}
                onCancel={() => setConfirmReorder(false)}
            />
        </>
    )
}