/**
 * Client Cloudflare R2 — upload via presigned URLs
 */

import { supabase } from './supabase'

const R2_PUBLIC_URL = (import.meta.env.VITE_R2_PUBLIC_URL || '').replace(/\/+$/, '')

export const UPLOAD_PRESETS = {
  image: {
    maxSizeMB: 10,
    accepted: ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif'],
  },
  video: {
    maxSizeMB: 500,
    accepted: ['video/mp4', 'video/webm', 'video/quicktime'],
  },
  document: {
    maxSizeMB: 50,
    accepted: ['application/pdf'],
  },
}

function assertValidFile(file, preset) {
  if (!file) throw new Error('Fichier manquant')
  const config = UPLOAD_PRESETS[preset]
  if (!config) throw new Error(`Preset inconnu : ${preset}`)

  if (!config.accepted.includes(file.type)) {
    throw new Error(`Type non autorisé (${file.type}). Acceptés : ${config.accepted.join(', ')}`)
  }
  const sizeMB = file.size / 1024 / 1024
  if (sizeMB > config.maxSizeMB) {
    throw new Error(`Fichier trop volumineux (${sizeMB.toFixed(2)} Mo). Max : ${config.maxSizeMB} Mo`)
  }
}

function sanitizeFilename(name) {
  const dotIndex = name.lastIndexOf('.')
  const base = dotIndex > 0 ? name.slice(0, dotIndex) : name
  const ext = dotIndex > 0 ? name.slice(dotIndex) : ''

  const cleanBase = base
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 80) || 'fichier'

  return cleanBase + ext.toLowerCase().replace(/[^a-z0-9.]/g, '')
}

function buildKey(folder, filename) {
  const cleanFolder = (folder || 'uploads').replace(/^\/+|\/+$/g, '')
  const timestamp = Date.now()
  const random = Math.random().toString(36).slice(2, 8)
  return `${cleanFolder}/${timestamp}-${random}-${filename}`
}

/**
 * Récupère le token JWT de la session active de manière sécurisée.
 * Lève une erreur si l'utilisateur n'est pas connecté.
 */
async function getAuthHeaders() {
  const { data: { session }, error } = await supabase.auth.getSession()
  if (error || !session) {
    throw new Error("Session expirée ou introuvable. Veuillez vous reconnecter.")
  }
  return {
    Authorization: `Bearer ${session.access_token}`
  }
}

async function getPresignedUrl(key, contentType, preset) {
  // 1. On récupère le token de l'utilisateur connecté
  const headers = await getAuthHeaders()

  // 2. On appelle l'Edge Function en passant explicitement l'Authorization
  const { data, error } = await supabase.functions.invoke('upload-presign', {
    body: { key, contentType, preset },
    headers
  })

  if (error) {
    throw new Error(`Presign échoué : ${error.message}`)
  }
  if (!data?.uploadUrl) {
    throw new Error('Réponse presign invalide')
  }

  return {
    uploadUrl: data.uploadUrl,
    publicUrl: data.publicUrl || `${R2_PUBLIC_URL}/${key}`,
    key: data.key || key,
  }
}

function uploadToR2(uploadUrl, file, onProgress) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open('PUT', uploadUrl, true)
    xhr.setRequestHeader('Content-Type', file.type)

    if (onProgress) {
      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable) onProgress(Math.round((e.loaded / e.total) * 100))
      }
    }

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) resolve()
      else reject(new Error(`Upload R2 échoué (HTTP ${xhr.status})`))
    }
    xhr.onerror = () => reject(new Error('Erreur réseau pendant l\'upload'))
    xhr.timeout = 5 * 60 * 1000 // 5 minutes max
    xhr.ontimeout = () => reject(new Error('Upload expiré'))

    xhr.send(file)
  })
}

export async function uploadFile(file, preset, folder, onProgress) {
  assertValidFile(file, preset)
  const filename = sanitizeFilename(file.name)
  const key = buildKey(folder, filename)
  
  // Récupération de l'URL présignée
  const { uploadUrl, publicUrl } = await getPresignedUrl(key, file.type, preset)
  
  // Envoi direct du fichier vers Cloudflare R2
  await uploadToR2(uploadUrl, file, onProgress)
  
  return { url: publicUrl, key }
}

export function uploadImage(file, folder = 'products/images', onProgress) {
  return uploadFile(file, 'image', folder, onProgress)
}

export function uploadVideo(file, folder = 'products/videos', onProgress) {
  return uploadFile(file, 'video', folder, onProgress)
}

export function uploadDocument(file, folder = 'products/docs', onProgress) {
  return uploadFile(file, 'document', folder, onProgress)
}

export async function uploadMultiple(files, preset, folder, onItemProgress) {
  const CONCURRENCY = 4
  const results = new Array(files.length)
  const queue = files.map((file, index) => ({ file, index }))

  async function worker() {
    while (queue.length) {
      const { file, index } = queue.shift()
      results[index] = await uploadFile(
        file, preset, folder,
        onItemProgress ? (pct) => onItemProgress(index, pct) : undefined
      )
    }
  }

  await Promise.all(Array.from({ length: Math.min(CONCURRENCY, files.length) }, worker))
  return results
}

export async function deleteFile(key) {
  // On sécurise aussi la suppression avec le token
  const headers = await getAuthHeaders()

  const { error } = await supabase.functions.invoke('upload-delete', { 
    body: { key },
    headers
  })
  
  if (error) throw new Error(`Suppression échouée : ${error.message}`)
  return true
}

export function keyFromUrl(url) {
  if (!url || !R2_PUBLIC_URL) return null
  if (!url.startsWith(R2_PUBLIC_URL)) return null
  return url.slice(R2_PUBLIC_URL.length).replace(/^\/+/, '')
}

export { R2_PUBLIC_URL }