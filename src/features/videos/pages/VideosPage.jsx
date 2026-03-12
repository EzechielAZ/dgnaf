// ========== VIDEOS PAGE — Design system Dashboard ==========
// Header géré par le fichier principal (Layout)

import { useVideos } from '../hooks/useVideos'
import VideoList from '../components/VideoList'

export default function VideosPage() {
  const { videos, loading, error, loadVideos } = useVideos()

  return (
    <>
      <style>{PAGE_CSS}</style>
      <div className="vp-root">
        <main className="vp-main">

          {/* Page top */}
          <div className="vp-top">
            <div>
              <p className="vp-eyebrow">
                <span className="vp-live" />
                Bibliothèque
              </p>
              <h1 className="vp-title">Vidéos</h1>
            </div>
            <div className="vp-actions">
              <span className="vp-count">
                {!loading && !error && videos?.length > 0 && (
                  <>{videos.length} vidéo{videos.length > 1 ? 's' : ''}</>
                )}
              </span>
              <button className="vp-refresh" onClick={loadVideos} title="Rafraîchir">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                  <path d="M23 4v6h-6M1 20v-6h6"/>
                  <path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15"/>
                </svg>
              </button>
            </div>
          </div>

          <VideoList videos={videos} loading={loading} error={error} />

        </main>
      </div>
    </>
  )
}

const PAGE_CSS = `
  @keyframes vp-pulse { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:.3;transform:scale(.55)} }

  .vp-root {
    font-family: 'Bricolage Grotesque', sans-serif;
    min-height: 100vh;
    background: #080610;
    color: #fff;
    background-image:
      linear-gradient(rgba(108,63,200,0.022) 1px, transparent 1px),
      linear-gradient(90deg, rgba(108,63,200,0.022) 1px, transparent 1px);
    background-size: 40px 40px;
  }

  .vp-main {
    max-width: 1600px;
    margin: 0 auto;
    padding: 34px 28px;
  }

  /* Page top */
  .vp-top {
    display: flex; align-items: flex-start; justify-content: space-between;
    margin-bottom: 32px;
  }

  .vp-eyebrow {
    font-size: 11.5px; font-weight: 400;
    color: rgba(255,255,255,0.26);
    margin-bottom: 5px;
    display: flex; align-items: center; gap: 7px;
    letter-spacing: 0.02em;
    font-family: 'Space Mono', monospace;
  }

  .vp-live {
    display: inline-block;
    width: 6px; height: 6px;
    background: #6C3FC8;
    border-radius: 50%;
    box-shadow: 0 0 6px rgba(108,63,200,0.8);
    animation: vp-pulse 2.5s ease infinite;
  }

  .vp-title {
    font-size: 25px; font-weight: 800;
    color: #fff; letter-spacing: -0.035em; line-height: 1;
  }

  .vp-actions {
    display: flex; align-items: center; gap: 10px;
    padding-top: 18px;
  }

  .vp-count {
    font-size: 10px; font-weight: 600;
    font-family: 'Space Mono', monospace;
    color: rgba(255,255,255,0.18);
    letter-spacing: 0.05em;
    min-width: 60px; text-align: right;
  }

  .vp-refresh {
    width: 30px; height: 30px;
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 7px;
    display: flex; align-items: center; justify-content: center;
    cursor: pointer;
    color: rgba(255,255,255,0.28);
    transition: all 0.15s;
  }
  .vp-refresh:hover {
    background: rgba(255,255,255,0.07);
    color: #fff;
    border-color: rgba(255,255,255,0.12);
  }

  @media (max-width: 640px) {
  .vp-main  { padding: 16px 12px; }
  .vp-title { font-size: 20px; }
  .vp-top   { margin-bottom: 20px; }
}
`