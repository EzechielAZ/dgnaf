import { useState, useEffect, useCallback, useRef } from 'react'
import { dashboardService } from '../services/dashboardService'
import { useAuthContext } from '../../../shared/contexts/AuthContext'

export const useDashboard = () => {
  const [points, setPoints] = useState({ personnel: 0, direct: 0, indirect: 0, total: 0 })
  const [pointsHistory, setPointsHistory] = useState([])
  const [referralStats, setReferralStats] = useState({ direct: 0, indirect: 0 })
  const [recentWatches, setRecentWatches] = useState([])
  const [weeklyVideo, setWeeklyVideo] = useState(null)
  
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const { user, profile, loading: authLoading } = useAuthContext()
  const isFetching = useRef(false)
  const renderCount = useRef(0)

  // 1. Traceur de cycle de vie
  renderCount.current++
  console.log(`%c ⚡ [Render #${renderCount.current}] useDashboard `, 'background: #222; color: #bada55')

  const loadDashboardData = useCallback(async () => {
    // PRÉDICTION : Si l'ID est manquant, c'est l'Auth qui a sauté
    if (!user?.id) {
      console.warn("⚠️ [Prediction] Blocage : user.id est absent. L'authentification n'est pas encore prête ou a expiré.")
      if (!authLoading) setLoading(false)
      return
    }

    if (isFetching.current) {
      console.log("⏳ [Debug] Requête déjà en cours, tentative ignorée.")
      return
    }

    try {
      isFetching.current = true
      setLoading(true)
      setError(null)
      
      const startTime = performance.now()
      console.log(`🚀 [Fetch Start] Début du chargement pour: ${user.id}`)

      // 2. Monitoring individuel des services (pour identifier le maillon faible)
      const results = await Promise.allSettled([
        dashboardService.getUserPoints(user.id),
        dashboardService.getPointsHistory(user.id),
        dashboardService.getReferralStats(user.id),
        dashboardService.getRecentWatches(user.id),
        dashboardService.getAvailableWeeklyVideo()
      ])

      const endTime = performance.now()
      console.log(`⏱️ [Timing] Requêtes terminées en ${Math.round(endTime - startTime)}ms`)

      // 3. Analyseur de résultats (Check si un service a crashé en silence)
      const dataMapping = [
        { name: 'Points', setter: setPoints, default: { personnel: 0, direct: 0, indirect: 0, total: 0 } },
        { name: 'History', setter: setPointsHistory, default: [] },
        { name: 'Referrals', setter: setReferralStats, default: { direct: 0, indirect: 0 } },
        { name: 'Watches', setter: setRecentWatches, default: [] },
        { name: 'WeeklyVideo', setter: setWeeklyVideo, default: null }
      ]

      results.forEach((res, index) => {
        const serviceName = dataMapping[index].name
        
        if (res.status === 'rejected') {
          console.error(`❌ [Critical] Service ${serviceName} a crashé au niveau réseau :`, res.reason)
        } else {
          const { data, error: serviceError } = res.value
          
          if (serviceError) {
            console.error(`⚠️ [Service Error] ${serviceName} a renvoyé une erreur :`, serviceError)
            // PRÉDICTION : RLS ou Table manquante
            if (serviceError.code === '42P01') console.warn(`🔍 [Prediction] Table liée à ${serviceName} introuvable dans la DB.`)
            if (serviceError.code === 'PGRST116') console.warn(`🔍 [Prediction] Problème de format JSON sur ${serviceName}.`)
          } else {
            console.log(`✅ [Data Success] ${serviceName}:`, data)
            dataMapping[index].setter(data || dataMapping[index].default)
          }
        }
      })

    } catch (err) {
      console.error('💥 [Hook Crash] Erreur imprévue dans useDashboard:', err)
      setError(err.message)
    } finally {
      setLoading(false)
      isFetching.current = false
      console.log("🏁 [Fetch End] Sortie du chargement.")
    }
  }, [user?.id, authLoading])

  // 4. Observateur de l'état Auth
  useEffect(() => {
    console.log(`👤 [Auth Observer] State -> Loading: ${authLoading}, User: ${user?.id ? 'Connecté' : 'Null'}`)
    
    if (!authLoading) {
      if (user) {
        loadDashboardData()
      } else {
        setLoading(false)
      }
    }
  }, [user?.id, authLoading, loadDashboardData])

  return {
    points,
    pointsHistory,
    referralStats,
    recentWatches,
    weeklyVideo,
    loading: authLoading || loading, 
    error,
    refresh: loadDashboardData,
    userProfile: profile
  }
}