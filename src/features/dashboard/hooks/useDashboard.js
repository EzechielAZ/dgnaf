import { useState, useEffect, useCallback } from 'react'
import { dashboardService } from '../services/dashboardService'
import { useAuthContext } from '../../../shared/contexts/AuthContext'

export const useDashboard = () => {
  const [points, setPoints] = useState({ personnel: 0, direct: 0, indirect: 0, total: 0 })
  const [pointsHistory, setPointsHistory] = useState([])
  const [referralStats, setReferralStats] = useState({ direct: 0, indirect: 0 })
  const [recentWatches, setRecentWatches] = useState([])
  const [weeklyVideo, setWeeklyVideo] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const { user, profile, loading: authLoading } = useAuthContext()

  console.log('[useDashboard] render — user:', user?.id, '| authLoading:', authLoading, '| loading:', loading)

  const loadDashboardData = useCallback(async () => {
    console.log('[loadDashboardData] appelé — user:', user?.id)

    if (!user) {
      console.warn('[loadDashboardData] pas de user, on arrête')
      setLoading(false)
      return
    }

    setLoading(true)
    setError(null)
    console.log('[loadDashboardData] début du chargement pour user:', user.id)

    try {
      console.log('[loadDashboardData] lancement Promise.all...')

      const [
        pointsResult,
        historyResult,
        referralResult,
        watchesResult,
        weeklyResult
      ] = await Promise.all([
        dashboardService.getUserPoints(user.id).then(r => { console.log('[getUserPoints]', r); return r }),
        dashboardService.getPointsHistory(user.id).then(r => { console.log('[getPointsHistory]', r); return r }),
        dashboardService.getReferralStats(user.id).then(r => { console.log('[getReferralStats]', r); return r }),
        dashboardService.getRecentWatches(user.id).then(r => { console.log('[getRecentWatches]', r); return r }),
        dashboardService.getAvailableWeeklyVideo().then(r => { console.log('[getAvailableWeeklyVideo]', r); return r }),
      ])

      console.log('[loadDashboardData] Promise.all terminé')

      if (pointsResult.error) { console.error('[pointsResult error]', pointsResult.error); throw pointsResult.error }
      if (historyResult.error) { console.error('[historyResult error]', historyResult.error); throw historyResult.error }
      if (referralResult.error) { console.error('[referralResult error]', referralResult.error); throw referralResult.error }
      if (watchesResult.error) { console.error('[watchesResult error]', watchesResult.error); throw watchesResult.error }
      if (weeklyResult.error) { console.error('[weeklyResult error]', weeklyResult.error); throw weeklyResult.error }

      setPoints(pointsResult.data)
      setPointsHistory(historyResult.data || [])
      setReferralStats(referralResult.data)
      setRecentWatches(watchesResult.data || [])
      setWeeklyVideo(weeklyResult.data)

      console.log('[loadDashboardData] ✅ données chargées avec succès')

    } catch (err) {
      console.error('[loadDashboardData] ❌ erreur:', err)
      setError(err.message)
    } finally {
      console.log('[loadDashboardData] finally — setLoading(false)')
      setLoading(false)
    }
  }, [user])

  useEffect(() => {
    console.log('[useEffect] déclenché — authLoading:', authLoading, '| user:', user?.id)

    // Attendre que l'auth soit prête avant de charger
    if (authLoading) {
      console.log('[useEffect] auth encore en cours, on attend...')
      return
    }

    loadDashboardData()
  }, [loadDashboardData, authLoading])

  return {
    points,
    pointsHistory,
    referralStats,
    recentWatches,
    weeklyVideo,
    loading: loading || authLoading,
    error,
    refresh: loadDashboardData,
    userProfile: profile
  }
}