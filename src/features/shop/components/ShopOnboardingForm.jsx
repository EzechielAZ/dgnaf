import { useEffect, useMemo, useState } from 'react'
import { supabase } from '../../../shared/lib/supabase'
import { uploadImage } from '../../../shared/lib/cloudflare'
import { createMyShop } from '../services/shopService'

// ─── Chargement des catégories de boutique (niveau 1 + 2) ─────
async function fetchShopCategories() {
  const { data, error } = await supabase
    .from('shop_categories')
    .select('id, nom, slug, parent_id, niveau, position, icon')
    .eq('is_active', true)
    .neq('slug', 'officiel')
    .order('position')
  if (error) throw error

  const roots = (data || []).filter((c) => c.niveau === 1)
  const children = (data || []).filter((c) => c.niveau === 2)

  return roots.map((root) => ({
    ...root,
    children: children.filter((c) => c.parent_id === root.id),
  }))
}

export default function ShopOnboardingForm({ onCreated }) {
  const [categories, setCategories] = useState([])
  const [loadingCats, setLoadingCats] = useState(true)

  const [form, setForm] = useState({
    nom: '',
    shop_category_id: '',
    description: '',
    email_pro: '',
    telephone_pro: '',
    whatsapp: '',
    pays: 'BJ',
    ville: '',
    adresse: '',
    logo_url: '',
    banner_url: '',
  })

  const [uploadingLogo, setUploadingLogo] = useState(false)
  const [uploadingBanner, setUploadingBanner] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    let mounted = true
    fetchShopCategories()
      .then((cats) => mounted && setCategories(cats))
      .catch((err) => mounted && setError(err.message))
      .finally(() => mounted && setLoadingCats(false))
    return () => { mounted = false }
  }, [])

  const selectedCategory = useMemo(
    () => categories
      .flatMap((r) => r.children.map((c) => ({ ...c, parent: r })))
      .find((c) => c.id === form.shop_category_id),
    [categories, form.shop_category_id]
  )

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))

  async function handleUpload(kind, file) {
    if (!file) return
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Non connecté')

      const setLoading = kind === 'logo' ? setUploadingLogo : setUploadingBanner
      setLoading(true)

      const folder = `users/${user.id}/shops/${kind}`
      const { url } = await uploadImage(file, folder)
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

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)

    if (!form.nom || form.nom.trim().length < 2) return setError('Nom obligatoire (min. 2 caractères)')
    if (!form.shop_category_id) return setError('Choisis une sous-catégorie')

    setSubmitting(true)
    try {
      const result = await createMyShop({
        p_nom: form.nom.trim(),
        p_shop_category_id: form.shop_category_id,
        p_description: form.description || null,
        p_email_pro: form.email_pro || null,
        p_telephone_pro: form.telephone_pro || null,
        p_whatsapp: form.whatsapp || null,
        p_pays: form.pays || 'BJ',
        p_ville: form.ville || null,
        p_adresse: form.adresse || null,
        p_logo_url: form.logo_url || null,
        p_banner_url: form.banner_url || null,
      })
      onCreated?.(result)
    } catch (err) {
      setError(err.message || 'Erreur de création')
    } finally {
      setSubmitting(false)
    }
  }

  if (loadingCats) {
    return <div style={styles.loading}>Chargement des catégories…</div>
  }

  return (
    <form onSubmit={handleSubmit} style={styles.form}>
      {/* ── Section 1 : Identité ── */}
      <section style={styles.section}>
        <h3 style={styles.sectionTitle}>Identité de la boutique</h3>

        <label style={styles.label}>
          Nom de la boutique *
          <input
            type="text"
            value={form.nom}
            onChange={set('nom')}
            placeholder="Ex : TechZone, Natura Beauté..."
            style={styles.input}
            maxLength={80}
          />
        </label>

        <label style={styles.label}>
          Catégorie *
          <select
            value={form.shop_category_id}
            onChange={set('shop_category_id')}
            style={styles.input}
          >
            <option value="">— Choisir une sous-catégorie —</option>
            {categories.map((root) => (
              <optgroup key={root.id} label={root.nom}>
                {root.children.map((child) => (
                  <option key={child.id} value={child.id}>
                    {child.nom}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </label>

        {selectedCategory && (
          <p style={styles.hint}>
            Tu vends dans <strong>{selectedCategory.parent.nom} › {selectedCategory.nom}</strong>.
            Tes produits seront classés dans cette famille.
          </p>
        )}

        <label style={styles.label}>
          Description
          <textarea
            value={form.description}
            onChange={set('description')}
            placeholder="Présente ton activité en quelques phrases..."
            rows={4}
            style={{ ...styles.input, resize: 'vertical', minHeight: 90 }}
            maxLength={500}
          />
        </label>
      </section>

      {/* ── Section 2 : Contact ── */}
      <section style={styles.section}>
        <h3 style={styles.sectionTitle}>Contact professionnel</h3>

        <div style={styles.grid2}>
          <label style={styles.label}>
            E-mail pro
            <input type="email" value={form.email_pro} onChange={set('email_pro')} style={styles.input} placeholder="contact@..." />
          </label>
          <label style={styles.label}>
            Téléphone pro
            <input type="tel" value={form.telephone_pro} onChange={set('telephone_pro')} style={styles.input} placeholder="+229..." />
          </label>
        </div>

        <label style={styles.label}>
          WhatsApp (optionnel)
          <input type="tel" value={form.whatsapp} onChange={set('whatsapp')} style={styles.input} placeholder="+229..." />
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
            <input type="text" value={form.ville} onChange={set('ville')} style={styles.input} placeholder="Cotonou..." />
          </label>
        </div>

        <label style={styles.label}>
          Adresse
          <input type="text" value={form.adresse} onChange={set('adresse')} style={styles.input} placeholder="Rue, quartier..." />
        </label>
      </section>

      {/* ── Section 4 : Visuels ── */}
      <section style={styles.section}>
        <h3 style={styles.sectionTitle}>Visuels</h3>

        <div style={styles.grid2}>
          <div>
            <label style={styles.label}>Logo</label>
            <input type="file" accept="image/*" onChange={(e) => handleUpload('logo', e.target.files?.[0])} disabled={uploadingLogo} />
            {uploadingLogo && <p style={styles.hint}>Upload en cours…</p>}
            {form.logo_url && (
              <img src={form.logo_url} alt="logo" style={styles.preview} />
            )}
          </div>
          <div>
            <label style={styles.label}>Bannière</label>
            <input type="file" accept="image/*" onChange={(e) => handleUpload('banner', e.target.files?.[0])} disabled={uploadingBanner} />
            {uploadingBanner && <p style={styles.hint}>Upload en cours…</p>}
            {form.banner_url && (
              <img src={form.banner_url} alt="banner" style={{ ...styles.preview, maxHeight: 100 }} />
            )}
          </div>
        </div>
      </section>

      {error && <div style={styles.error}>{error}</div>}

      <button type="submit" disabled={submitting} style={styles.submit}>
        {submitting ? 'Création en cours…' : 'Créer ma boutique'}
      </button>

      <p style={styles.footnote}>
        Ta boutique sera examinée par l'équipe avant publication. Tu recevras une notification dès validation.
      </p>
    </form>
  )
}

// ─── Styles ───────────────────────────────────────────────────
const styles = {
  form: { display: 'flex', flexDirection: 'column', gap: 24, maxWidth: 720 },
  section: { display: 'flex', flexDirection: 'column', gap: 14, padding: 22, background: '#fff', border: '1px solid #E5E7EB', borderRadius: 12 },
  sectionTitle: { margin: 0, fontSize: 15, fontWeight: 700, color: '#111827', letterSpacing: '-0.005em' },
  label: { display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13, fontWeight: 600, color: '#374151' },
  input: { width: '100%', padding: '10px 12px', fontSize: 14, border: '1px solid #D1D5DB', borderRadius: 8, background: '#fff', color: '#111827', fontFamily: 'inherit', outline: 'none', boxSizing: 'border-box' },
  grid2: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 },
  hint: { margin: 0, fontSize: 12, color: '#6B7280' },
  error: { padding: '12px 16px', background: '#FEE2E2', color: '#991B1B', borderRadius: 8, fontSize: 13, fontWeight: 600 },
  submit: { padding: '14px 24px', background: 'linear-gradient(135deg, #7C4DEA 0%, #4A2FC0 100%)', color: '#fff', border: 'none', borderRadius: 10, fontSize: 14, fontWeight: 700, cursor: 'pointer', letterSpacing: '-0.005em' },
  footnote: { margin: 0, fontSize: 12, color: '#6B7280', textAlign: 'center' },
  preview: { marginTop: 10, maxWidth: 160, maxHeight: 160, borderRadius: 8, border: '1px solid #E5E7EB', objectFit: 'cover' },
  loading: { padding: 40, textAlign: 'center', color: '#6B7280', fontSize: 14 },
}