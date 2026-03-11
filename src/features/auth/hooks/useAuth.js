// E:\fondation-ecommerce\src\features\auth\hooks\useAuth.js
import { useState, useEffect, useCallback, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { authService } from '../services/authService'
import { supabase } from '../../../shared/lib/supabase'

export const useAuth = () => {
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const navigate = useNavigate()
  
  const profileLoadingRef = useRef(false)
  const isMountedRef = useRef(true)

  // Fonction pour charger le profil utilisateur (version robuste)
  const loadUserProfile = useCallback(async (userId) => {
    if (!userId || profileLoadingRef.current) return
    profileLoadingRef.current = true
    
    console.log('🔄 [useAuth] Chargement du profil béton pour:', userId)
    
    try {
      const { data, error: profileError } = await authService.getUserProfile(userId)
      
      if (isMountedRef.current) {
        if (!profileError && data) {
          setProfile(data)
          console.log('✅ [useAuth] Profil synchronisé')
        }
      }
    } catch (err) {
      if (err.name !== 'AbortError') {
        console.error('[useAuth] Erreur profil:', err)
      }
    } finally {
      if (isMountedRef.current) {
        profileLoadingRef.current = false
        setLoading(false) // LIBÉRATION CRITIQUE DE L'INTERFACE
      }
    }
  }, [])

  useEffect(() => {
    isMountedRef.current = true

    /**
     * SOLUTION BÉTON : onAuthStateChange gère tout.
     * Supabase émet 'INITIAL_SESSION' dès qu'il a vérifié le stockage local.
     * Cela évite le conflit de verrous avec getSession().
     */
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (!isMountedRef.current) return
        
        console.log(`🛡️ [Auth Guard] Event: ${event}`)

        if (session?.user) {
          setUser(session.user)
          await loadUserProfile(session.user.id)
        } else {
          setUser(null)
          setProfile(null)
          
          // Si on n'a pas de session au démarrage ou après déconnexion
          if (event === 'INITIAL_SESSION' || event === 'SIGNED_OUT') {
            setLoading(false)
          }
        }
      }
    )

    return () => {
      isMountedRef.current = false
      subscription.unsubscribe()
    }
  }, [loadUserProfile])

  const login = async (credentials) => {
    setLoading(true)
    setError(null)
    try {
      const { data, error: signInError } = await authService.signIn(credentials)
      if (signInError) throw signInError
      return { success: true, data }
    } catch (err) {
      setError(err.message)
      setLoading(false)
      return { success: false, error: err }
    }
  }

  const register = async (userData) => {
    setLoading(true)
    setError(null)
    try {
      const { data, error: signUpError } = await authService.signUp(userData)
      if (signUpError) throw signUpError
      return { success: true, data }
    } catch (err) {
      setError(err.message)
      setLoading(false)
      return { success: false, error: err }
    }
  }

  const logout = async () => {
    setLoading(true)
    try {
      await authService.signOut()
      setUser(null)
      setProfile(null)
      navigate('/login')
    } catch (err) {
      console.error('Erreur logout:', err)
    } finally {
      setLoading(false)
    }
  }

  const updateProfile = async (updates) => {
    if (!user) return { success: false, error: 'Non authentifié' }
    setLoading(true)
    try {
      const { data, error: upError } = await authService.updateProfile(user.id, updates)
      if (upError) throw upError
      setProfile(data)
      return { success: true, data }
    } catch (err) {
      setError(err.message)
      return { success: false, error: err }
    } finally {
      setLoading(false)
    }
  }

  return {
    user, 
    profile, 
    loading, 
    error,
    login, 
    register, 
    logout, 
    updateProfile,
    isAuthenticated: !!user,
    isAdmin: profile?.role === 'admin'
  }
}