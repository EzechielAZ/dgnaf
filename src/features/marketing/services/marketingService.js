import { supabase } from '../../../shared/lib/supabase'

export const marketingService = {
  // Récupérer tous les réseaux sociaux actifs
  async getSocialNetworks() {
    const { data, error } = await supabase
      .from('social_networks')
      .select('*, subtypes:social_network_subtypes(id, nom, code, icone, position)')
      .eq('actif', true)
      .order('nom')
    if (error) return { data: null, error }
    return { data, error: null }
  },

  // Récupérer les contenus marketing avec filtres combinables
  async getMarketingContents({ reseauSocialId, module, produitId, sansProduit } = {}) {
    let query = supabase
      .from('marketing_contents')
      .select(`
    id, type, contenu, legende, module, date_publication, statut, updated_at,
    reseau_social_id,
    subtype_id,
    produit_id,
    reseau_social:reseau_social_id ( id, nom, icone ),
    subtype:subtype_id ( id, nom, code, icone ),
    produit:produit_id ( id, nom, image_principale )
  `)
      .eq('statut', 'publie')
      .order('date_publication', { ascending: false })

    if (reseauSocialId) query = query.eq('reseau_social_id', reseauSocialId)
    if (module) query = query.eq('module', module)

    // sansProduit prend le dessus sur produitId : cible explicitement
    // les contenus marketing génériques, non rattachés à un produit
    if (sansProduit) {
      query = query.is('produit_id', null)
    } else if (produitId) {
      query = query.eq('produit_id', produitId)
    }

    const { data, error } = await query
    if (error) return { data: null, error }
    return { data, error: null }
  },

  // Récupérer les produits actifs (pour le filtre produit)
  async getProducts() {
    const { data, error } = await supabase
      .from('products')
      .select('id, nom, image_principale')
      .eq('statut', 'actif')
      .order('nom')
    if (error) return { data: null, error }
    return { data, error: null }
  },

  // Raccourcis (gardés pour compatibilité, mais désormais combinables)
  async getContentsForProduct(productId) {
    return this.getMarketingContents({ produitId: productId })
  },

  async getContentsForNetwork(networkId) {
    return this.getMarketingContents({ reseauSocialId: networkId })
  },

  // Contenus marketing génériques, non associés à un produit précis
  async getGeneralContents() {
    return this.getMarketingContents({ sansProduit: true })
  }
}