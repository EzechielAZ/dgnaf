import { supabase } from '../../../shared/lib/supabase'

export const adminService = {
  // â”€â”€ Dashboard â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  async getStats() {
    const [v, p, u, o, vDraft, vPub, pInact, pAct] = await Promise.all([
      supabase.from('videos').select('*', { count: 'exact', head: true }),
      supabase.from('products').select('*', { count: 'exact', head: true }),
      supabase.from('users').select('*', { count: 'exact', head: true }),
      supabase.from('orders').select('*', { count: 'exact', head: true }),
      supabase.from('videos').select('*', { count: 'exact', head: true }).eq('statut', 'brouillon'),
      supabase.from('videos').select('*', { count: 'exact', head: true }).eq('statut', 'publie'),
      supabase.from('products').select('*', { count: 'exact', head: true }).eq('statut', 'inactif'),
      supabase.from('products').select('*', { count: 'exact', head: true }).eq('statut', 'actif'),
    ])
    return {
      videos:   { total: v.count ?? 0, draft: vDraft.count ?? 0, published: vPub.count ?? 0 },
      products: { total: p.count ?? 0, draft: pInact.count ?? 0, active: pAct.count ?? 0 },
      users:    u.count ?? 0,
      orders:   o.count ?? 0,
    }
  },

  // â”€â”€ Videos â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  async listVideos() {
    const { data, error } = await supabase
      .from('videos')
      .select('id,titre,description,url,type,module,statut,restricted,duree,duration_seconds,thumbnail_url,produit_id,date_expiration,created_at')
      .order('created_at', { ascending: false })
    return { data: data || [], error }
  },
  async createVideo(payload) {
    return supabase.rpc('admin_create_video', { p_payload: payload })
  },
  async updateVideo(id, payload) {
    return supabase.rpc('admin_update_video', { p_video_id: id, p_payload: payload })
  },
  async publishVideo(id) {
    return supabase.rpc('admin_publish_video', { p_video_id: id })
  },
  async deleteVideo(id, forceHard = false) {
    return supabase.rpc('admin_delete_video', { p_video_id: id, p_force_hard: forceHard })
  },

  // â”€â”€ Produits â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  async listProducts() {
    const { data, error } = await supabase
      .from('products')
      .select('id,nom,description_courte,description_detaillee,prix_vente,prix_revient,real_price,promo_price,marge,stock,statut,image_principale,categorie_id,tags,is_digital,is_unlock_product,featured,created_at')
      .order('created_at', { ascending: false })
    return { data: data || [], error }
  },
  async createProduct(payload) {
    return supabase.rpc('admin_create_product', { p_payload: payload })
  },
  async updateProduct(id, payload) {
    return supabase.rpc('admin_update_product', { p_product_id: id, p_payload: payload })
  },
  async publishProduct(id) {
    return supabase.rpc('admin_publish_product', { p_product_id: id })
  },
  async deleteProduct(id, forceHard = false) {
    return supabase.rpc('admin_delete_product', { p_product_id: id, p_force_hard: forceHard })
  },

  // â”€â”€ Upload R2 (via admin-upload-presign) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  async uploadFile(file, { preset, category }) {
    const { data, error } = await supabase.functions.invoke('admin-upload-presign', {
      body: { filename: file.name, contentType: file.type, preset, category, register: true },
    })
    if (error || data?.error) return { error: data?.error || error?.message }

    const res = await fetch(data.uploadUrl, {
      method: 'PUT',
      headers: { 'Content-Type': file.type },
      body: file,
    })
    if (!res.ok) return { error: `Upload echoue (${res.status})` }
    return { data: { publicUrl: data.publicUrl } }
  },

  // â”€â”€ Settings (read app_settings) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  async listSettings() {
    const { data, error } = await supabase
      .from('app_settings')
      .select('key,value,value_type,description')
      .order('key')
    return { data: data || [], error }
  },
}
