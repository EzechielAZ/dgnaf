// features/video-rewards/hooks/useVideoRewards.js
import { useState, useEffect, useCallback } from 'react'
import { videoRewardsService } from '../services/videoRewardsService'
import { useAuthContext } from '../../../shared/contexts/AuthContext'

export const useVideoRewards = () => {
  const { user } = useAuthContext()
  const [videos, setVideos] = useState([])
  const [currentVideo, setCurrentVideo] = useState(null)
  const [watchProgress, setWatchProgress] = useState({})          // { videoId: { progress, pointsEarned } }
  const [pointsConfig, setPointsConfig] = useState({})            // { videoId: { min_seconds, points_per_second, fixed_points, ... } }
  const [userStats, setUserStats] = useState({ totalPoints: 0, videosWatched: 0 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // --- ÉTATS POUR LES LIKES ET COMMENTAIRES ---
  const [videoLikes, setVideoLikes] = useState({})          // { videoId: likeCount }
  const [userLiked, setUserLiked] = useState({})            // { videoId: boolean }
  const [videoComments, setVideoComments] = useState({})    // { videoId: [comments] }
  const [commentLoading, setCommentLoading] = useState({})  // { videoId: boolean }

  // --- CHARGEMENT DES VIDÉOS (inchangé) ---
  const loadVideos = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const { data, error } = await videoRewardsService.getVideos()
      if (error) throw error
      setVideos(data || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  // --- STATS UTILISATEUR (inchangé) ---
  const loadUserStats = useCallback(async () => {
    if (!user) return
    try {
      const { totalPoints, videosWatched } = await videoRewardsService.getUserStats(user.id)
      setUserStats({ totalPoints, videosWatched })
    } catch (err) {
      console.error('Erreur chargement stats:', err)
    }
  }, [user])

  // --- RECORD WATCH (inchangé) ---
  const recordWatch = useCallback(async (videoId, durationWatched, idempotencyKey) => {
    if (!user) return { success: false, points_awarded: 0, message: 'Non connecté' }

    try {
      const result = await videoRewardsService.recordWatch(user.id, videoId, durationWatched, idempotencyKey)
      if (result.success) {
        const newProgress = Math.max(durationWatched, watchProgress[videoId]?.progress || 0)
        const newPoints = (watchProgress[videoId]?.pointsEarned || 0) + result.points_awarded
        setWatchProgress(prev => ({
          ...prev,
          [videoId]: { progress: newProgress, pointsEarned: newPoints }
        }))
        await loadUserStats()
      }
      return result
    } catch (err) {
      console.error('Erreur recordWatch:', err)
      return { success: false, points_awarded: 0, message: err.message, watch_id: null }
    }
  }, [user, watchProgress, loadUserStats])

  // --- trackWatch (dépréciée) ---
  const trackWatch = useCallback(async (videoId, watchedSeconds) => {
    console.warn('trackWatch est dépréciée, utilisez recordWatch()')
    return recordWatch(videoId, watchedSeconds)
  }, [recordWatch])

  // --- LOAD VIDEO (inchangé) ---
  const loadVideo = useCallback(async (videoId) => {
    setLoading(true)
    setError(null)
    try {
      const { data, error } = await videoRewardsService.getVideoById(videoId)
      if (error) throw error
      setCurrentVideo(data)

      const config = await videoRewardsService.getPointsConfig(videoId)
      if (config) setPointsConfig(prev => ({ ...prev, [videoId]: config }))

      if (user) {
        const { progress, pointsEarned } = await videoRewardsService.getWatchProgress(user.id, videoId)
        setWatchProgress(prev => ({ ...prev, [videoId]: { progress, pointsEarned } }))
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [user])

  // --- LOAD ALL PROGRESS (inchangé) ---
  const loadAllProgress = useCallback(async () => {
    if (!user || videos.length === 0) return
    const progressMap = {}
    for (const video of videos) {
      const { progress, pointsEarned } = await videoRewardsService.getWatchProgress(user.id, video.id)
      if (progress > 0) progressMap[video.id] = { progress, pointsEarned }
    }
    setWatchProgress(progressMap)
  }, [user, videos])

  // --- LOAD ALL POINTS CONFIG (inchangé) ---
  const loadAllPointsConfig = useCallback(async () => {
    if (videos.length === 0) return
    const configMap = {}
    for (const video of videos) {
      const config = await videoRewardsService.getPointsConfig(video.id)
      if (config) configMap[video.id] = config
    }
    setPointsConfig(configMap)
  }, [videos])

  // ================== LIKES VIDÉO ==================

  const loadLikesCount = useCallback(async (videoId) => {
    const { count } = await videoRewardsService.getVideoLikes(videoId)
    setVideoLikes(prev => ({ ...prev, [videoId]: count }))
    return count
  }, [])

  const loadUserLiked = useCallback(async (videoId) => {
    if (!user) return false
    const { liked } = await videoRewardsService.getUserLike(videoId, user.id)
    setUserLiked(prev => ({ ...prev, [videoId]: liked }))
    return liked
  }, [user])

  const toggleLike = useCallback(async (videoId) => {
    if (!user) return false
    const result = await videoRewardsService.toggleLike(videoId, user.id)
    if (!result.error) {
      setUserLiked(prev => ({ ...prev, [videoId]: result.liked }))
      setVideoLikes(prev => ({
        ...prev,
        [videoId]: (prev[videoId] || 0) + (result.liked ? 1 : -1)
      }))
    }
    return result.liked
  }, [user])

  // ================== COMMENTAIRES ==================

  // Charger les commentaires d'une vidéo (avec user_liked calculé côté service)
  const loadComments = useCallback(async (videoId, page = 0) => {
    setCommentLoading(prev => ({ ...prev, [videoId]: true }))
    const { comments } = await videoRewardsService.getComments(videoId, user?.id || null, page)
    setVideoComments(prev => ({ ...prev, [videoId]: comments }))
    setCommentLoading(prev => ({ ...prev, [videoId]: false }))
    return comments
  }, [user?.id])

  const addComment = useCallback(async (videoId, content, parentId = null) => {
    if (!user) return null
    const { comment, error } = await videoRewardsService.addComment(videoId, user.id, content, parentId)
    if (!error && comment) {
      setVideoComments(prev => ({
        ...prev,
        [videoId]: [comment, ...(prev[videoId] || [])]
      }))
    }
    return comment
  }, [user])

  const deleteComment = useCallback(async (videoId, commentId) => {
    if (!user) return false
    const { error } = await videoRewardsService.deleteComment(commentId, user.id)
    if (!error) {
      setVideoComments(prev => ({
        ...prev,
        [videoId]: (prev[videoId] || []).filter(c => c.id !== commentId)
      }))
      return true
    }
    return false
  }, [user])

  // Basculer le like d'un commentaire (avec optimistic update)
  // ── PATCH : logs explicites + garde user + message d'erreur clair ──
  const toggleCommentLike = useCallback(async (commentId) => {
    if (!user) {
      console.warn('[useVideoRewards] toggleCommentLike: user non connecté')
      return { success: false, error: 'Connectez-vous pour aimer un commentaire' }
    }

    const result = await videoRewardsService.toggleCommentLike(commentId, user.id)
    if (result.error) {
      console.error('[useVideoRewards] toggleCommentLike error:', result.error)
      return { success: false, error: result.error.message || 'Erreur inconnue' }
    }

    setVideoComments(prev => {
      const updated = {}
      for (const videoId in prev) {
        updated[videoId] = prev[videoId].map(c =>
          c.id === commentId
            ? {
                ...c,
                user_liked: result.liked,
                like_count: Math.max(0, (c.like_count || 0) + (result.liked ? 1 : -1)),
              }
            : c
        )
      }
      return updated
    })

    return { success: true, liked: result.liked }
  }, [user])

  // Initialiser les données sociales pour une vidéo (à appeler dans le player)
  const initSocialData = useCallback(async (videoId) => {
    await Promise.all([
      loadLikesCount(videoId),
      loadUserLiked(videoId),
      loadComments(videoId)
    ])
  }, [loadLikesCount, loadUserLiked, loadComments])

  // --- EFFETS INITIAUX (inchangés) ---
  useEffect(() => {
    loadVideos()
  }, [loadVideos])

  useEffect(() => {
    if (user) {
      loadUserStats()
      if (videos.length > 0) {
        loadAllProgress()
        loadAllPointsConfig()
      }
    }
  }, [user, videos, loadUserStats, loadAllProgress, loadAllPointsConfig])

  // --- RETOUR DU HOOK ---
  return {
    // Vidéos / chargement
    videos,
    currentVideo,
    watchProgress,
    pointsConfig,
    userStats,
    loading,
    error,
    loadVideos,
    loadVideo,
    recordWatch,
    trackWatch,
    loadUserStats,

    // Likes vidéo
    videoLikes,        // object { videoId: count }
    userLiked,         // object { videoId: boolean }
    toggleLike,
    loadLikesCount,
    loadUserLiked,

    // Commentaires
    videoComments,     // object { videoId: [comments] }
    commentLoading,    // object { videoId: boolean }
    loadComments,
    addComment,
    deleteComment,
    toggleCommentLike, // ← AJOUT (avec logs + gestion d'erreur)
    initSocialData,    // charge likes + userLiked + comments en une fois

    // ✅ NOUVEAU : ID de l'utilisateur courant, exposé pour détecter "Vous"
    currentUserId: user?.id || null,
  }
}