const { createClient } = require('@supabase/supabase-js')
const fs = require('fs')
const path = require('path')

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
)

const BOT_AGENTS = /facebookexternalhit|Twitterbot|LinkedInBot|TelegramBot|WhatsApp/i
const esc = (str) => (str || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

module.exports = async function handler(req, res) {
  const ua = req.headers['user-agent'] || ''
  const { videoId } = req.query

  // Utilisateur humain → sert le SPA directement, pas de redirect
  if (!BOT_AGENTS.test(ua)) {
    const indexPath = path.join(process.cwd(), 'dist', 'index.html')
    const html = fs.readFileSync(indexPath, 'utf-8')
    res.setHeader('Content-Type', 'text/html; charset=utf-8')
    return res.send(html)
  }

  // Bot sans videoId → page d'accueil générique
  if (!videoId) {
    const indexPath = path.join(process.cwd(), 'dist', 'index.html')
    const html = fs.readFileSync(indexPath, 'utf-8')
    res.setHeader('Content-Type', 'text/html; charset=utf-8')
    return res.send(html)
  }

  const { data: video, error } = await supabase
    .from('videos')
    .select('titre, description, thumbnail_url')
    .eq('id', videoId)
    .single()

  if (error || !video) {
    const indexPath = path.join(process.cwd(), 'dist', 'index.html')
    const html = fs.readFileSync(indexPath, 'utf-8')
    res.setHeader('Content-Type', 'text/html; charset=utf-8')
    return res.send(html)
  }

  const pageUrl = `${process.env.APP_URL}/video-rewards/play/${videoId}`

  res.setHeader('Content-Type', 'text/html; charset=utf-8')
  return res.send(`<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta property="og:title" content="${esc(video.titre)}" />
  <meta property="og:description" content="${esc(video.description) || 'Regardez et gagnez des points !'}" />
  <meta property="og:image" content="${esc(video.thumbnail_url)}" />
  <meta property="og:url" content="${pageUrl}" />
  <meta property="og:type" content="video.other" />
  <meta http-equiv="refresh" content="0;url=${pageUrl}" />
</head>
<body></body>
</html>`)
}