export function getVideoUrl(video) {
  if (!video) return ''

  return (
    video.url ||
    video.video_url ||
    video.lien_video ||
    video.video_link ||
    video.fichier_url ||
    video.media_url ||
    ''
  )
}
