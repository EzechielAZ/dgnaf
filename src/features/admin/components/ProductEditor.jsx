import { useState, useEffect, useMemo } from 'react'
import { toast } from 'sonner'
import { Tag, AlertTriangle, CheckCircle2 } from 'lucide-react'
import Modal from './Modal'
import FilePicker from './FilePicker'
import FormSelect from './FormSelect'
import { Section, FormField, FormInput, FormTextarea, FormToggle, FormRow } from './FormFields'
import { adminService } from '../services/adminService'
import { supabase } from '../../../shared/lib/supabase'
import styles from './ProductEditor.module.css'

const EMPTY = {
  nom: '', description_courte: '', description_detaillee: '',
  image_principale: '',
  is_promo: false,
  prix_vente: '',           // when not promo
  real_price: '',           // when promo (crossed)
  promo_price: '',          // when promo (paid)
  prix_revient: '',
  stock: '0',
  categorie_id: '',
  tags: '',
  is_digital: false,
  is_unlock_product: false,
  featured: false,
}

const fmt = (n) => Number(n || 0).toLocaleString('fr-FR')

function PricePreview({ form }) {
  const sale = form.is_promo
    ? Number(form.promo_price) || 0
    : Number(form.prix_vente) || 0
  const real = Number(form.real_price) || 0
  const cost = Number(form.prix_revient) || 0
  const marge = sale - cost
  const hasData = sale > 0 && cost > 0
  const margeOk = hasData && marge >= 0

  return (
    <div className={styles.preview}>
      <div className={styles.previewRow}>
        <span className={styles.previewLabel}>Prix client</span>
        <span className={styles.previewValue}>
          {form.is_promo && real > sale && (
            <span className={styles.previewOld}>{fmt(real)} F</span>
          )}
          <span className={styles.previewNew}>{fmt(sale)} FCFA</span>
        </span>
      </div>

      <div className={styles.previewDivider} />

      <div className={styles.previewRow}>
        <span className={styles.previewLabel}>Marge unitaire</span>
        {hasData ? (
          <span className={`${styles.previewMarge} ${margeOk ? styles.margeOk : styles.margeBad}`}>
            {margeOk ? <CheckCircle2 size={14} /> : <AlertTriangle size={14} />}
            {margeOk ? '+' : ''}{fmt(marge)} FCFA
          </span>
        ) : (
          <span className={styles.previewMuted}>Renseignez les prix</span>
        )}
      </div>

      {hasData && !margeOk && (
        <div className={styles.previewWarn}>
          <AlertTriangle size={14} />
          <span>Marge négative : le prix de revient dépasse le prix de vente.</span>
        </div>
      )}
    </div>
  )
}

