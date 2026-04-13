// features/videos/services/videoService.js
import { supabase } from '../../../shared/lib/supabase'

export const videoService = {
  // Vérifie si l'utilisateur est majeur (18+)
  checkAdult(dateNaissance) {
    if (!dateNaissance) return null // null = non défini
    const birth = new Date(dateNaissance)
    const today = new Date()
    let age = today.getFullYear() - birth.getFullYear()
    const m = today.getMonth() - birth.getMonth()
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--
    return age >= 18
  },

  // Récupère toutes les vidéos disponibles pour l'utilisateur (avec filtrage d'âge)
  async getAvailableVideos(userId) {
    const today = new Date().toISOString()

    // Récupérer la date de naissance de l'utilisateur
    const { data: user, error: userError } = await supabase
      .from('users')
      .select('date_naissance')
      .eq('id', userId)
      .single()
    if (userError) return { data: null, error: userError }

    const isAdult = this.checkAdult(user?.date_naissance)

    // Requête de base : vidéos publiées, non expirées (hebdomadaires)
    let query = supabase
      .from('videos')
      .select('*')
      .eq('statut', 'publie')
      .or(`type.eq.permanente,and(type.eq.hebdomadaire,date_expiration.gt.${today},date_publication.lt.${today})`)
      .order('date_publication', { ascending: false })

    const { data, error } = await query
    if (error) return { data: null, error }

    // Filtrer les vidéos restreintes si l'utilisateur n'est pas majeur
    let filtered = data
    if (!isAdult) {
      filtered = data.filter(v => !v.restricted)
    }

    // Marquer les vidéos déjà regardées
    const { data: watches, error: watchesError } = await supabase
      .from('video_watches')
      .select('video_id')
      .eq('user_id', userId)
    if (watchesError) return { data: null, error: watchesError }

    const watchedIds = new Set(watches.map(w => w.video_id))
    const videosWithStatus = filtered.map(video => ({
      ...video,
      alreadyWatched: watchedIds.has(video.id)
    }))

    return { data: videosWithStatus, error: null }
  },

  // Récupère une vidéo spécifique avec vérification d'âge
  async getVideoById(videoId, userId) {
    const { data: video, error } = await supabase
      .from('videos')
      .select('*')
      .eq('id', videoId)
      .eq('statut', 'publie')
      .single()
    if (error) return { data: null, error }

    // Vérification d'âge pour les vidéos restreintes
    if (video.restricted) {
      const { data: user, error: userError } = await supabase
        .from('users')
        .select('date_naissance')
        .eq('id', userId)
        .single()
      if (userError) return { data: null, error: userError }
      const isAdult = this.checkAdult(user?.date_naissance)
      if (!isAdult) {
        return { data: null, error: { message: 'Contenu réservé aux 18 ans et plus' } }
      }
    }

    // Vérifier si déjà regardée
    const { data: watch, error: watchError } = await supabase
      .from('video_watches')
      .select('*')
      .eq('user_id', userId)
      .eq('video_id', videoId)
      .maybeSingle()
    if (watchError) return { data: null, error: watchError }

    return {
      data: {
        ...video,
        alreadyWatched: !!watch,
        watchData: watch
      },
      error: null
    }
  },

  // Récupère les paramètres de points depuis app_settings
  async getPointsSettings() {
    const keys = [
      'video.points.per_second',
      'video.min_watch_seconds',
      'video.max_points_per_video',
      'video.commission.direct_percent',
      'video.commission.indirect_percent'
    ]
    const { data, error } = await supabase
      .from('app_settings')
      .select('key, value')
      .in('key', keys)
    if (error) return { data: null, error }

    const settings = {}
    data.forEach(item => {
      settings[item.key] = item.value
    })
    return { data: settings, error: null }
  },

  // Enregistre un visionnage en utilisant la RPC (logique métier centralisée)
  async recordWatch(userId, videoId, tempsRegarde) {
    const { data, error } = await supabase.rpc('record_video_watch', {
      p_user_id: userId,
      p_video_id: videoId,
      p_duration_watched: tempsRegarde,
      p_idempotency_key: crypto.randomUUID()
    })
    if (error) return { error }
    const result = data && data[0] ? data[0] : { success: false, points_awarded: 0, message: 'Erreur inconnue' }
    if (!result.success) {
      return { error: { message: result.message } }
    }
    return { data: { points_gagnes: result.points_awarded }, error: null }
  },

  // Distribution aux parrains (dépréciée : gérée par la RPC)
  async distributeReferralPoints(userId, pointsGagnes, watchId) {
    console.warn('distributeReferralPoints est déprécié, la RPC record_video_watch gère les commissions')
    return
  },

  // Vérifie si l'utilisateur peut regarder la vidéo (âge + expiration + déjà vu optionnel)
  async canWatch(videoId, userId) {
    const { data: video, error } = await supabase
      .from('videos')
      .select('type, date_expiration, restricted')
      .eq('id', videoId)
      .single()
    if (error) return { canWatch: false, reason: 'Vidéo introuvable' }

    // Vérification âge pour restreint
    if (video.restricted) {
      const { data: user, error: userError } = await supabase
        .from('users')
        .select('date_naissance')
        .eq('id', userId)
        .single()
      if (userError) return { canWatch: false, reason: 'Erreur profil' }
      const isAdult = this.checkAdult(user?.date_naissance)
      if (!isAdult) {
        return { canWatch: false, reason: 'Contenu réservé aux 18 ans et plus' }
      }
    }

    // Vérifier expiration pour vidéo hebdomadaire
    if (video.type === 'hebdomadaire') {
      const now = new Date()
      const expiration = new Date(video.date_expiration)
      if (now > expiration) {
        return { canWatch: false, reason: 'Cette vidéo a expiré' }
      }
    }

    // La vérification "déjà regardée" est déléguée à la RPC (selon allow_multiple)
    return { canWatch: true, reason: null }
  }
}