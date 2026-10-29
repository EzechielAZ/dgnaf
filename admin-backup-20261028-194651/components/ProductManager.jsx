import { useState } from 'react'
import { useAdminProducts } from '../hooks/useAdmin'
import { adminService } from '../services/adminService'
import styles from './ProductManager.module.css'

const EMPTY = {
  nom: '', description_courte: '', description_detaillee: '',
  prix_vente: '', prix_revient: '', real_price: '', promo_price: '',
  stock: '0', image_principale: '', categorie_id: '',
  tags: '', is_digital: false, is_unlock_product: false, featured: false,
}

function Badge({ status }) {
  const cls = status === 'actif' ? styles.badgeSuccess : styles.badgeNeutral
  return <span className={`${styles.badge} ${cls}`}>{status === 'actif' ? 'Actif' : 'Inactif'}</span>
}

function ProductForm({ initial, onClose, onSaved }) {
  const isEdit = !!initial?.id
  const [form, setForm] = useState(() => ({
    ...EMPTY,
    ...(initial || {}),
    description_courte: initial?.description_courte ?? '',
    description_detaillee: initial?.description_detaillee ?? '',
    real_price: initial?.real_price != null ? String(initial.real_price) : '',
    promo_price: initial?.promo_price != null ? String(initial.promo_price) : '',
    categorie_id: initial?.categorie_id ?? '',
    image_principale: initial?.image_principale ?? '',
    tags: Array.isArray(initial?.tags) ? initial.tags.join(', ') : (initial?.tags || ''),
  }))
  const [saving, setSaving] = useState(false)
  const [errors, setErrors] = useState([])
  const [uploadingImage, setUploadingImage] = useState(false)

  const set = (k, v) => setForm(prev => ({ ...prev, [k]: v }))

  const handleImageUpload = async (file) => {
    setUploadingImage(true)
    const { data, error } = await adminService.uploadFile(file, { preset: 'image', category: 'products' })
    if (error) setErrors([error])
    else setForm(prev => ({ ...prev, image_principale: data.publicUrl }))
    setUploadingImage(false)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true); setErrors([])

    const payload = {
      nom: form.nom,
      description_courte: form.description_courte,
      description_detaillee: form.description_detaillee,
      prix_vente: Number(form.prix_vente) || 0,
      prix_revient: Number(form.prix_revient) || 0,
      real_price: form.real_price ? Number(form.real_price) : null,
      promo_price: form.promo_price ? Number(form.promo_price) : null,
      stock: Number(form.stock) || 0,
      image_principale: form.image_principale,
      categorie_id: form.categorie_id || null,
      tags: form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
      is_digital: form.is_digital,
      is_unlock_product: form.is_unlock_product,
      featured: form.featured,
    }

    const { data, error } = isEdit
      ? await adminService.updateProduct(initial.id, payload)
      : await adminService.createProduct(payload)

    setSaving(false)
    if (error) return setErrors([error.message])
    if (data?.success) { onSaved(); onClose() }
    else if (data?.errors) setErrors(data.errors)
  }

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={e => e.stopPropagation()}>
        <header className={styles.modalHeader}>
          <h2>{isEdit ? 'Modifier le produit' : 'Nouveau produit'}</h2>
          <button className={styles.closeBtn} onClick={onClose}>Ã—</button>
        </header>

        <form onSubmit={handleSubmit} className={styles.form}>
          <label className={styles.field}>
            <span>Nom</span>
            <input value={form.nom} onChange={e => set('nom', e.target.value)} required />
          </label>

          <label className={styles.field}>
            <span>Description courte</span>
            <textarea value={form.description_courte} onChange={e => set('description_courte', e.target.value)} rows={2} />
          </label>

          <label className={styles.field}>
            <span>Description detaillee</span>
            <textarea value={form.description_detaillee} onChange={e => set('description_detaillee', e.target.value)} rows={4} />
          </label>

          <div className={styles.row}>
            <label className={styles.field}>
              <span>Prix de vente (FCFA)</span>
              <input type="number" min="0" step="1" value={form.prix_vente}
                     onChange={e => set('prix_vente', e.target.value)} required />
            </label>
            <label className={styles.field}>
              <span>Prix de revient (FCFA)</span>
              <input type="number" min="0" step="1" value={form.prix_revient}
                     onChange={e => set('prix_revient', e.target.value)} required />
            </label>
          </div>

          <div className={styles.row}>
            <label className={styles.field}>
              <span>Prix barre (real_price)</span>
              <input type="number" min="0" step="1" value={form.real_price}
                     onChange={e => set('real_price', e.target.value)} placeholder="optionnel" />
            </label>
            <label className={styles.field}>
              <span>Prix promo (promo_price)</span>
              <input type="number" min="0" step="1" value={form.promo_price}
                     onChange={e => set('promo_price', e.target.value)} placeholder="optionnel" />
            </label>
          </div>
          <small className={styles.hint}>Si promo & real_price fournis, le prix de vente sera ecrase par promo_price.</small>

          <div className={styles.row}>
            <label className={styles.field}>
              <span>Stock</span>
              <input type="number" min="0" step="1" value={form.stock}
                     onChange={e => set('stock', e.target.value)} />
            </label>
            <label className={styles.field}>
              <span>ID categorie (UUID)</span>
              <input value={form.categorie_id} onChange={e => set('categorie_id', e.target.value)} placeholder="optionnel" />
            </label>
          </div>

          <label className={styles.field}>
            <span>Image principale</span>
            <div className={styles.fileRow}>
              <input type="file" accept="image/jpeg,image/png,image/webp"
                     onChange={e => {
                       if (e.target.files[0]) { handleImageUpload(e.target.files[0]); e.target.value = '' }
                     }} />
              {uploadingImage && <span className={styles.filePending}>...</span>}
              {form.image_principale && <span className={styles.fileOk}>OK</span>}
            </div>
          </label>

          <label className={styles.field}>
            <span>Tags (separes par virgule)</span>
            <input value={form.tags} onChange={e => set('tags', e.target.value)} placeholder="formation, business, digital" />
          </label>

          <label className={styles.checkbox}>
            <input type="checkbox" checked={form.is_digital}
                   onChange={e => set('is_digital', e.target.checked)} />
            <span>Produit digital</span>
          </label>
          <label className={styles.checkbox}>
            <input type="checkbox" checked={form.is_unlock_product}
                   onChange={e => set('is_unlock_product', e.target.checked)} />
            <span>Debloque l'acces Academy (digital requis)</span>
          </label>
          <label className={styles.checkbox}>
            <input type="checkbox" checked={form.featured}
                   onChange={e => set('featured', e.target.checked)} />
            <span>Produit mis en avant</span>
          </label>

          {errors.length > 0 && (
            <div className={styles.errors}>
              {errors.map((e, i) => <div key={i}>{e}</div>)}
            </div>
          )}

          <footer className={styles.modalFooter}>
            <button type="button" onClick={onClose} className={styles.btnSecondary}>Annuler</button>
            <button type="submit" className={styles.btnPrimary} disabled={saving}>
              {saving ? 'Enregistrement...' : isEdit ? 'Enregistrer' : 'Creer'}
            </button>
          </footer>
        </form>
      </div>
    </div>
  )
}