export default function ProductEditor({ initial, onClose, onSaved }) {
  const isEdit = !!initial?.id

  const [form, setForm] = useState(() => {
    const initialIsPromo =
      initial?.real_price != null &&
      initial?.promo_price != null &&
      Number(initial.real_price) > Number(initial.promo_price)

    return {
      ...EMPTY,
      ...(initial || {}),
      description_courte: initial?.description_courte ?? '',
      description_detaillee: initial?.description_detaillee ?? '',
      prix_vente: initial?.prix_vente != null ? String(initial.prix_vente) : '',
      prix_revient: initial?.prix_revient != null ? String(initial.prix_revient) : '',
      real_price: initial?.real_price != null ? String(initial.real_price) : '',
      promo_price: initial?.promo_price != null ? String(initial.promo_price) : '',
      stock: initial?.stock != null ? String(initial.stock) : '0',
      categorie_id: initial?.categorie_id ?? '',
      image_principale: initial?.image_principale ?? '',
      tags: Array.isArray(initial?.tags) ? initial.tags.join(', ') : (initial?.tags || ''),
      is_promo: initialIsPromo,
      is_digital: !!initial?.is_digital,
      is_unlock_product: !!initial?.is_unlock_product,
      featured: !!initial?.featured,
    }
  })

  const [categories, setCategories] = useState([])
  const [saving, setSaving] = useState(false)
  const [uploadingImage, setUploadingImage] = useState(false)
  const [fieldErrors, setFieldErrors] = useState({})

  const set = (k, v) => setForm(prev => ({ ...prev, [k]: v }))

  // Charge les catégories
  useEffect(() => {
    supabase
      .from('product_categories')
      .select('id,nom,parent_id')
      .eq('is_active', true)
      .order('position')
      .then(({ data }) => setCategories(data || []))
  }, [])

  const categoryOptions = useMemo(() => {
    if (!categories.length) return []
    const byParent = {}
    categories.forEach(c => {
      const key = c.parent_id || 'root'
      if (!byParent[key]) byParent[key] = []
      byParent[key].push(c)
    })
    const flat = []
    const walk = (parentId, depth) => {
      const items = byParent[parentId || 'root'] || []
      items.forEach(c => {
        flat.push({
          value: c.id,
          label: (depth > 0 ? '— '.repeat(depth) : '') + c.nom,
        })
        walk(c.id, depth + 1)
      })
    }
    walk(null, 0)
    return flat
  }, [categories])

  const togglePromo = (on) => {
    setForm(prev => {
      if (on) {
        const base = String(prev.prix_vente || '')
        return {
          ...prev,
          is_promo: true,
          real_price: prev.real_price || base,
          promo_price: prev.promo_price || base,
        }
      }
      return {
        ...prev,
        is_promo: false,
        prix_vente: prev.promo_price || prev.prix_vente,
        real_price: '',
        promo_price: '',
      }
    })
  }

  const handleImageUpload = async (file) => {
    const { data, error } = await adminService.uploadFile(file, { preset: 'image', category: 'products' })
    if (error) throw new Error(error)
    setForm(prev => ({ ...prev, image_principale: data.publicUrl }))
  }

  const validate = () => {
    const e = {}
    if (!form.nom.trim()) e.nom = 'Nom requis'
    if (!form.image_principale) e.image_principale = 'Image principale requise'
    if (!form.prix_revient || Number(form.prix_revient) < 0) e.prix_revient = 'Prix de revient requis'

    if (form.is_promo) {
      if (!form.real_price || Number(form.real_price) <= 0) {
        e.real_price = 'Prix normal requis'
      }
      if (!form.promo_price || Number(form.promo_price) <= 0) {
        e.promo_price = 'Prix promo requis'
      }
      if (
        form.real_price && form.promo_price &&
        Number(form.real_price) <= Number(form.promo_price)
      ) {
        e.real_price = 'Le prix normal doit être supérieur au prix promo'
      }
    } else {
      if (!form.prix_vente || Number(form.prix_vente) <= 0) {
        e.prix_vente = 'Prix de vente requis'
      }
    }

    setFieldErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = async (e) => {
    e?.preventDefault()
    if (!validate()) return
    setSaving(true)

    const payload = {
      nom: form.nom.trim(),
      description_courte: form.description_courte.trim() || null,
      description_detaillee: form.description_detaillee.trim() || null,
      image_principale: form.image_principale,
      prix_vente: form.is_promo
        ? Number(form.promo_price)
        : Number(form.prix_vente),
      prix_revient: Number(form.prix_revient),
      real_price: form.is_promo ? Number(form.real_price) : null,
      promo_price: form.is_promo ? Number(form.promo_price) : null,
      stock: Number(form.stock) || 0,
      categorie_id: form.categorie_id || null,
      tags: form.tags
        ? form.tags.split(',').map(t => t.trim()).filter(Boolean)
        : [],
      is_digital: form.is_digital,
      is_unlock_product: form.is_unlock_product,
      featured: form.featured,
    }

    const { data, error } = isEdit
      ? await adminService.updateProduct(initial.id, payload)
      : await adminService.createProduct(payload)

    setSaving(false)
    if (error) { toast.error(error.message); return }
    if (data?.success) {
      toast.success(isEdit ? 'Produit mis à jour' : 'Produit créé')
      onSaved(); onClose()
    } else if (data?.errors) {
      data.errors.forEach(msg => toast.error(msg))
    }
  }

  const canSubmit = !saving && !uploadingImage

  const footer = (
    <>
      <button type="button" className={styles.btnSecondary} onClick={onClose} disabled={saving}>
        Annuler
      </button>
      <button type="button" className={styles.btnPrimary} onClick={handleSubmit} disabled={!canSubmit}>
        {saving
          ? <><span className={styles.spinner} /> Enregistrement…</>
          : isEdit ? 'Enregistrer les modifications' : 'Créer le produit'}
      </button>
    </>
  )

  return (
    <Modal
      open
      onClose={onClose}
      title={isEdit ? 'Modifier le produit' : 'Nouveau produit'}
      subtitle={isEdit
        ? 'Mettez à jour les informations ci-dessous.'
        : 'Renseignez les informations du nouveau produit.'}
      footer={footer}
    >
      <form onSubmit={handleSubmit} className={styles.form}>
        <Section title="Informations">
          <FormField label="Nom" error={fieldErrors.nom}>
            <FormInput
              value={form.nom}
              onChange={e => set('nom', e.target.value)}
              placeholder="Ex. Formation Academy — Pack complet"
              error={!!fieldErrors.nom}
              autoFocus
            />
          </FormField>

          <FormField label="Description courte">
            <FormTextarea
              value={form.description_courte}
              onChange={e => set('description_courte', e.target.value)}
              placeholder="Résumé en une ou deux phrases, visible dans la liste produits."
              rows={2}
            />
          </FormField>

          <FormField label="Description détaillée">
            <FormTextarea
              value={form.description_detaillee}
              onChange={e => set('description_detaillee', e.target.value)}
              placeholder="Description complète visible sur la fiche produit. Utilisez plusieurs paragraphes pour détailler les caractéristiques."
              rows={6}
            />
          </FormField>
        </Section>

        <Section title="Image principale">
          <FormField label="Image de couverture" error={fieldErrors.image_principale}>
            <FilePicker
              kind="image"
              accept="image/jpeg,image/png,image/webp"
              value={form.image_principale}
              onFile={handleImageUpload}
              onBusy={setUploadingImage}
            />
          </FormField>
        </Section>

        <Section title="Prix">
          <FormToggle
            checked={form.is_promo}
            onChange={togglePromo}
            label="Ce produit est en promotion"
            description="Cochez si le produit bénéficie d'un prix réduit temporaire."
          />

          {!form.is_promo && (
            <FormField label="Prix de vente" hint="Ce que le client paie." error={fieldErrors.prix_vente}>
              <FormInput
                type="number"
                min="0"
                step="1"
                value={form.prix_vente}
                onChange={e => set('prix_vente', e.target.value)}
                placeholder="ex. 25000"
                error={!!fieldErrors.prix_vente}
              />
            </FormField>
          )}

          {form.is_promo && (
            <FormRow>
              <FormField label="Prix normal" hint="Affiché barré (prix avant promo)." error={fieldErrors.real_price}>
                <FormInput
                  type="number"
                  min="0"
                  step="1"
                  value={form.real_price}
                  onChange={e => set('real_price', e.target.value)}
                  placeholder="ex. 50000"
                  error={!!fieldErrors.real_price}
                />
              </FormField>
              <FormField label="Prix promo" hint="Ce que le client paie réellement." error={fieldErrors.promo_price}>
                <FormInput
                  type="number"
                  min="0"
                  step="1"
                  value={form.promo_price}
                  onChange={e => set('promo_price', e.target.value)}
                  placeholder="ex. 25000"
                  error={!!fieldErrors.promo_price}
                />
              </FormField>
            </FormRow>
          )}

          <FormField
            label="Prix de revient"
            hint="Coût d'achat du produit (ce qu'il vous coûte). La marge est calculée automatiquement : prix de vente − prix de revient."
            error={fieldErrors.prix_revient}
          >
            <FormInput
              type="number"
              min="0"
              step="1"
              value={form.prix_revient}
              onChange={e => set('prix_revient', e.target.value)}
              placeholder="ex. 8000"
              error={!!fieldErrors.prix_revient}
            />
          </FormField>

          <PricePreview form={form} />
        </Section>

        <Section title="Stock et classification">
          <FormRow>
            <FormField label="Stock disponible">
              <FormInput
                type="number"
                min="0"
                step="1"
                value={form.stock}
                onChange={e => set('stock', e.target.value)}
                placeholder="0"
              />
            </FormField>

            <FormField label="Catégorie">
              <FormSelect
                value={form.categorie_id}
                onChange={v => set('categorie_id', v)}
                options={categoryOptions}
                placeholder="Aucune catégorie"
              />
            </FormField>
          </FormRow>

          <FormField label="Tags" hint="Séparez par des virgules (ex. formation, business, digital).">
            <FormInput
              value={form.tags}
              onChange={e => set('tags', e.target.value)}
              placeholder="formation, business, digital"
            />
          </FormField>
        </Section>

        <Section title="Options">
          <FormToggle
            checked={form.is_digital}
            onChange={v => {
              set('is_digital', v)
              if (!v) set('is_unlock_product', false)
            }}
            label="Produit digital"
            description="Produit sans stock physique (PDF, formation en ligne, licence…)."
          />

          {form.is_digital && (
            <FormToggle
              checked={form.is_unlock_product}
              onChange={v => set('is_unlock_product', v)}
              label="Débloque l'accès Academy"
              description="L'achat de ce produit déverrouille l'espace Academy pour l'utilisateur."
            />
          )}

          <FormToggle
            checked={form.featured}
            onChange={v => set('featured', v)}
            label="Produit mis en avant"
            description="Apparaît en tête de liste dans la boutique."
          />
        </Section>
      </form>
    </Modal>
  )
}