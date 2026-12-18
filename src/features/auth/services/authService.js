// E:\fondation-ecommerce\src\features\auth\services\authService.js
import { supabase } from '../../../shared/lib/supabase'

// Fonction utilitaire pour générer des codes d'affiliation
function generateRefCode(prefix) {
  return prefix + '_' + Math.random().toString(36).substring(2, 10).toUpperCase()
}

export const authService = {
  // Inscription
  async signUp({ email, password, nom, telephone, gcuAcceptedAt }) {
    console.log('🔵 [signUp] DÉMARRAGE', { email, nom })
    
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { nom_complet: nom, telephone, gcu_accepted_at: gcuAcceptedAt || null }
        }
      })

      if (error) throw error

      if (data.user) {
        const userData = {
          id: data.user.id,
          nom_complet: nom,
          email,
          telephone,
          mot_de_passe: 'géré par supabase auth',
          ref_code_fondation: generateRefCode('FOND'),
          ref_code_ecommerce: generateRefCode('ECO'),
          role: 'user',
          date_inscription: new Date().toISOString()
        }
        
        const { error: insertError } = await supabase.from('users').insert(userData)
        if (insertError) throw insertError
        console.log('✅ [signUp] INSERTION TABLE USERS RÉUSSIE')
      }

      return { data, error: null }
    } catch (err) {
      console.error('❌ [signUp] ERREUR:', err.message)
      return { data: null, error: err }
    }
  },

  // Connexion
  async signIn({ email, password }) {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) throw error
      return { data, error: null }
    } catch (err) {
      console.error('❌ [signIn] ERREUR:', err.message)
      return { data: null, error: err }
    }
  },

  // Connexion / inscription avec Google (redirection OAuth)
  async signInWithGoogle() {
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: `${window.location.origin}/dashboard` },
      })
      if (error) throw error
      return { error: null }
    } catch (err) {
      console.error('❌ [signInWithGoogle] ERREUR:', err.message)
      return { error: err }
    }
  },

  // Déconnexion
  async signOut() {
    try {
      const { error } = await supabase.auth.signOut()
      if (error) throw error
      return { error: null }
    } catch (err) {
      return { error: err }
    }
  },

  // Utilisateur courant
  async getCurrentUser() {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      return user
    } catch (err) {
      return null
    }
  },

  // Récupérer le profil complet (VERSION BÉTON)
  async getUserProfile(userId) {
    if (!userId) return { data: null, error: new Error('userId manquant') }
    
    console.log('🔵 [getUserProfile] Appel table users pour:', userId)
    
    try {
      // 1. Tentative de récupération
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', userId)
        .maybeSingle()
      
      if (error) throw error
      
      // 2. Si le profil existe, on le renvoie
      if (data) {
        console.log('✅ [getUserProfile] Profil trouvé')
        return { data, error: null }
      }
      
      // 3. Cas de secours : Création si l'utilisateur existe dans Auth mais pas dans la table
      console.warn('⚠️ [getUserProfile] Profil absent de la table, création de secours...')
      const { data: { user } } = await supabase.auth.getUser()
      
      if (user && user.id === userId) {
        const newProfile = {
          id: userId,
          nom_complet: user.user_metadata?.nom_complet || user.user_metadata?.full_name || user.user_metadata?.name || 'Utilisateur',
          email: user.email,
          telephone: user.user_metadata?.telephone || 'Non renseigné',
          mot_de_passe: 'géré par supabase auth',
          ref_code_fondation: generateRefCode('FOND'),
          ref_code_ecommerce: generateRefCode('ECO'),
          role: 'user',
          date_inscription: new Date().toISOString()
        }
        
        const { data: insertedData, error: insertError } = await supabase
          .from('users')
          .insert(newProfile)
          .select()
          .maybeSingle()
          
        if (insertError) throw insertError
        console.log('✅ [getUserProfile] Profil de secours créé avec succès')
        return { data: insertedData, error: null }
      }
      
      return { data: null, error: new Error('Utilisateur non trouvé') }
    } catch (err) {
      console.error('❌ [getUserProfile] ERREUR:', err.message)
      return { data: null, error: err }
    }
  },

  // Mettre à jour le profil
  async updateProfile(userId, updates) {
    try {
      const { data, error } = await supabase
        .from('users')
        .update(updates)
        .eq('id', userId)
        .select()
        .maybeSingle()
      
      if (error) throw error
      return { data, error: null }
    } catch (err) {
      console.error('❌ [updateProfile] ERREUR:', err.message)
      return { data: null, error: err }
    }
  },

  // Vérifier si un profil existe
  async checkProfileExists(userId) {
    try {
      const { count, error } = await supabase
        .from('users')
        .select('*', { count: 'exact', head: true })
        .eq('id', userId)
      return { exists: !error && count > 0, error }
    } catch (err) {
      return { exists: false, error: err }
    }
  }
}