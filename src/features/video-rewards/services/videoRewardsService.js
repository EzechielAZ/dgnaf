// features/video-rewards/services/videoRewardsService.js
import { supabase } from '../../../shared/lib/supabase'

export const videoRewardsService = {
  /**
   * Récupère toutes les vidéos disponibles
   */
  async getVideos() {
    const { data, error } = await supabase
      .from('videos')
      .select(`
        *,
        produit:produit_id (
          id,
          nom,
          image_principale
        )
      `)
      .eq('statut', 'publie')
      .in('type', ['permanente', 'hebdomadaire', 'presentation_produit', 'marketing_affilie'])
      .order('date_publication', { ascending: false })

    if (error) return { data: null, error }
    return { data, error: null }
  },

  /**
   * Récupère une vidéo par son ID
   */
  async getVideoById(videoId) {
    const { data, error } = await supabase
      .from('videos')
      .select('*')
      .eq('id', videoId)
      .single()

    if (error) return { data: null, error }
    return { data, error: null }
  },

  /**
   * Enregistre un visionnage via la fonction RPC
   */
  async recordWatch(userId, videoId, durationWatched, idempotencyKey = crypto.randomUUID()) {
    const { data, error } = await supabase.rpc('record_video_watch', {
      p_user_id: userId,
      p_video_id: videoId,
      p_duration_watched: durationWatched,
      p_idempotency_key: idempotencyKey
    })

    if (error) {
      console.error('Erreur RPC record_video_watch:', error)
      return { success: false, points_awarded: 0, message: error.message, watch_id: null }
    }
    const result = data && data[0] ? data[0] : { success: false, points_awarded: 0, message: 'Réponse inattendue', watch_id: null }
    return result
  },

  /**
   * Récupère la configuration des points pour une vidéo
   */
  async getPointsConfig(videoId) {
    const { data, error } = await supabase.rpc('get_video_points_config', { p_video_id: videoId })
    if (error) return null
    return data
  },

  /**
   * Récupère la progression de l'utilisateur pour une vidéo
   */
  async getWatchProgress(userId, videoId) {
    const { data, error } = await supabase
      .from('video_watches')
      .select('temps_regarde, points_gagnes')
      .eq('user_id', userId)
      .eq('video_id', videoId)
      .maybeSingle()

    if (error) return { progress: 0, pointsEarned: 0, error }
    return {
      progress: data?.temps_regarde || 0,
      pointsEarned: data?.points_gagnes || 0,
      error: null
    }
  },

  /**
   * Récupère les statistiques globales de l'utilisateur
   */
  async getUserStats(userId) {
    const { data, error } = await supabase
      .from('video_watches')
      .select('points_gagnes, video_id')
      .eq('user_id', userId)

    if (error) return { totalPoints: 0, videosWatched: 0, error }

    const totalPoints = data.reduce((sum, w) => sum + (w.points_gagnes || 0), 0)
    const videosWatched = data.length

    return { totalPoints, videosWatched, error: null }
  },

  /**
   * @deprecated Utilisez recordWatch()
   */
  async trackWatch(userId, videoId, watchedSeconds, pointsEarned) {
    console.warn('trackWatch est déprécié, utilisez recordWatch()')
    return this.recordWatch(userId, videoId, watchedSeconds)
  },

  // ==================== LIKES ====================

  async getVideoLikes(videoId) {
    const { count, error } = await supabase
      .from('video_likes')
      .select('*', { count: 'exact', head: true })
      .eq('video_id', videoId)
    if (error) return { count: 0, error }
    return { count: count || 0, error: null }
  },

  async getUserLike(videoId, userId) {
    const { data, error } = await supabase
      .from('video_likes')
      .select('id')
      .eq('video_id', videoId)
      .eq('user_id', userId)
      .maybeSingle()
    if (error) return { liked: false, error }
    return { liked: !!data, error: null }
  },

  async toggleLike(videoId, userId) {
    const { liked } = await this.getUserLike(videoId, userId)
    if (liked) {
      const { error } = await supabase
        .from('video_likes')
        .delete()
        .eq('video_id', videoId)
        .eq('user_id', userId)
      return { liked: false, error }
    } else {
      const { error } = await supabase
        .from('video_likes')
        .insert({ video_id: videoId, user_id: userId })
      return { liked: true, error }
    }
  },

  // ==================== COMMENTAIRES ====================

  async getComments(videoId, page = 0, limit = 20) {
    const { data, error } = await supabase
      .from('video_comments')
      .select(`
        id,
        content,
        created_at,
        updated_at,
        is_edited,
        like_count,
        parent_comment_id,
        user:user_id (id, nom_complet, email)
      `)
      .eq('video_id', videoId)
      .is('parent_comment_id', null)
      .order('created_at', { ascending: false })
      .range(page * limit, (page + 1) * limit - 1)
    if (error) return { comments: [], error }
    const comments = data.map(c => ({
      ...c,
      user: c.user?.[0] || null
    }))
    return { comments, error: null }
  },

  async addComment(videoId, userId, content, parentId = null) {
    const { data, error } = await supabase
      .from('video_comments')
      .insert({
        video_id: videoId,
        user_id: userId,
        content,
        parent_comment_id: parentId
      })
      .select(`
        id,
        content,
        created_at,
        updated_at,
        is_edited,
        like_count,
        parent_comment_id,
        user:user_id (id, nom_complet, email)
      `)
      .single()
    if (error) return { comment: null, error }
    const comment = { ...data, user: data.user?.[0] || null }
    return { comment, error: null }
  },

  async deleteComment(commentId, userId) {
    const { error } = await supabase
      .from('video_comments')
      .delete()
      .eq('id', commentId)
      .eq('user_id', userId)
    return { error }
  }
}