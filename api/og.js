// api/og.js — Vercel Serverless Function
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.VITE_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY  // clé service (pas anon)
)

const BOT_AGENTS = /facebookexternalhit|Twitterbot|LinkedInBot|TelegramBot|WhatsApp/i

export default async function handler(req, res) {
  const ua = req.headers['user-agent'] || ''
  const { videoId } = req.query

  if (!BOT_AGENTS.test(ua) || !videoId) {
    return res.redirect(302, `/videos/${videoId}`)
  }

  const { data: video } = await supabase
    .from('videos')
    .select('titre, description, thumbnail_url')
    .eq('id', videoId)
    .single()

  if (!video) return res.redirect(302, '/')

  const pageUrl = `${process.env.VITE_APP_URL}/videos/${videoId}`

  res.setHeader('Content-Type', 'text/html')
  return res.send(`<!DOCTYPE html>
<html>
<head>
  <meta property="og:title" content="${video.titre}" />
  <meta property="og:description" content="${video.description || 'Regardez et gagnez des points !'}" />
  <meta property="og:image" content="${video.thumbnail_url || ''}" />
  <meta property="og:url" content="${pageUrl}" />
  <meta property="og:type" content="video.other" />
  <meta http-equiv="refresh" content="0;url=${pageUrl}" />
</head>
<body></body>
</html>`)
}