import { supabase } from '../../../shared/lib/supabase'

export const videoService = {
  // Récupérer toutes les vidéos disponibles pour l'utilisateur
  async getAvailableVideos(userId) {
    const today = new Date().toISOString()

    // Vidéos permanentes + vidéo hebdo si disponible
    const { data, error } = await supabase
      .from('videos')
      .select('*')
      .eq('statut', 'publie')
      .or(`type.eq.permanente,and(type.eq.hebdomadaire,date_expiration.gt.${today},date_publication.lt.${today})`)
      .order('date_publication', { ascending: false })

    if (error) return { data: null, error }

    // Marquer les vidéos déjà regardées par l'utilisateur
    const { data: watches, error: watchesError } = await supabase
      .from('video_watches')
      .select('video_id')
      .eq('user_id', userId)

    if (watchesError) return { data: null, error: watchesError }

    const watchedIds = new Set(watches.map(w => w.video_id))

    const videosWithStatus = data.map(video => ({
      ...video,
      alreadyWatched: watchedIds.has(video.id)
    }))

    return { data: videosWithStatus, error: null }
  },

  // Récupérer une vidéo spécifique
  async getVideoById(videoId, userId) {
    const { data: video, error } = await supabase
      .from('videos')
      .select('*')
      .eq('id', videoId)
      .eq('statut', 'publie')
      .single()

    if (error) return { data: null, error }

    // Vérifier si l'utilisateur a déjà regardé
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

  // Récupérer les paramètres de points (depuis la table settings)
  async getPointsSettings() {
    const { data, error } = await supabase
      .from('settings')
      .select('*')
      .in('cle', ['points_par_minute', 'commission_niveau1_pourcent', 'commission_niveau2_pourcent'])

    if (error) return { data: null, error }

    const settings = {}
    data.forEach(item => {
      settings[item.cle] = item.valeur
    })

    return { data: settings, error: null }
  },

  // Enregistrer un visionnage et calculer les points
  async recordWatch(userId, videoId, tempsRegarde) {
    // 1. Récupérer les paramètres
    const { data: settings, error: settingsError } = await this.getPointsSettings()
    if (settingsError) return { error: settingsError }

    const pointsParMinute = Number(settings.points_par_minute) || 10
    const pointsGagnes = (tempsRegarde / 60) * pointsParMinute

    // 2. Insérer le visionnage
    const { data: watch, error: watchError } = await supabase
      .from('video_watches')
      .insert({
        user_id: userId,
        video_id: videoId,
        temps_regarde: tempsRegarde,
        points_gagnes: pointsGagnes
      })
      .select()
      .single()

    if (watchError) return { error: watchError }

    // 3. Ajouter les points personnels
    const { error: pointsError } = await supabase
      .from('point_transactions')
      .insert({
        user_id: userId,
        montant: pointsGagnes,
        categorie: 'personnel',
        source_type: 'video',
        source_id: watch.id
      })

    if (pointsError) return { error: pointsError }

    // 4. Distribuer les points aux parrains (niveau 1 et 2)
    await this.distributeReferralPoints(userId, pointsGagnes, watch.id)

    return { data: watch, error: null }
  },

  // Distribuer les points aux parrains
  async distributeReferralPoints(userId, pointsGagnes, watchId) {
    // Récupérer le parrain direct
    const { data: referral, error: refError } = await supabase
      .from('referrals')
      .select('parrain_id')
      .eq('filleul_id', userId)
      .single()

    if (refError || !referral) return // Pas de parrain

    const parrainDirectId = referral.parrain_id

    // Récupérer les pourcentages
    const { data: settings } = await this.getPointsSettings()
    const pourcentN1 = Number(settings.commission_niveau1_pourcent) || 10
    const pourcentN2 = Number(settings.commission_niveau2_pourcent) || 5

    // Points pour le niveau 1
    const pointsN1 = (pointsGagnes * pourcentN1) / 100

    if (pointsN1 > 0) {
      await supabase.from('point_transactions').insert({
        user_id: parrainDirectId,
        montant: pointsN1,
        categorie: 'direct',
        source_type: 'video',
        source_id: watchId
      })
    }

    // Récupérer le parrain indirect (parrain du parrain)
    const { data: ref2, error: ref2Error } = await supabase
      .from('referrals')
      .select('parrain_id')
      .eq('filleul_id', parrainDirectId)
      .single()

    if (!ref2Error && ref2) {
      const pointsN2 = (pointsGagnes * pourcentN2) / 100
      if (pointsN2 > 0) {
        await supabase.from('point_transactions').insert({
          user_id: ref2.parrain_id,
          montant: pointsN2,
          categorie: 'indirect',
          source_type: 'video',
          source_id: watchId
        })
      }
    }
  },

  // Vérifier si l'utilisateur peut regarder la vidéo (pas déjà regardée + pas expirée)
  async canWatch(videoId, userId) {
    const { data: video, error } = await supabase
      .from('videos')
      .select('type, date_expiration')
      .eq('id', videoId)
      .single()

    if (error) return { canWatch: false, reason: 'Vidéo introuvable' }

    // Vérifier expiration pour vidéo hebdo
    if (video.type === 'hebdomadaire') {
      const now = new Date()
      const expiration = new Date(video.date_expiration)
      if (now > expiration) {
        return { canWatch: false, reason: 'Cette vidéo a expiré' }
      }
    }

    // Vérifier si déjà regardée
    const { count, error: countError } = await supabase
      .from('video_watches')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId)
      .eq('video_id', videoId)

    if (!countError && count > 0) {
      return { canWatch: false, reason: 'Vous avez déjà regardé cette vidéo' }
    }

    return { canWatch: true, reason: null }
  }
}