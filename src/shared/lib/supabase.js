// src/shared/lib/supabase.js
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables')
}

// Extraction du projectRef pour une clé de stockage unique
const projectRef = new URL(supabaseUrl).hostname.split('.')[0]

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
    // Temps d'attente pour acquérir le verrou de session (évite les blocages au démarrage)
    lockAcquireTimeout: 2000, 
    // Utilisation d'une clé stable basée sur le projet pour éviter les conflits
    storageKey: `sb-${projectRef}-auth-token`
  }
})