export default function ProductManager() {
  const { products, loading, error, reload, publish, remove } = useAdminProducts()
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState(null)

  const openCreate = () => { setEditing(null); setOpen(true) }
  const openEdit   = (p) => { setEditing(p); setOpen(true) }

  const handlePublish = async (id) => {
    const { data } = await publish(id)
    if (!data?.success) alert(data?.errors?.[0] || 'Erreur')
  }

  const handleSoftDelete = async (id) => {
    if (!confirm('Desactiver ce produit ?')) return
    await remove(id, false)
  }

  const handleHardDelete = async (id) => {
    if (!confirm('Supprimer definitivement ? Irreversible.')) return
    const { data } = await remove(id, true)
    if (!data?.success) alert((data?.errors?.[0] || 'Erreur') +
      (data?.blockers ? ` (${data.blockers.join(', ')})` : ''))
  }

  return (
    <>
      <div className={styles.toolbar}>
        <button onClick={openCreate} className={styles.btnPrimary}>+ Nouveau produit</button>
      </div>

      {loading && <div className={styles.state}>Chargement...</div>}
      {error && <div className={styles.stateError}>{error}</div>}
      {!loading && !error && products.length === 0 && (
        <div className={styles.state}>Aucun produit pour le moment.</div>
      )}

      {!loading && products.length > 0 && (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Produit</th><th>Prix</th><th>Marge</th><th>Stock</th><th>Statut</th><th></th>
              </tr>
            </thead>
            <tbody>
              {products.map(p => (
                <tr key={p.id}>
                  <td>
                    <div className={styles.titleCell}>
                      {p.image_principale && <img src={p.image_principale} alt="" className={styles.thumb} />}
                      <div>
                        <div>{p.nom}</div>
                        {p.is_unlock_product && <span className={styles.ageTag}>Academy</span>}
                        {p.is_digital && <span className={styles.ageTag}>Digital</span>}
                      </div>
                    </div>
                  </td>
                  <td>{Number(p.prix_vente).toLocaleString('fr-FR')} F</td>
                  <td>{Number(p.marge || 0).toLocaleString('fr-FR')} F</td>
                  <td>{p.stock}</td>
                  <td><Badge status={p.statut} /></td>
                  <td className={styles.actionsCell}>
                    <button className={styles.linkBtn} onClick={() => openEdit(p)}>Modifier</button>
                    {p.statut === 'inactif' && (
                      <button className={styles.linkBtn} onClick={() => handlePublish(p.id)}>Publier</button>
                    )}
                    {p.statut === 'actif' && (
                      <button className={styles.linkBtnMuted} onClick={() => handleSoftDelete(p.id)}>Desactiver</button>
                    )}
                    <button className={styles.linkBtnDanger} onClick={() => handleHardDelete(p.id)}>Supprimer</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {open && (
        <ProductForm
          key={editing?.id || 'new'}
          initial={editing}
          onClose={() => setOpen(false)}
          onSaved={reload}
        />
      )}
    </>
  )
}
