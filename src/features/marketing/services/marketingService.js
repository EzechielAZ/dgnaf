import { supabase } from '../../../shared/lib/supabase'

export const marketingService = {
  // Récupérer tous les réseaux sociaux actifs
  async getSocialNetworks() {
    const { data, error } = await supabase
      .from('social_networks')
      .select('*')
      .eq('actif', true)
      .order('nom')
    if (error) return { data: null, error }
    return { data, error: null }
  },

  // Récupérer les contenus marketing pour un réseau social donné (optionnellement filtrés par module et/ou produit)
  async getMarketingContents({ reseauSocialId, module, produitId } = {}) {
    let query = supabase
      .from('marketing_contents')
      .select(`
        *,
        reseau_social:reseau_social_id ( nom, icone ),
        produit:produit_id ( id, nom, image_principale )
      `)
      .eq('statut', 'publie')
      .order('date_publication', { ascending: false })

    if (reseauSocialId) query = query.eq('reseau_social_id', reseauSocialId)
    if (module) query = query.eq('module', module)
    if (produitId) query = query.eq('produit_id', produitId)

    const { data, error } = await query
    if (error) return { data: null, error }
    return { data, error: null }
  },

  // Récupérer les produits (pour filtrer les contenus par produit)
  async getProducts() {
    const { data, error } = await supabase
      .from('products')
      .select('id, nom, image_principale')
      .eq('statut', 'actif')
      .order('nom')
    if (error) return { data: null, error }
    return { data, error: null }
  },

  // Récupérer les contenus pour un produit spécifique (tous réseaux confondus)
  async getContentsForProduct(productId) {
    return this.getMarketingContents({ produitId: productId })
  },

  // Récupérer les contenus pour un réseau social spécifique (tous modules confondus)
  async getContentsForNetwork(networkId) {
    return this.getMarketingContents({ reseauSocialId: networkId })
  }
}