import { supabase } from '../../../shared/lib/supabase'

// ═══════════════════════════════════════════════════════════════════
// STATS GLOBALES
// ═══════════════════════════════════════════════════════════════════
export async function getStoreStats() {
  const { data, error } = await supabase.rpc('rpc_get_store_stats')
  if (error) throw error
  return data
}

// ═══════════════════════════════════════════════════════════════════
// BOUTIQUES PUBLIQUES
// ═══════════════════════════════════════════════════════════════════
export async function listPublicShops({
  limit = 24,
  offset = 0,
  search = null,
  categoryId = null,
  featuredOnly = false,
} = {}) {
  const { data, error } = await supabase.rpc('rpc_list_public_shops', {
    p_limit: limit,
    p_offset: offset,
    p_search: search,
    p_category_id: categoryId,
    p_featured_only: featuredOnly,
  })
  if (error) throw error
  return data
}

// ═══════════════════════════════════════════════════════════════════
// PRODUITS DU STORE
// ═══════════════════════════════════════════════════════════════════
export async function listStoreProducts({
  limit = 24,
  offset = 0,
  search = null,
  categoryId = null,
  shopId = null,
} = {}) {
  const { data, error } = await supabase.rpc('rpc_list_store_products', {
    p_limit: limit,
    p_offset: offset,
    p_search: search,
    p_category_id: categoryId,
    p_shop_id: shopId,
  })
  if (error) throw error
  return data
}