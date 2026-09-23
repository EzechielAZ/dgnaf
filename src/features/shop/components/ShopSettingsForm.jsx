import { useEffect, useMemo, useState } from 'react'
import { supabase } from '../../../shared/lib/supabase'
import { uploadImage } from '../../../shared/lib/cloudflare'
import {
  updateMyShop,
  listShopCategories,
  addSecondaryCategory,
  removeSecondaryCategory,
} from '../services/shopService'

// ─── Chargement des catégories de boutique ──────────────────
async function fetchShopCategories() {
  const rows = await listShopCategories()
  const roots = rows.filter((c) => c.niveau === 1 && c.slug !== 'officiel')
  const children = rows.filter((c) => c.niveau === 2)
  return roots.map((root) => ({
    ...root,
    children: children.filter((c) => c.parent_id === root.id),
  }))
}

export default function ShopSettingsForm({ shop, primaryCategory, secondaryCategories, onSaved }) {
  const [form, setForm] = useState({
    nom: shop.nom || '',
    slug: shop.slug || '',
    description: shop.description || '',
    email_pro: shop.email_pro || '',
    telephone_pro: shop.telephone_pro || '',
    whatsapp: shop.whatsapp || '',
    pays: shop.pays || 'BJ',
    ville: shop.ville || '',
    adresse: shop.adresse || '',
    politique_livraison: shop.politique_livraison || '',
    politique_retour: shop.politique_retour || '',
    meta_title: shop.meta_title || '',
    meta_description: shop.meta_description || '',
    logo_url: shop.logo_url || '',
    banner_url: shop.banner_url || '',
  })

  const [uploadingLogo, setUploadingLogo] = useState(false)
  const [uploadingBanner, setUploadingBanner] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(false)

  // ─── Catégories secondaires ──────────────────────────────
  const [categories, setCategories] = useState([])
  const [addingCat, setAddingCat] = useState(false)
  const [catError, setCatError] = useState(null)

  useEffect(() => {
    let mounted = true
    fetchShopCategories()
      .then((c) => mounted && setCategories(c))
      .catch(() => {})
    return () => { mounted = false }
  }, [])

  // Catégories disponibles à l'ajout : niveau 2, même parent, non déjà liées, max 2 links
  const availableSecondary = useMemo(() => {
    if (!primaryCategory) return []
    const usedIds = new Set([
      primaryCategory.id,
      ...secondaryCategories.map((c) => c.id),
    ])
    return categories
      .flatMap((r) => r.children.map((c) => ({ ...c, parent: r })))
      .filter(
        (c) =>
          c.parent.id === primaryCategory.parent_id &&
          !usedIds.has(c.id)
      )
  }, [categories, primaryCategory, secondaryCategories])

  const canAddMore = secondaryCategories.length < 2

  // ─── Changements ─────────────────────────────────────────
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))

  async function handleUpload(kind, file) {
    if (!file) return
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Non connecté')

      const setLoading = kind === 'logo' ? setUploadingLogo : setUploadingBanner
      setLoading(true)

      const { url } = await uploadImage(file, `users/${user.id}/shops/${kind}`)
      setForm((f) => ({
        ...f,
        [kind === 'logo' ? 'logo_url' : 'banner_url']: url,
      }))
    } catch (err) {
      setError(err.message)
    } finally {
      kind === 'logo' ? setUploadingLogo(false) : setUploadingBanner(false)
    }
  }

  async function handleSave(e) {
    e.preventDefault()
    setError(null)
    setSuccess(false)

    if (!form.nom || form.nom.trim().length < 2) {
      return setError('Nom obligatoire (min. 2 caractères)')
    }

    setSaving(true)
    try {
      await updateMyShop({
        p_nom: form.nom.trim(),
        p_description: form.description || null,
        p_slug: form.slug !== shop.slug ? form.slug : null,
        p_email_pro: form.email_pro || null,
        p_telephone_pro: form.telephone_pro || null,
        p_whatsapp: form.whatsapp || null,
        p_pays: form.pays || 'BJ',
        p_ville: form.ville || null,
        p_adresse: form.adresse || null,
        p_politique_livraison: form.politique_livraison || null,
        p_politique_retour: form.politique_retour || null,
        p_meta_title: form.meta_title || null,
        p_meta_description: form.meta_description || null,
        p_logo_url: form.logo_url || null,
        p_banner_url: form.banner_url || null,
      })
      setSuccess(true)
      onSaved?.()
    } catch (err) {
      setError(err.message || 'Erreur de sauvegarde')
    } finally {
      setSaving(false)
    }
  }

  // ─── Gestion catégories secondaires ──────────────────────
  async function handleAddCategory(categoryId) {
    setCatError(null)
    setAddingCat(true)
    try {
      await addSecondaryCategory(categoryId, secondaryCategories.length + 1)
      onSaved?.()
    } catch (err) {
      setCatError(err.message)
    } finally {
      setAddingCat(false)
    }
  }

  async function handleRemoveCategory(linkId) {
    setCatError(null)
    try {
      await removeSecondaryCategory(linkId)
      onSaved?.()
    } catch (err) {
      setCatError(err.message)
    }
  }

  return (
    <form onSubmit={handleSave} style={styles.form}>
      {/* ── Section 1 : Identité ── */}
      <section style={styles.section}>
        <h3 style={styles.sectionTitle}>Identité</h3>

        <label style={styles.label}>
          Nom de la boutique *
          <input
            type="text"
            value={form.nom}
            onChange={set('nom')}
            style={styles.input}
            maxLength={80}
          />
        </label>

        <label style={styles.label}>
          Slug (URL)
          <input
            type="text"
            value={form.slug}
            onChange={set('slug')}
            style={styles.input}
            maxLength={60}
          />
          <span style={styles.hint}>
            Modifiable uniquement avant la première commande.
          </span>
        </label>

        <label style={styles.label}>
          Description
          <textarea
            value={form.description}
            onChange={set('description')}
            rows={4}
            style={{ ...styles.input, resize: 'vertical', minHeight: 90 }}
            maxLength={500}
          />
        </label>

        <div style={styles.grid2}>
          <div>
            <label style={styles.label}>Logo</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => handleUpload('logo', e.target.files?.[0])}
              disabled={uploadingLogo}
            />
            {uploadingLogo && <p style={styles.hint}>Upload en cours…</p>}
            {form.logo_url && <img src={form.logo_url} alt="logo" style={styles.previewSquare} />}
          </div>
          <div>
            <label style={styles.label}>Bannière</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => handleUpload('banner', e.target.files?.[0])}
              disabled={uploadingBanner}
            />
            {uploadingBanner && <p style={styles.hint}>Upload en cours…</p>}
            {form.banner_url && <img src={form.banner_url} alt="banner" style={styles.previewWide} />}
          </div>
        </div>
      </section>

      {/* ── Section 2 : Contact ── */}
      <section style={styles.section}>
        <h3 style={styles.sectionTitle}>Contact professionnel</h3>
        <div style={styles.grid2}>
          <label style={styles.label}>
            E-mail pro
            <input type="email" value={form.email_pro} onChange={set('email_pro')} style={styles.input} />
          </label>
          <label style={styles.label}>
            Téléphone pro
            <input type="tel" value={form.telephone_pro} onChange={set('telephone_pro')} style={styles.input} />
          </label>
        </div>
        <label style={styles.label}>
          WhatsApp (optionnel)
          <input type="tel" value={form.whatsapp} onChange={set('whatsapp')} style={styles.input} />
        </label>
      </section>

      {/* ── Section 3 : Localisation ── */}
      <section style={styles.section}>
        <h3 style={styles.sectionTitle}>Localisation</h3>
        <div style={styles.grid2}>
          <label style={styles.label}>
            Pays
            <input type="text" value={form.pays} onChange={set('pays')} style={styles.input} maxLength={3} />
          </label>
          <label style={styles.label}>
            Ville
            <input type="text" value={form.ville} onChange={set('ville')} style={styles.input} />
          </label>
        </div>
        <label style={styles.label}>
          Adresse
          <input type="text" value={form.adresse} onChange={set('adresse')} style={styles.input} />
        </label>
      </section>

      {/* ── Section 4 : Politiques ── */}
      <section style={styles.section}>
        <h3 style={styles.sectionTitle}>Politiques commerciales</h3>
        <label style={styles.label}>
          Politique de livraison
          <textarea
            value={form.politique_livraison}
            onChange={set('politique_livraison')}
            rows={3}
            style={{ ...styles.input, resize: 'vertical' }}
            maxLength={400}
          />
        </label>
        <label style={styles.label}>
          Politique de retour
          <textarea
            value={form.politique_retour}
            onChange={set('politique_retour')}
            rows={3}
            style={{ ...styles.input, resize: 'vertical' }}
            maxLength={400}
          />
        </label>
      </section>

      {/* ── Section 5 : SEO ── */}
      <section style={styles.section}>
        <h3 style={styles.sectionTitle}>SEO (optionnel)</h3>
        <label style={styles.label}>
          Meta title
          <input type="text" value={form.meta_title} onChange={set('meta_title')} style={styles.input} maxLength={70} />
        </label>
        <label style={styles.label}>
          Meta description
          <textarea
            value={form.meta_description}
            onChange={set('meta_description')}
            rows={2}
            style={{ ...styles.input, resize: 'vertical' }}
            maxLength={160}
          />
        </label>
      </section>

      {error && <div style={styles.error}>{error}</div>}
      {success && <div style={styles.success}>Modifications enregistrées ✅</div>}

      <button type="submit" disabled={saving} style={styles.submit}>
        {saving ? 'Enregistrement…' : 'Enregistrer les modifications'}
      </button>

      {/* ── Section 6 : Catégories secondaires ── */}
      <section style={styles.section}>
        <h3 style={styles.sectionTitle}>Catégories secondaires</h3>
        <p style={styles.hint}>
          Ajoute jusqu'à 2 sous-catégories supplémentaires, dans la même famille que{' '}
          <strong>{primaryCategory?.nom}</strong>. Utile si ta boutique vend dans plusieurs
          sous-domaines proches.
        </p>

        {/* Liste des catégories actives */}
        <div style={styles.catList}>
          <div style={{ ...styles.catRow, ...styles.catRowPrimary }}>
            <span style={styles.catBadge}>Principale</span>
            <span style={styles.catName}>{primaryCategory?.nom || '—'}</span>
          </div>
          {secondaryCategories.map((cat) => (
            <div key={cat.id} style={styles.catRow}>
              <span style={styles.catName}>{cat.nom}</span>
              <button
                type="button"
                onClick={() => handleRemoveCategory(cat.id)}
                style={styles.removeBtn}
                title="Retirer"
              >
                ×
              </button>
            </div>
          ))}
        </div>

        {catError && <div style={styles.error}>{catError}</div>}

        {canAddMore && availableSecondary.length > 0 && (
          <label style={styles.label}>
            Ajouter une catégorie
            <select
              value=""
              onChange={(e) => e.target.value && handleAddCategory(e.target.value)}
              disabled={addingCat}
              style={styles.input}
            >
              <option value="">— Sélectionner —</option>
              {availableSecondary.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.parent.nom} › {c.nom}
                </option>
              ))}
            </select>
          </label>
        )}

        {!canAddMore && (
          <p style={styles.hint}>Maximum atteint (3 catégories au total, principale incluse).</p>
        )}
      </section>
    </form>
  )
}

