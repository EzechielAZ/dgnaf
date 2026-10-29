// features/video-rewards/services/videoRewardsService.js
import { supabase } from '../../../shared/lib/supabase'

export const videoRewardsService = {
  async getVideos() {
    const { data, error } = await supabase
      .from('videos')
      .select(`*, produit:produit_id (id, nom, image_principale)`)
      .eq('statut', 'publie')
      .in('type', ['permanente', 'hebdomadaire', 'presentation_produit', 'marketing_affilie'])
      .order('date_publication', { ascending: false })
    if (error) return { data: null, error }
    return { data, error: null }
  },

  async getVideoById(videoId) {
    const { data, error } = await supabase
      .from('videos').select('*').eq('id', videoId).single()
    if (error) return { data: null, error }
    return { data, error: null }
  },

  async recordWatch(userId, videoId, durationWatched, idempotencyKey = crypto.randomUUID()) {
    const { data, error } = await supabase.rpc('record_video_watch', {
      p_user_id: userId, p_video_id: videoId,
      p_duration_watched: durationWatched, p_idempotency_key: idempotencyKey
    })
    if (error) {
      console.error('Erreur RPC record_video_watch:', error)
      return { success: false, points_awarded: 0, message: error.message, watch_id: null }
    }
    return data && data[0] ? data[0] : { success: false, points_awarded: 0, message: 'Réponse inattendue', watch_id: null }
  },

  async getPointsConfig(videoId) {
    const { data, error } = await supabase.rpc('get_video_points_config', { p_video_id: videoId })
    if (error) return null
    return data
  },

  async getWatchProgress(userId, videoId) {
    const { data, error } = await supabase
      .from('video_watches')
      .select('temps_regarde, points_gagnes')
      .eq('user_id', userId).eq('video_id', videoId).maybeSingle()
    if (error) return { progress: 0, pointsEarned: 0, error }
    return { progress: data?.temps_regarde || 0, pointsEarned: data?.points_gagnes || 0, error: null }
  },

  async getUserStats(userId) {
    const { data, error } = await supabase
      .from('video_watches').select('points_gagnes, video_id').eq('user_id', userId)
    if (error) return { totalPoints: 0, videosWatched: 0, error }
    return {
      totalPoints: data.reduce((s, w) => s + (w.points_gagnes || 0), 0),
      videosWatched: data.length,
      error: null
    }
  },

  async trackWatch(userId, videoId, watchedSeconds) {
    console.warn('trackWatch est déprécié, utilisez recordWatch()')
    return this.recordWatch(userId, videoId, watchedSeconds)
  },

  // ==================== LIKES VIDÉO ====================

  async getVideoLikes(videoId) {
    const { count, error } = await supabase
      .from('video_likes').select('*', { count: 'exact', head: true }).eq('video_id', videoId)
    if (error) return { count: 0, error }
    return { count: count || 0, error: null }
  },

  async getUserLike(videoId, userId) {
    const { data, error } = await supabase
      .from('video_likes').select('id').eq('video_id', videoId).eq('user_id', userId).maybeSingle()
    if (error) return { liked: false, error }
    return { liked: !!data, error: null }
  },

  async toggleLike(videoId, userId) {
    const { liked } = await this.getUserLike(videoId, userId)
    if (liked) {
      const { error } = await supabase
        .from('video_likes').delete().eq('video_id', videoId).eq('user_id', userId)
      return { liked: false, error }
    }
    const { error } = await supabase
      .from('video_likes').insert({ video_id: videoId, user_id: userId })
    return { liked: true, error }
  },

  // ==================== HELPER PROFILS ====================

  /**
   * Fetch les profils par batch (séparé de la requête commentaires).
   * Indépendant du nom de FK et des RLS sur la relation → beaucoup plus robuste
   * qu'un `user:user_id(...)` inline.
   */
  async _fetchProfiles(userIds) {
    const unique = [...new Set((userIds || []).filter(Boolean))]
    if (!unique.length) return new Map()
    const { data, error } = await supabase
      .from('profiles')
      .select('id, nom_complet')
      .in('id', unique)
    if (error) {
      console.warn('[videoRewards] _fetchProfiles error:', error)
      return new Map()
    }
    return new Map((data || []).map(p => [p.id, p]))
  },

  // ==================== COMMENTAIRES ====================

  async getComments(videoId, userId, page = 0, limit = 20) {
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
        user_id
      `)
      .eq('video_id', videoId)
      .is('parent_comment_id', null)
      .order('created_at', { ascending: false })
      .range(page * limit, (page + 1) * limit - 1)

    if (error) {
      console.error('[videoRewards] getComments error:', error)
      return { comments: [], error }
    }

    // 1. Profils (fetch séparé)
    const profileMap = await this._fetchProfiles((data || []).map(c => c.user_id))

    // 2. Likes actifs de l'utilisateur courant
    let likedSet = new Set()
    if (userId && data?.length) {
      const ids = data.map(c => c.id)
      const { data: likes, error: likesErr } = await supabase
        .from('video_comment_likes')
        .select('comment_id')
        .eq('user_id', userId)
        .is('deleted_at', null)
        .in('comment_id', ids)
      if (likesErr) console.warn('[videoRewards] likes fetch error:', likesErr)
      likedSet = new Set((likes || []).map(l => l.comment_id))
    }

    const comments = data.map(c => ({
      ...c,
      user: profileMap.get(c.user_id) || null,
      user_liked: likedSet.has(c.id),
    }))
    return { comments, error: null }
  },

  async addComment(videoId, userId, content, parentId = null) {
    const { data, error } = await supabase
      .from('video_comments')
      .insert({ video_id: videoId, user_id: userId, content, parent_comment_id: parentId })
      .select(`
        id,
        content,
        created_at,
        updated_at,
        is_edited,
        like_count,
        parent_comment_id,
        user_id
      `)
      .single()

    if (error) {
      console.error('[videoRewards] addComment error:', error)
      return { comment: null, error }
    }

    // Récupérer le profil de l'auteur pour l'afficher tout de suite
    const profileMap = await this._fetchProfiles([userId])
    const comment = {
      ...data,
      user: profileMap.get(userId) || null,
      user_liked: false,
    }
    return { comment, error: null }
  },

  async deleteComment(commentId, userId) {
    const { error } = await supabase
      .from('video_comments').delete().eq('id', commentId).eq('user_id', userId)
    return { error }
  },

  /**
   * Toggle like commentaire via soft-delete.
   * Retourne TOUJOURS un error explicite en cas d'échec (fini le silence).
   */
  async toggleCommentLike(commentId, userId) {
    if (!commentId || !userId) {
      return { liked: false, error: new Error('commentId ou userId manquant') }
    }

    const { data: existing, error: fetchErr } = await supabase
      .from('video_comment_likes')
      .select('id, deleted_at')
      .eq('comment_id', commentId)
      .eq('user_id', userId)
      .maybeSingle()

    if (fetchErr) {
      console.error('[videoRewards] toggleCommentLike fetch error:', fetchErr)
      return { liked: false, error: fetchErr }
    }

    if (existing) {
      const isDeleted = !!existing.deleted_at
      const nextDeletedAt = isDeleted ? null : new Date().toISOString()
      const { error } = await supabase
        .from('video_comment_likes')
        .update({ deleted_at: nextDeletedAt })
        .eq('id', existing.id)
      if (error) {
        console.error('[videoRewards] toggleCommentLike update error:', error)
        return { liked: false, error }
      }
      return { liked: isDeleted, error: null }
    }

    const { error } = await supabase
      .from('video_comment_likes')
      .insert({ comment_id: commentId, user_id: userId })
    if (error) {
      console.error('[videoRewards] toggleCommentLike insert error:', error)
      return { liked: false, error }
    }
    return { liked: true, error: null }
  },
}