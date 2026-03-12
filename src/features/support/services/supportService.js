import { supabase } from '../../../shared/lib/supabase'

export const supportService = {
  // ============================================================
  // TICKETS
  // ============================================================
  
  // Récupérer les tickets de l'utilisateur connecté
  async getUserTickets(userId) {
    const { data, error } = await supabase
      .from('support_tickets')
      .select(`
        *,
        category:category_id (*),
        status:status_id (*),
        priority:priority_id (*),
        messages:support_messages (
          id,
          message,
          is_internal,
          created_at,
          user:user_id (
            id,
            nom_complet,
            role
          )
        )
      `)
      .eq('user_id', userId)
      .order('created_at', { ascending: false })

    if (error) return { data: null, error }
    return { data, error: null }
  },

  // Récupérer tous les tickets (admin)
  async getAllTickets(filters = {}) {
    let query = supabase
      .from('support_tickets')
      .select(`
        *,
        category:category_id (*),
        status:status_id (*),
        priority:priority_id (*),
        user:user_id (
          id,
          nom_complet,
          email
        ),
        assigned:assigned_to_id (
          id,
          nom_complet
        )
      `, { count: 'exact' })

    // Appliquer les filtres
    if (filters.status_id) query = query.eq('status_id', filters.status_id)
    if (filters.priority_id) query = query.eq('priority_id', filters.priority_id)
    if (filters.category_id) query = query.eq('category_id', filters.category_id)
    if (filters.assigned_to_id) query = query.eq('assigned_to_id', filters.assigned_to_id)
    
    // Recherche par texte
    if (filters.search) {
      query = query.or(`sujet.ilike.%${filters.search}%,description.ilike.%${filters.search}%`)
    }

    // Pagination
    if (filters.limit) query = query.limit(filters.limit)
    if (filters.offset) query = query.range(filters.offset, filters.offset + filters.limit - 1)

    query = query.order('created_at', { ascending: false })

    const { data, error, count } = await query

    if (error) return { data: null, error }
    return { data, count, error: null }
  },

  // Récupérer un ticket par son ID
  async getTicketById(ticketId) {
    const { data, error } = await supabase
      .from('support_tickets')
      .select(`
        *,
        category:category_id (*),
        status:status_id (*),
        priority:priority_id (*),
        user:user_id (
          id,
          nom_complet,
          email
        ),
        assigned:assigned_to_id (
          id,
          nom_complet
        ),
        messages:support_messages (
          id,
          message,
          is_internal,
          created_at,
          attachments:support_attachments (
            id,
            file_name,
            file_path,
            file_size,
            mime_type
          ),
          user:user_id (
            id,
            nom_complet,
            role
          )
        )
      `)
      .eq('id', ticketId)
      .single()

    if (error) return { data: null, error }
    return { data, error: null }
  },

  // Créer un nouveau ticket
  async createTicket(userId, ticketData) {
    const { data, error } = await supabase
      .from('support_tickets')
      .insert({
        user_id: userId,
        sujet: ticketData.sujet,
        description: ticketData.description,
        category_id: ticketData.category_id,
        priority_id: ticketData.priority_id || null,
        source: ticketData.source || 'web',
        ip_address: ticketData.ip_address,
        user_agent: ticketData.user_agent
      })
      .select()
      .single()

    if (error) return { data: null, error }
    return { data, error: null }
  },

  // Mettre à jour un ticket (admin)
  async updateTicket(ticketId, updates) {
    const { data, error } = await supabase
      .from('support_tickets')
      .update({
        ...updates,
        updated_at: new Date()
      })
      .eq('id', ticketId)
      .select()
      .single()

    if (error) return { data: null, error }

    // Si le statut change, ajouter à l'historique
    if (updates.status_id) {
      await supabase.from('support_ticket_history').insert({
        ticket_id: ticketId,
        new_status_id: updates.status_id,
        comment: updates.status_comment
      })
    }

    return { data, error: null }
  },

  // Assigner un ticket à un agent
  async assignTicket(ticketId, agentId) {
    const { data, error } = await supabase
      .from('support_tickets')
      .update({ 
        assigned_to_id: agentId,
        updated_at: new Date()
      })
      .eq('id', ticketId)
      .select()
      .single()

    if (error) return { data: null, error }

    // Ajouter à l'historique
    await supabase.from('support_ticket_history').insert({
      ticket_id: ticketId,
      new_assigned_to_id: agentId
    })

    return { data, error: null }
  },

  // ============================================================
  // MESSAGES
  // ============================================================

  // Ajouter un message à un ticket
  async addMessage(ticketId, userId, message, isInternal = false) {
    const { data, error } = await supabase
      .from('support_messages')
      .insert({
        ticket_id: ticketId,
        user_id: userId,
        message,
        is_internal: isInternal
      })
      .select()
      .single()

    if (error) return { data: null, error }

    // Mettre à jour le compteur de messages
    await supabase.rpc('increment_ticket_message_count', { ticket_id: ticketId })

    return { data, error: null }
  },

  // Ajouter une pièce jointe à un message
  async addAttachment(messageId, file) {
    // Note: L'upload du fichier doit être géré séparément
    // par exemple via supabase.storage
    const { data, error } = await supabase
      .from('support_attachments')
      .insert({
        message_id: messageId,
        file_name: file.name,
        file_path: file.path,
        file_size: file.size,
        mime_type: file.type
      })
      .select()
      .single()

    return { data, error }
  },

  // ============================================================
  // DONNÉES DE RÉFÉRENCE
  // ============================================================

  // Récupérer les catégories
  async getCategories() {
    const { data, error } = await supabase
      .from('support_categories')
      .select('*')
      .eq('is_active', true)
      .order('ordre')

    if (error) return { data: null, error }
    return { data, error: null }
  },

  // Récupérer les statuts
  async getStatuses() {
    const { data, error } = await supabase
      .from('support_statuses')
      .select('*')
      .order('ordre')

    if (error) return { data: null, error }
    return { data, error: null }
  },

  // Récupérer les priorités
  async getPriorities() {
    const { data, error } = await supabase
      .from('support_priorities')
      .select('*')
      .order('ordre')

    if (error) return { data: null, error }
    return { data, error: null }
  },

  // ============================================================
  // ÉVALUATIONS
  // ============================================================

  // Ajouter une évaluation
  async addRating(ticketId, userId, rating, comment = '') {
    const { data, error } = await supabase
      .from('support_ratings')
      .insert({
        ticket_id: ticketId,
        user_id: userId,
        rating,
        comment
      })
      .select()
      .single()

    return { data, error }
  },

  // ============================================================
  // STATISTIQUES (admin)
  // ============================================================

  async getStats() {
    const { data, error } = await supabase
      .rpc('get_support_stats')

    if (error) return { data: null, error }
    return { data, error: null }
  }
}