const styles = {
  form: { display: 'flex', flexDirection: 'column', gap: 20 },
  section: { display: 'flex', flexDirection: 'column', gap: 14, padding: 22, background: '#fff', border: '1px solid #E5E7EB', borderRadius: 12 },
  sectionTitle: { margin: 0, fontSize: 15, fontWeight: 700, color: '#111827', letterSpacing: '-0.005em' },
  label: { display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13, fontWeight: 600, color: '#374151' },
  input: { width: '100%', padding: '10px 12px', fontSize: 14, border: '1px solid #D1D5DB', borderRadius: 8, background: '#fff', color: '#111827', fontFamily: 'inherit', outline: 'none', boxSizing: 'border-box' },
  grid2: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 },
  hint: { margin: 0, fontSize: 12, color: '#6B7280', lineHeight: 1.5 },
  error: { padding: '12px 16px', background: '#FEE2E2', color: '#991B1B', borderRadius: 8, fontSize: 13, fontWeight: 600 },
  success: { padding: '12px 16px', background: '#DCFCE7', color: '#166534', borderRadius: 8, fontSize: 13, fontWeight: 600 },
  submit: { padding: '14px 24px', background: 'linear-gradient(135deg, #7C4DEA 0%, #4A2FC0 100%)', color: '#fff', border: 'none', borderRadius: 10, fontSize: 14, fontWeight: 700, cursor: 'pointer', letterSpacing: '-0.005em' },
  previewSquare: { marginTop: 10, width: 120, height: 120, borderRadius: 10, border: '1px solid #E5E7EB', objectFit: 'cover' },
  previewWide: { marginTop: 10, width: '100%', maxHeight: 120, borderRadius: 10, border: '1px solid #E5E7EB', objectFit: 'cover' },
  catList: { display: 'flex', flexDirection: 'column', gap: 6 },
  catRow: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, padding: '10px 14px', background: '#F9FAFB', border: '1px solid #E5E7EB', borderRadius: 8 },
  catRowPrimary: { background: '#F5F3FF', borderColor: '#DDD6FE' },
  catBadge: { fontSize: 10, fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#7C4DEA', background: '#fff', padding: '3px 8px', borderRadius: 4, border: '1px solid #DDD6FE' },
  catName: { fontSize: 13, fontWeight: 600, color: '#111827', flex: 1 },
  removeBtn: { width: 26, height: 26, borderRadius: 6, border: '1px solid #FCA5A5', background: '#FEF2F2', color: '#B91C1C', fontSize: 16, lineHeight: 1, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' },
}