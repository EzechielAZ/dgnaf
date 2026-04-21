/**
 * useAuth — proxy de compatibilité.
 *
 * Ce hook existait avant AuthContext et possédait son propre listener
 * onAuthStateChange, ce qui créait deux listeners Supabase en parallèle
 * (double appel getUserProfile, course sur profileLoading → loader bloqué).
 *
 * Il ne fait plus rien de son côté : il délègue tout à useAuthContext
 * qui est l'unique source de vérité.
 * Les composants qui importent useAuth n'ont pas besoin d'être modifiés.
 */
export { useAuthContext as useAuth } from '../../../shared/contexts/AuthContext'