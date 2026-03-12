import { useState, useEffect, useCallback } from 'react'
import { supportService } from '../services/supportService'
import { useAuth } from '../../auth/hooks/useAuth'

export const useSupport = () => {
  const [tickets, setTickets] = useState([])
  const [currentTicket, setCurrentTicket] = useState(null)
  const [categories, setCategories] = useState([])
  const [statuses, setStatuses] = useState([])
  const [priorities, setPriorities] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  
  const { user, isAdmin } = useAuth()

  // Charger les données de référence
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
    } catch (err) {
      console.error('Erreur chargement références:', err)
    }
  }, [])

  // Charger les tickets
  const loadTickets = useCallback(async (filters = {}) => {
    if (!user) return
    
    setLoading(true)
    setError(null)

    try {
      let result
      if (isAdmin) {
        result = await supportService.getAllTickets(filters)
      } else {
        result = await supportService.getUserTickets(user.id)
      }

      if (result.error) throw result.error
      setTickets(result.data || [])
    } catch (err) {
      console.error('Erreur chargement tickets:', err)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [user, isAdmin])

  // Charger un ticket spécifique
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

  // Créer un ticket
  const createTicket = async (ticketData) => {
    if (!user) return { success: false, error: 'Non authentifié' }

    setLoading(true)
    try {
      const { data, error } = await supportService.createTicket(user.id, {
        ...ticketData,
        ip_address: null, // À récupérer depuis le contexte si besoin
        user_agent: navigator.userAgent
      })

      if (error) throw error

      await loadTickets()
      return { success: true, ticket: data }
    } catch (err) {
      console.error('Erreur création ticket:', err)
      return { success: false, error: err.message }
    } finally {
      setLoading(false)
    }
  }

  // Ajouter un message
  const addMessage = async (ticketId, message, isInternal = false) => {
    if (!user) return { success: false, error: 'Non authentifié' }

    try {
      const { data, error } = await supportService.addMessage(
        ticketId,
        user.id,
        message,
        isInternal
      )

      if (error) throw error

      // Recharger le ticket pour voir le nouveau message
      await loadTicket(ticketId)
      return { success: true, message: data }
    } catch (err) {
      console.error('Erreur ajout message:', err)
      return { success: false, error: err.message }
    }
  }

  // Mettre à jour le statut (admin)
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

  // Assigner un ticket (admin)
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

  // Ajouter une évaluation
  const addRating = async (ticketId, rating, comment = '') => {
    if (!user) return { success: false, error: 'Non authentifié' }

    try {
      const { data, error } = await supportService.addRating(
        ticketId,
        user.id,
        rating,
        comment
      )

      if (error) throw error

      return { success: true, rating: data }
    } catch (err) {
      console.error('Erreur ajout évaluation:', err)
      return { success: false, error: err.message }
    }
  }

  // Charger les données au montage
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
    loadTickets,
    loadTicket,
    createTicket,
    addMessage,
    updateTicketStatus,
    assignTicket,
    addRating
  }
}