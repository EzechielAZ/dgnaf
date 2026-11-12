import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../../../shared/lib/supabase'

// Extrait le vrai message d'erreur d'une invocation Edge Function
async function extractEdgeError(error) {
  if (!error) return 'Erreur inconnue'
  try {
    if (error.context && typeof error.context.json === 'function') {
      const body = await error.context.json()
      if (body?.error) return body.error
    }
  } catch {}
  return error.message || 'Erreur réseau'
}

export function useAdminAmbassadors() {
  const [ambassadors, setAmbassadors] = useState([])
  const [invitations, setInvitations] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [ambRes, invRes] = await Promise.all([
        supabase
          .from('users')
          .select('id, nom_complet, email, date_inscription')
          .eq('role', 'ambassadeur')
          .order('date_inscription', { ascending: false }),
        supabase
          .from('ambassador_invitations')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(50),
      ])
      if (ambRes.error) throw ambRes.error
      if (invRes.error) throw invRes.error
      setAmbassadors(ambRes.data || [])
      setInvitations(invRes.data || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  // ── Inviter un email
  const invite = useCallback(async (email) => {
    const { data, error } = await supabase.functions.invoke('invite-ambassador', {
      body: { email },
    })
    if (error) {
      const msg = await extractEdgeError(error)
      return { success: false, error: msg }
    }
    if (data?.error) return { success: false, error: data.error }
    await load()
    return { success: true, invitation: data?.invitation }
  }, [load])

  // ── Révoquer (soft : status=cancelled)
  const revoke = useCallback(async (id) => {
    const { data, error } = await supabase.rpc('admin_revoke_invitation', {
      p_invitation_id: id,
    })
    if (error) return { success: false, error: error.message }
    if (data?.success) { await load(); return { success: true } }
    return { success: false, error: data?.errors?.[0] || 'Erreur' }
  }, [load])

  // ── Renvoyer : révoque l'ancienne puis appelle l'Edge Function
  const resend = useCallback(async (inv) => {
    // Révoque l'ancienne (silencieux, elle sera remplacée)
    if (inv.id) {
      await supabase.rpc('admin_revoke_invitation', { p_invitation_id: inv.id })
    }
    // Envoie une nouvelle invitation
    const result = await invite(inv.email)
    return result
  }, [invite])

  // ── Supprimer (hard delete, uniquement non-accepté)
  const remove = useCallback(async (id) => {
    const { data, error } = await supabase.rpc('admin_delete_invitation', {
      p_invitation_id: id,
    })
    if (error) return { success: false, error: error.message }
    if (data?.success) { await load(); return { success: true } }
    return { success: false, error: data?.errors?.[0] || 'Erreur' }
  }, [load])

  return { ambassadors, invitations, loading, error, reload: load, invite, revoke, resend, remove }
}