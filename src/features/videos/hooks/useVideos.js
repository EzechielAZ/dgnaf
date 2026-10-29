// features/videos/hooks/useVideos.js
import { useState, useEffect, useCallback } from 'react'
import { videoService } from '../services/videoService'
import { useAuthContext } from '../../../shared/contexts/AuthContext'

export const useVideos = () => {
  const [videos, setVideos] = useState([])
  const [currentVideo, setCurrentVideo] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [watching, setWatching] = useState(false)
  const [watchProgress, setWatchProgress] = useState(0)

  // ✅ NOUVEAU : config du parcours séquentiel
  // { feature_enabled, sequence_started, current_position, ... }
  const [sequenceConfig, setSequenceConfig] = useState(null)

  const { user } = useAuthContext()

  const loadVideos = useCallback(async () => {
    if (!user) {
      setLoading(false)
      return
    }

    setLoading(true)
    setError(null)

    try {
      const { data, error, config } = await videoService.getAvailableVideos(user.id)
      if (error) throw error
      setVideos(data || [])
      setSequenceConfig(config || null)   // ✅ AJOUT
    } catch (err) {
      console.error('Erreur chargement vidéos:', err)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [user])

  const loadVideo = useCallback(async (videoId) => {
    if (!user) {
      setLoading(false)
      return
    }

    setLoading(true)
    setError(null)

    try {
      const { canWatch, reason } = await videoService.canWatch(videoId, user.id)
      if (!canWatch) {
        setError(reason)
        setLoading(false)
        return
      }

      const { data, error } = await videoService.getVideoById(videoId, user.id)
      if (error) throw error
      setCurrentVideo(data)
    } catch (err) {
      console.error('Erreur chargement vidéo:', err)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [user])

  const startWatching = (video) => {
    setCurrentVideo(video)
    setWatching(true)
    setWatchProgress(0)
  }

  const updateProgress = (progress) => setWatchProgress(progress)

  const finishWatching = async (tempsRegarde) => {
    if (!user || !currentVideo) {
      return { success: false, error: 'Non connecté ou vidéo manquante' }
    }

    try {
      const { error } = await videoService.recordWatch(user.id, currentVideo.id, tempsRegarde)
      if (error) throw error

      await loadVideos()
      setCurrentVideo(prev => ({ ...prev, alreadyWatched: true }))
      setWatching(false)
      return { success: true }
    } catch (err) {
      console.error('Erreur enregistrement visionnage:', err)
      setError(err.message)
      return { success: false, error: err }
    }
  }

  useEffect(() => {
    loadVideos()
  }, [loadVideos])

  return {
    videos, currentVideo, loading, error, watching, watchProgress,
    sequenceConfig,   // ✅ AJOUT
    loadVideos, loadVideo, startWatching, updateProgress, finishWatching
  }
}