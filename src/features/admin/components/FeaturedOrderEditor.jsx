import { useState, useMemo } from 'react'
import { toast } from 'sonner'
import { Reorder, useDragControls } from 'framer-motion'
import { GripVertical, ChevronUp, ChevronDown } from 'lucide-react'
import Modal from './Modal'
import { adminService } from '../services/adminService'
import styles from './FeaturedOrderEditor.module.css'

const fmt = (n) => Number(n || 0).toLocaleString('fr-FR')

function FeaturedItem({ product, index, total, onMoveUp, onMoveDown }) {
  const controls = useDragControls()
  const hasPromo =
    product.real_price != null &&
    product.promo_price != null &&
    Number(product.real_price) > Number(product.promo_price)

  return (
    <Reorder.Item
      value={product}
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

      <div className={styles.thumb}>
        {product.image_principale
          ? <img src={product.image_principale} alt="" />
          : <span>▢</span>}
      </div>

      <div className={styles.info}>
        <span className={styles.name}>{product.nom}</span>
        <span className={styles.price}>
          {hasPromo && <span className={styles.priceOld}>{fmt(product.real_price)} F</span>}
          <span className={styles.priceNew}>{fmt(product.prix_vente)} FCFA</span>
        </span>
      </div>

      <div className={styles.pos}>#{index + 1}</div>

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

export default function FeaturedOrderEditor({ products, onClose, onSaved }) {
  const initial = useMemo(
    () => products
      .filter(p => p.featured)
      .slice()
      .sort((a, b) => {
        const pa = Number(a.position) || 0
        const pb = Number(b.position) || 0
        if (pa !== pb) return pa - pb
        return new Date(b.date_creation) - new Date(a.date_creation)
      }),
    [products]
  )

  const [items, setItems] = useState(initial)
  const [saving, setSaving] = useState(false)

  const moveUp = (i) => {
    if (i === 0) return
    const next = items.slice()
    ;[next[i - 1], next[i]] = [next[i], next[i - 1]]
    setItems(next)
  }
  const moveDown = (i) => {
    if (i === items.length - 1) return
    const next = items.slice()
    ;[next[i], next[i + 1]] = [next[i + 1], next[i]]
    setItems(next)
  }

  const handleSave = async () => {
    setSaving(true)
    const ids = items.map(p => p.id)
    const { data, error } = await adminService.reorderFeatured(ids)
    setSaving(false)
    if (error) { toast.error(error.message); return }
    if (data?.success) {
      toast.success('Ordre enregistré')
      onSaved()
      onClose()
    } else {
      ;(data?.errors || ['Erreur']).forEach(m => toast.error(m))
    }
  }

  const footer = (
    <>
      <button
        type="button"
        className={styles.btnSecondary}
        onClick={onClose}
        disabled={saving}
      >
        Annuler
      </button>
      <button
        type="button"
        className={styles.btnPrimary}
        onClick={handleSave}
        disabled={saving || items.length === 0}
      >
        {saving ? <><span className={styles.spinner} /> Enregistrement…</> : 'Enregistrer l’ordre'}
      </button>
    </>
  )

  return (
    <Modal
      open
      onClose={onClose}
      title="Réordonner les produits épinglés"
      subtitle="Glissez-déposez ou utilisez les flèches pour définir l’ordre d’affichage en boutique."
      footer={footer}
    >
      {items.length === 0 ? (
        <div className={styles.empty}>
          Aucun produit épinglé. Cochez « Produit mis en avant » dans l’éditeur d’un produit pour l’épingler.
        </div>
      ) : (
        <Reorder.Group
          axis="y"
          values={items}
          onReorder={setItems}
          className={styles.list}
        >
          {items.map((p, i) => (
            <FeaturedItem
              key={p.id}
              product={p}
              index={i}
              total={items.length}
              onMoveUp={() => moveUp(i)}
              onMoveDown={() => moveDown(i)}
            />
          ))}
        </Reorder.Group>
      )}
    </Modal>
  )
}