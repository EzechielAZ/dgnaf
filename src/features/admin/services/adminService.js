import { supabase } from '../../../shared/lib/supabase'

export const adminService = {
  // ── Dashboard ─────────────────────────────────────────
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
      videos: { total: v.count ?? 0, draft: vDraft.count ?? 0, published: vPub.count ?? 0 },
      products: { total: p.count ?? 0, draft: pInact.count ?? 0, active: pAct.count ?? 0 },
      users: u.count ?? 0,
      orders: o.count ?? 0,
    }
  },

  // ── Videos ─────────────────────────────────────────────
  async listVideos({ page = 1, pageSize = 20, search = '', statut = '', type = '', module = '' } = {}) {
    const { data, error } = await supabase.rpc('admin_list_videos_search', {
      p_search: search || null,
      p_statut: statut || null,
      p_type: type || null,
      p_module: module || null,
      p_page: page,
      p_page_size: pageSize,
    })
    if (error) return { data: [], error, total: 0, page, pageSize }
    const r = data || {}
    return { data: r.items || [], error: null, total: r.total || 0, page: r.page || page, pageSize: r.page_size || pageSize }
  },
  async getVideoById(id) {
    const { data, error } = await supabase
      .from('videos')
      .select('*')
      .eq('id', id)
      .single()
    return { data, error }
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

  // ── Produits ───────────────────────────────────────────
  async listProducts({ page = 1, pageSize = 20, search = '', statut = '', featured = null } = {}) {
    const { data, error } = await supabase.rpc('admin_list_products_search', {
      p_search: search || null,
      p_statut: statut || null,
      p_featured: featured,
      p_page: page,
      p_page_size: pageSize,
    })
    if (error) return { data: [], error, total: 0, page, pageSize }
    const r = data || {}
    return { data: r.items || [], error: null, total: r.total || 0, page: r.page || page, pageSize: r.page_size || pageSize }
  },
  async getProductById(id) {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('id', id)
      .single()
    return { data, error }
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
  async reorderFeatured(productIds) {
    return supabase.rpc('admin_reorder_featured_products', { p_product_ids: productIds })
  },

  // ── Upload R2 ──────────────────────────────────────────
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
    if (!res.ok) return { error: `Upload échoué (${res.status})` }
    return { data: { publicUrl: data.publicUrl } }
  },

  // ── Settings ───────────────────────────────────────────
  async listSettings() {
    const { data, error } = await supabase
      .from('app_settings')
      .select('key,value,value_type,description,options,updated_at')
      .order('key')
    return { data: data || [], error }
  },
  async updateSetting(key, value) {
    return supabase.rpc('admin_update_setting', { p_key: key, p_value: value })
  },
  // ── Sequence (parcours vidéo) ─────────────────────────
  async listSequenceVideos() {
    const { data, error } = await supabase
      .from('videos')
      .select('id, titre, thumbnail_url, duree, sequence_position, unlock_after_hours, date_publication')
      .eq('type', 'hebdomadaire')
      .eq('statut', 'publie')
      .order('sequence_position', { ascending: true, nullsFirst: false })
      .order('date_publication', { ascending: false })
    return { data: data || [], error }
  },
  async reorderSequence(videoIds) {
    return supabase.rpc('admin_reorder_sequence_videos', { p_video_ids: videoIds })
  },
  async setSequenceDelay(videoId, hours) {
    return supabase.rpc('admin_set_sequence_delay', { p_video_id: videoId, p_hours: hours })
  },
    // ── Users (Global) ─────────────────────────────────────
  async listUsers({ page = 1, pageSize = 20, search = '', role = '', statut = '' } = {}) {
    const { data, error } = await supabase.rpc('admin_list_users_search', {
      p_search: search || null,
      p_role: role || null,
      p_statut: statut || null,
      p_page: page,
      p_page_size: pageSize,
    })
    if (error) return { data: [], error, total: 0, page, pageSize }
    const r = data || {}
    return { data: r.items || [], error: null, total: r.total || 0, page: r.page || page, pageSize: r.page_size || pageSize }
  },
  async updateUserStatus(id, statut) {
    return supabase.rpc('admin_update_user_status', { p_target_id: id, p_new_status: statut })
  },
  async updateUserRole(id, role) {
    return supabase.rpc('admin_update_user_role', { p_target_id: id, p_new_role: role })
  },
}