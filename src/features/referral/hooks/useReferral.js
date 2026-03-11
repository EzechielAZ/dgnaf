import { useState, useEffect, useCallback } from 'react'
import { referralService } from '../services/referralService'
import { useAuthContext } from '../../../shared/contexts/AuthContext'

export const useReferral = () => {
  const [tree, setTree] = useState(null)
  const [stats, setStats] = useState(null)
  const [sponsor, setSponsor] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const { user } = useAuthContext()

  const loadReferralData = useCallback(async () => {
    if (!user) return

    setLoading(true)
    setError(null)

    try {
      const [treeResult, statsResult, sponsorResult] = await Promise.all([
        referralService.getReferralTree(user.id),
        referralService.getDetailedReferralStats(user.id),
        referralService.getSponsor(user.id)
      ])

      if (treeResult.error) throw treeResult.error
      if (statsResult.error) throw statsResult.error
      if (sponsorResult.error) throw sponsorResult.error

      setTree(treeResult.data)
      setStats(statsResult.data)
      setSponsor(sponsorResult.data)
    } catch (err) {
      console.error('Erreur chargement données parrainage:', err)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [user])

  const validateCode = async (code, module) => {
    try {
      const result = await referralService.validateReferralCode(code, module)
      return result
    } catch (err) {
      return { valid: false, user: null }
    }
  }

  useEffect(() => {
    loadReferralData()
  }, [loadReferralData])

  return { tree, stats, sponsor, loading, error, loadReferralData, validateCode }
}