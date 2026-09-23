import { useEffect, useMemo, useState } from 'react'
import CategorySelector from './CategorySelector'
import ProductImageUploader from './ProductImageUploader'
import useAvailableCategories from '../hooks/useAvailableCategories'

const MAX_PRICE = 10_000_000

export default function ProductForm({
  mode = 'create',
  initialProduct = null,
  initialImages = [],
  onSave,
  submitting,
}) {
  const { categories, loading: loadingCats } = useAvailableCategories()

  const [form, setForm] = useState(() => ({
    nom: initialProduct?.nom || '',
    categorie_id: initialProduct?.categorie_id || '',
    description_courte: initialProduct?.description_courte || '',
    description_detaillee: initialProduct?.description_detaillee || '',
    full_description: initialProduct?.full_description || '',
    prix_vente: initialProduct?.prix_vente ?? '',
    prix_revient: initialProduct?.prix_revient ?? '',
    stock: initialProduct?.stock ?? 0,
    sku: initialProduct?.sku || '',
    is_digital: initialProduct?.is_digital ?? false,
    tags: (initialProduct?.tags || []).join(', '),
    poids: initialProduct?.poids ?? '',
    longueur: initialProduct?.longueur ?? '',
    largeur: initialProduct?.largeur ?? '',
    hauteur: initialProduct?.hauteur ?? '',
    taux_tva: initialProduct?.taux_tva ?? 0,
    frais_livraison: initialProduct?.frais_livraison ?? 0,
    livraison_gratuite: initialProduct?.livraison_gratuite ?? false,
    delai_livraison_jours: initialProduct?.delai_livraison_jours ?? '',
    statut: initialProduct?.statut || 'actif',
  }))

  const [images, setImages] = useState(() =>
    (initialImages || []).map((img) => ({
      url: img.image_url,
      position: img.position,
      is_primary: img.is_primary,
      alt_text: img.alt_text || '',
    }))
  )

  const [error, setError] = useState(null)

  useEffect(() => {
    if (initialProduct) {
      setForm((f) => ({
        ...f,
        nom: initialProduct.nom || '',
        categorie_id: initialProduct.categorie_id || '',
        description_courte: initialProduct.description_courte || '',
        description_detaillee: initialProduct.description_detaillee || '',
        full_description: initialProduct.full_description || '',
        prix_vente: initialProduct.prix_vente ?? '',
        prix_revient: initialProduct.prix_revient ?? '',
        stock: initialProduct.stock ?? 0,
        sku: initialProduct.sku || '',
        is_digital: initialProduct.is_digital ?? false,
        tags: (initialProduct.tags || []).join(', '),
        poids: initialProduct.poids ?? '',
        longueur: initialProduct.longueur ?? '',
        largeur: initialProduct.largeur ?? '',
        hauteur: initialProduct.hauteur ?? '',
        taux_tva: initialProduct.taux_tva ?? 0,
        frais_livraison: initialProduct.frais_livraison ?? 0,
        livraison_gratuite: initialProduct.livraison_gratuite ?? false,
        delai_livraison_jours: initialProduct.delai_livraison_jours ?? '',
        statut: initialProduct.statut || 'actif',
      }))
    }
  }, [initialProduct])

  const set = (key) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value
    setForm((f) => ({ ...f, [key]: value }))
  }

  const marge = useMemo(() => {
    const pv = parseFloat(form.prix_vente) || 0
    const pr = parseFloat(form.prix_revient) || 0
    return pv - pr
  }, [form.prix_vente, form.prix_revient])

  function validate() {
    if (!form.nom || form.nom.trim().length < 2) return 'Nom obligatoire (min. 2 caractères)'
    if (!form.categorie_id) return 'Sélectionne une catégorie'

    const pv = parseFloat(form.prix_vente)
    const pr = parseFloat(form.prix_revient)
    if (!Number.isFinite(pv) || pv <= 0) return 'Prix de vente invalide'
    if (pv > MAX_PRICE) return `Prix de vente ne peut pas dépasser ${MAX_PRICE.toLocaleString('fr-FR')} F`
    if (!Number.isFinite(pr) || pr < 0) return 'Prix de revient invalide'
    if (pv < pr) return 'Le prix de vente ne peut pas être inférieur au prix de revient'

    if (!form.is_digital) {
      const stock = parseInt(form.stock, 10)
      if (!Number.isFinite(stock) || stock < 0) return 'Stock invalide'
    }

    return null
  }

  function handleSubmit(e) {
    e.preventDefault()
    const err = validate()
    if (err) return setError(err)
    setError(null)

    const payload = {
      p_nom: form.nom.trim(),
      p_prix_vente: parseFloat(form.prix_vente),
      p_prix_revient: parseFloat(form.prix_revient),
      p_categorie_id: form.categorie_id,
      p_stock: form.is_digital ? 0 : parseInt(form.stock, 10) || 0,
      p_description_courte: form.description_courte || null,
      p_description_detaillee: form.description_detaillee || null,
      p_full_description: form.full_description || null,
      p_image_principale: images.find((i) => i.is_primary)?.url || images[0]?.url || null,
      p_is_digital: form.is_digital,
      p_tags: form.tags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      p_sku: form.sku.trim() || null,
      p_poids: form.poids ? parseFloat(form.poids) : null,
      p_longueur: form.longueur ? parseFloat(form.longueur) : null,
      p_largeur: form.largeur ? parseFloat(form.largeur) : null,
      p_hauteur: form.hauteur ? parseFloat(form.hauteur) : null,
      p_taux_tva: parseFloat(form.taux_tva) || 0,
      p_frais_livraison: form.is_digital ? 0 : parseFloat(form.frais_livraison) || 0,
      p_livraison_gratuite: form.is_digital ? false : form.livraison_gratuite,
      p_delai_livraison_jours: form.delai_livraison_jours
        ? parseInt(form.delai_livraison_jours, 10)
        : null,
    }

    const cleanImages = images.map((img, i) => ({
      url: img.url,
      position: i,
      is_primary: img.is_primary,
      alt_text: img.alt_text || null,
    }))

    onSave({ payload, images: cleanImages, statut: form.statut })
  }

  const margeColor = marge < 0 ? '#B91C1C' : marge === 0 ? '#B45309' : '#166534'

  return (
    <form onSubmit={handleSubmit} style={styles.form}>
      {/* ── Section 1 : Identité ── */}
      <section style={styles.section}>
        <h3 style={styles.sectionTitle}>Produit</h3>

        <label style={styles.label}>
          Nom du produit *
          <input
            type="text"
            value={form.nom}
            onChange={set('nom')}
            placeholder="Ex : iPhone 14 Pro 128 Go"
            style={styles.input}
            maxLength={120}
          />
        </label>

        <CategorySelector
          categories={categories}
          value={form.categorie_id}
          onChange={(v) => setForm((f) => ({ ...f, categorie_id: v || '' }))}
          disabled={loadingCats}
        />

        <label style={styles.label}>
          Description courte
          <input
            type="text"
            value={form.description_courte}
            onChange={set('description_courte')}
            placeholder="Une phrase qui résume le produit"
            style={styles.input}
            maxLength={160}
          />
        </label>

        <label style={styles.label}>
          Description détaillée
          <textarea
            value={form.description_detaillee}
            onChange={set('description_detaillee')}
            rows={4}
            style={{ ...styles.input, resize: 'vertical' }}
          />
        </label>

        <label style={styles.label}>
          Description complète (optionnel)
          <textarea
            value={form.full_description}
            onChange={set('full_description')}
            rows={3}
            style={{ ...styles.input, resize: 'vertical' }}
          />
        </label>
      </section>

      {/* ── Section 2 : Prix & stock ── */}
      <section style={styles.section}>
        <h3 style={styles.sectionTitle}>Prix &amp; stock</h3>

        <div style={styles.grid3}>
          <label style={styles.label}>
            Prix de vente (F) *
            <input
              type="number"
              value={form.prix_vente}
              onChange={set('prix_vente')}
              min={0}
              step={1}
              style={styles.input}
            />
          </label>
          <label style={styles.label}>
            Prix de revient (F) *
            <input
              type="number"
              value={form.prix_revient}
              onChange={set('prix_revient')}
              min={0}
              step={1}
              style={styles.input}
            />
          </label>
          <label style={styles.label}>
            Marge
            <div style={{ ...styles.margeBox, color: margeColor }}>
              {marge.toLocaleString('fr-FR')} F
            </div>
          </label>
        </div>

        {!form.is_digital && (
          <label style={styles.label}>
            Stock disponible *
            <input
              type="number"
              value={form.stock}
              onChange={set('stock')}
              min={0}
              step={1}
              style={styles.input}
            />
          </label>
        )}

        <label style={styles.checkboxRow}>
          <input type="checkbox" checked={form.is_digital} onChange={set('is_digital')} />
          <span>Produit numérique (fichier, formation, template…)</span>
        </label>
      </section>

      {/* ── Section 3 : Images ── */}
      <section style={styles.section}>
        <h3 style={styles.sectionTitle}>Images</h3>
        <ProductImageUploader images={images} onChange={setImages} disabled={submitting} />
      </section>

      {/* ── Section 4 : Livraison (physique uniquement) ── */}
      {!form.is_digital && (
        <section style={styles.section}>
          <h3 style={styles.sectionTitle}>Livraison</h3>

          <div style={styles.grid2}>
            <label style={styles.label}>
              Frais de livraison (F)
              <input
                type="number"
                value={form.frais_livraison}
                onChange={set('frais_livraison')}
                min={0}
                step={1}
                style={styles.input}
              />
            </label>
            <label style={styles.label}>
              Délai (jours)
              <input
                type="number"
                value={form.delai_livraison_jours}
                onChange={set('delai_livraison_jours')}
                min={0}
                step={1}
                style={styles.input}
              />
            </label>
          </div>

          <label style={styles.checkboxRow}>
            <input type="checkbox" checked={form.livraison_gratuite} onChange={set('livraison_gratuite')} />
            <span>Livraison gratuite</span>
          </label>

          <h4 style={styles.subTitle}>Dimensions (optionnel)</h4>
          <div style={styles.grid4}>
            <label style={styles.label}>
              Poids (kg)
              <input type="number" value={form.poids} onChange={set('poids')} min={0} step="0.01" style={styles.input} />
            </label>
            <label style={styles.label}>
              Long. (cm)
              <input type="number" value={form.longueur} onChange={set('longueur')} min={0} step="0.1" style={styles.input} />
            </label>
            <label style={styles.label}>
              Larg. (cm)
              <input type="number" value={form.largeur} onChange={set('largeur')} min={0} step="0.1" style={styles.input} />
            </label>
            <label style={styles.label}>
              Haut. (cm)
              <input type="number" value={form.hauteur} onChange={set('hauteur')} min={0} step="0.1" style={styles.input} />
            </label>
          </div>
        </section>
      )}

      {/* ── Section 5 : Divers ── */}
      <section style={styles.section}>
        <h3 style={styles.sectionTitle}>Divers</h3>

        <div style={styles.grid2}>
          <label style={styles.label}>
            SKU (optionnel, auto si vide)
            <input type="text" value={form.sku} onChange={set('sku')} style={styles.input} maxLength={40} />
          </label>
          <label style={styles.label}>
            TVA (%)
            <input type="number" value={form.taux_tva} onChange={set('taux_tva')} min={0} step={0.01} style={styles.input} />
          </label>
        </div>

        <label style={styles.label}>
          Tags (séparés par virgule)
          <input
            type="text"
            value={form.tags}
            onChange={set('tags')}
            placeholder="iphone, apple, 5g"
            style={styles.input}
          />
        </label>

        {mode === 'edit' && (
          <label style={styles.label}>
            Statut
            <select value={form.statut} onChange={set('statut')} style={styles.input}>
              <option value="actif">Actif (visible publiquement)</option>
              <option value="inactif">Inactif (masqué)</option>
            </select>
          </label>
        )}
      </section>

      {error && <div style={styles.error}>{error}</div>}

      <div style={styles.footer}>
        <button type="submit" disabled={submitting} style={styles.submit}>
          {submitting
            ? 'Enregistrement…'
            : mode === 'edit'
            ? 'Enregistrer les modifications'
            : 'Créer le produit'}
        </button>
      </div>
    </form>
  )
}

