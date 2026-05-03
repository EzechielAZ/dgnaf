import { useState, useEffect, useCallback } from 'react'
import { supportService } from '../services/supportService'
import { useAuth } from '../../auth/hooks/useAuth'

export const useSupport = () => {
  const [tickets, setTickets] = useState([])
  const [currentTicket, setCurrentTicket] = useState(null)
  const [categories, setCategories] = useState([])
  const [statuses, setStatuses] = useState([])
  const [priorities, setPriorities] = useState([])
  const [urgentCost, setUrgentCost] = useState(null)
  const [userPoints, setUserPoints] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)


  const { user, isAdmin } = useAuth()

  const loadReferenceData = useCallback(async () => {
    try {
      const [catsRes, statsRes, priosRes] = await Promise.all([
        supportService.getCategories(),
        supportService.getStatuses(),
        supportService.getPriorities()
      ])
      if (!catsRes.error) setCategories(catsRes.data || [])
      if (!statsRes.error) setStatuses(statsRes.data || [])
      if (!priosRes.error) setPriorities(priosRes.data || [])

      const [costRes, pointsRes] = await Promise.all([
        supportService.getUrgentCost(),
        user ? supportService.getUserPoints(user.id) : { data: null }
      ])
      if (!costRes.error) setUrgentCost(costRes.data)
      if (!pointsRes.error) setUserPoints(pointsRes.data)

    } catch (err) {
      console.error('Erreur chargement références:', err)
    } finally {
      // Les données de référence sont chargées — on peut afficher le formulaire
      setLoading(false)
    }
  }, [user])

  const loadTickets = useCallback(async (filters = {}) => {
    if (!user) return
    setLoading(true)
    setError(null)
    try {
      const result = isAdmin
        ? await supportService.getAllTickets(filters)
        : await supportService.getUserTickets(user.id, filters)
      if (result.error) throw result.error
      setTickets(result.data || [])
    } catch (err) {
      console.error('Erreur chargement tickets:', err)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [user, isAdmin])

  const loadTicket = useCallback(async (ticketId) => {
    setLoading(true)
    setError(null)
    try {
      const { data, error } = await supportService.getTicketById(ticketId)
      if (error) throw error
      setCurrentTicket(data)
    } catch (err) {
      console.error('Erreur chargement ticket:', err)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  // ✅ Pas de setLoading ici — TicketForm gère son propre état de soumission
  const createTicket = async (ticketData) => {
    if (!user) return { success: false, error: 'Non authentifié' }
    try {
      const { data, error } = await supportService.createTicket(user.id, {
        ...ticketData,
        ip_address: null,
        user_agent: navigator.userAgent
      })
      if (error) throw error
      // Rafraîchissement silencieux en arrière-plan
      loadTickets()
      return { success: true, ticket: data }
    } catch (err) {
      console.error('Erreur création ticket:', err)
      return { success: false, error: err.message }
    }
  }

  const addMessage = async (ticketId, message, isInternal = false) => {
    if (!user) return { success: false, error: 'Non authentifié' }
    try {
      const { data, error } = await supportService.addMessage(ticketId, user.id, message, isInternal)
      if (error) throw error
      await loadTicket(ticketId)
      return { success: true, message: data }
    } catch (err) {
      console.error('Erreur ajout message:', err)
      return { success: false, error: err.message }
    }
  }

  const updateTicketStatus = async (ticketId, statusId, comment = '') => {
    if (!isAdmin) return { success: false, error: 'Non autorisé' }
    try {
      const { data, error } = await supportService.updateTicket(ticketId, {
        status_id: statusId,
        status_comment: comment
      })
      if (error) throw error
      await loadTicket(ticketId)
      return { success: true, ticket: data }
    } catch (err) {
      console.error('Erreur mise à jour statut:', err)
      return { success: false, error: err.message }
    }
  }

  const assignTicket = async (ticketId, agentId) => {
    if (!isAdmin) return { success: false, error: 'Non autorisé' }
    try {
      const { data, error } = await supportService.assignTicket(ticketId, agentId)
      if (error) throw error
      await loadTicket(ticketId)
      return { success: true, ticket: data }
    } catch (err) {
      console.error('Erreur assignation ticket:', err)
      return { success: false, error: err.message }
    }
  }

  const addRating = async (ticketId, rating, comment = '') => {
    if (!user) return { success: false, error: 'Non authentifié' }
    try {
      const { data, error } = await supportService.addRating(ticketId, user.id, rating, comment)
      if (error) throw error
      return { success: true, rating: data }
    } catch (err) {
      console.error('Erreur ajout évaluation:', err)
      return { success: false, error: err.message }
    }
  }

  const markAsUrgent = async (ticketId) => {
    if (!user) return { success: false, error: 'Non authentifié' }
    if (urgentCost === null) return { success: false, error: 'Coût non chargé' }
    try {
      const { data, error } = await supportService.markAsUrgent(ticketId, user.id, urgentCost)
      if (error) throw error
      // Rafraîchir le solde de points localement
      setUserPoints(prev => prev - urgentCost)
      // Rafraîchir le ticket
      await loadTicket(ticketId)
      return { success: true, ticket: data }
    } catch (err) {
      console.error('Erreur urgence:', err)
      return { success: false, error: err.message }
    }
  }

  useEffect(() => {
    loadReferenceData()
  }, [loadReferenceData])

  return {
    tickets,
    currentTicket,
    categories,
    statuses,
    priorities,
    loading,
    error,
    urgentCost,
    userPoints,
    loadTickets,
    loadTicket,
    createTicket,
    addMessage,
    updateTicketStatus,
    assignTicket,
    addRating,
    markAsUrgent
  }
}