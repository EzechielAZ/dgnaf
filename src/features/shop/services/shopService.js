import { supabase } from '../../../shared/lib/supabase'

// ═══════════════════════════════════════════════════════════════════
// BOUTIQUE — Lecture
// ═══════════════════════════════════════════════════════════════════

export async function getMyShop() {
  const { data, error } = await supabase.rpc('rpc_get_my_shop')
  if (error) throw error
  return data
}

export async function getMyShopStats(period = '30d') {
  const { data, error } = await supabase.rpc('rpc_get_my_shop_stats', { p_period: period })
  if (error) throw error
  return data
}

// ═══════════════════════════════════════════════════════════════════
// BOUTIQUE — Écriture
// ═══════════════════════════════════════════════════════════════════

export async function createMyShop(payload) {
  const { data, error } = await supabase.rpc('rpc_create_my_shop', payload)
  if (error) throw error
  return data
}

export async function updateMyShop(payload) {
  const { data, error } = await supabase.rpc('rpc_update_my_shop', payload)
  if (error) throw error
  return data
}

export async function toggleShopPause(pause) {
  const { data, error } = await supabase.rpc('rpc_toggle_shop_pause', { p_pause: pause })
  if (error) throw error
  return data
}

// ═══════════════════════════════════════════════════════════════════
// CATÉGORIES
// ═══════════════════════════════════════════════════════════════════

export async function listAvailableCategories() {
  const { data, error } = await supabase.rpc('rpc_list_available_product_categories')
  if (error) throw error
  return data?.categories || []
}

export async function addSecondaryCategory(categoryId, position = 0) {
  const { data, error } = await supabase.rpc('rpc_add_shop_secondary_category', {
    p_category_id: categoryId,
    p_position: position,
  })
  if (error) throw error
  return data
}

export async function removeSecondaryCategory(linkId) {
  const { data, error } = await supabase.rpc('rpc_remove_shop_secondary_category', {
    p_link_id: linkId,
  })
  if (error) throw error
  return data
}

// ═══════════════════════════════════════════════════════════════════
// PRODUITS
// ═══════════════════════════════════════════════════════════════════

export async function listMyProducts({ limit = 20, offset = 0, statut = null, search = null } = {}) {
  const { data, error } = await supabase.rpc('rpc_list_my_shop_products', {
    p_limit: limit,
    p_offset: offset,
    p_statut: statut,
    p_search: search,
  })
  if (error) throw error
  return data
}

export async function createMyProduct(payload) {
  const { data, error } = await supabase.rpc('rpc_create_my_product', payload)
  if (error) throw error
  return data
}

export async function updateMyProduct(payload) {
  const { data, error } = await supabase.rpc('rpc_update_my_product', payload)
  if (error) throw error
  return data
}

export async function deleteMyProduct(productId) {
  const { data, error } = await supabase.rpc('rpc_delete_my_product', {
    p_product_id: productId,
  })
  if (error) throw error
  return data
}

// ═══════════════════════════════════════════════════════════════════
// COMMANDES
// ═══════════════════════════════════════════════════════════════════

export async function listMyOrders({ limit = 20, offset = 0, statut = null } = {}) {
  const { data, error } = await supabase.rpc('rpc_list_my_shop_orders', {
    p_limit: limit,
    p_offset: offset,
    p_statut: statut,
  })
  if (error) throw error
  return data
}

export async function getMyOrderDetail(orderId) {
  const { data, error } = await supabase.rpc('rpc_get_my_shop_order_detail', {
    p_order_id: orderId,
  })
  if (error) throw error
  return data
}

// ═══════════════════════════════════════════════════════════════════
// PAYOUTS / WALLET
// ═══════════════════════════════════════════════════════════════════

export async function listMyPayouts({ limit = 20, offset = 0 } = {}) {
  const { data, error } = await supabase.rpc('rpc_list_my_shop_payouts', {
    p_limit: limit,
    p_offset: offset,
  })
  if (error) throw error
  return data
}

// ═══════════════════════════════════════════════════════════════════
// RÉFÉRENCES PRODUITS MES
// ═══════════════════════════════════════════════════════════════════

export async function listReferencableProducts({ limit = 20, offset = 0, search = null } = {}) {
  const { data, error } = await supabase.rpc('rpc_list_referencable_products', {
    p_limit: limit,
    p_offset: offset,
    p_search: search,
  })
  if (error) throw error
  return data
}

export async function listMyReferencedProducts() {
  const { data, error } = await supabase.rpc('rpc_list_my_referenced_products')
  if (error) throw error
  return data?.items || []
}

export async function referenceMesProduct(productId, position = 0) {
  const { data, error } = await supabase.rpc('rpc_reference_mes_product', {
    p_product_id: productId,
    p_position: position,
  })
  if (error) throw error
  return data
}

export async function unreferenceProduct(linkId) {
  const { data, error } = await supabase.rpc('rpc_unreference_product', {
    p_link_id: linkId,
  })
  if (error) throw error
  return data
}

// ═══════════════════════════════════════════════════════════════════
// CATÉGORIES BOUTIQUES (pour le formulaire d'onboarding)
// ═══════════════════════════════════════════════════════════════════

export async function listShopCategories() {
  const { data, error } = await supabase
    .from('shop_categories')
    .select('id, nom, slug, parent_id, niveau, position, icon')
    .eq('is_active', true)
    .neq('slug', 'officiel')
    .order('position')
  if (error) throw error
  return data || []
}

export async function getMyProduct(productId) {
  const { data, error } = await supabase.rpc('rpc_get_my_product', { p_product_id: productId })
  if (error) throw error
  return data
}

export async function replaceProductImages(productId, images) {
  const { data, error } = await supabase.rpc('rpc_replace_product_images', {
    p_product_id: productId,
    p_images: images,
  })
  if (error) throw error
  return data
}