const styles = {
  form: { display: 'flex', flexDirection: 'column', gap: 20 },
  section: { display: 'flex', flexDirection: 'column', gap: 14, padding: 22, background: '#fff', border: '1px solid #E5E7EB', borderRadius: 12 },
  sectionTitle: { margin: 0, fontSize: 15, fontWeight: 700, color: '#111827', letterSpacing: '-0.005em' },
  subTitle: { margin: '6px 0 0', fontSize: 12.5, fontWeight: 700, color: '#6B7280', textTransform: 'uppercase', letterSpacing: '0.06em' },
  label: { display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13, fontWeight: 600, color: '#374151' },
  input: { width: '100%', padding: '10px 12px', fontSize: 14, border: '1px solid #D1D5DB', borderRadius: 8, background: '#fff', color: '#111827', fontFamily: 'inherit', outline: 'none', boxSizing: 'border-box' },
  grid2: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 },
  grid3: { display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 14 },
  grid4: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 },
  margeBox: { padding: '10px 12px', fontSize: 14, fontWeight: 700, background: '#F9FAFB', border: '1px solid #E5E7EB', borderRadius: 8 },
  checkboxRow: { display: 'flex', alignItems: 'center', gap: 10, fontSize: 13.5, color: '#374151', cursor: 'pointer' },
  error: { padding: '12px 16px', background: '#FEE2E2', color: '#991B1B', borderRadius: 8, fontSize: 13, fontWeight: 600 },
  footer: { display: 'flex', justifyContent: 'flex-end' },
  submit: { padding: '14px 28px', background: 'linear-gradient(135deg, #7C4DEA 0%, #4A2FC0 100%)', color: '#fff', border: 'none', borderRadius: 10, fontSize: 14, fontWeight: 700, cursor: 'pointer', letterSpacing: '-0.005em' },
}