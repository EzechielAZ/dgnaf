const { createClient } = require('@supabase/supabase-js')

const supabase = createClient(
  process.env.VITE_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
)

const BOT_AGENTS = /facebookexternalhit|Twitterbot|LinkedInBot|TelegramBot|WhatsApp/i

module.exports = async function handler(req, res) {
  const ua = req.headers['user-agent'] || ''
  const { videoId } = req.query

  if (!BOT_AGENTS.test(ua) || !videoId) {
    return res.redirect(302, `/video-rewards/play/${videoId || ''}`)
  }

  const { data: video, error } = await supabase
    .from('videos')
    .select('titre, description, thumbnail_url')
    .eq('id', videoId)
    .single()

  if (error || !video) return res.redirect(302, '/')

  const pageUrl = `${process.env.VITE_APP_URL}/video-rewards/play/${videoId}`

  res.setHeader('Content-Type', 'text/html; charset=utf-8')
  return res.send(`<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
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