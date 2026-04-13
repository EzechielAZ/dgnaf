// features/ecommerce/components/ProductDetail/ProductDetail.css.js
export const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=Bricolage+Grotesque:opsz,wght@12..96,300;400;500;600;700;800&display=swap');

  @keyframes pd-fade-up {
    from { opacity: 0; transform: translateY(10px); }
    to { opacity: 1; transform: translateY(0); }
  }

  @keyframes pd-fade-in {
    from { opacity: 0; }
    to { opacity: 1; }
  }

  @keyframes pd-spin {
    to { transform: rotate(360deg); }
  }

  .pd-root {
    font-family: 'Bricolage Grotesque', sans-serif;
    background: #080610;
  }

  /* ====================== HERO ====================== */

  .pd-hero-video {
    position: relative;
    width: 100%;
    height: 45vh;
    min-height: 320px;
    max-height: 50vh;
    background: #000;
    overflow: hidden;
    margin-bottom: 8px !important;
  }

  /* Vidéo */
  .pd-hero-video-player {
    position: absolute;
    top: 0; left: 0;
    width: 100%; height: 100%;
  }

  .pd-hero-video-element {
    width: 100%; height: 100%;
    object-fit: cover;
    outline: none;
    border: none;
    display: block;
  }

  /* FALLBACK VIDÉO (quand la vidéo ne charge pas) */
  .pd-video-fallback {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #05050a;
    color: rgba(255,255,255,0.75);
    font-size: 14px;
    font-weight: 600;
    text-align: center;
    padding: 20px;
  }

  /* Image de remplacement (même comportement que la vidéo) */
  .pd-hero-image-element {
    position: absolute;
    top: 0; left: 0;
    width: 100%; height: 100%;
    object-fit: cover;
    display: block;
    animation: pd-fade-in 0.4s ease both;
  }

  /* Overlay commun vidéo + image */
  .pd-hero-video-overlay {
    position: absolute;
    top: 0; left: 0;
    width: 100%; height: 100%;
    background: linear-gradient(
      to bottom,
      rgba(0,0,0,0.15) 0%,
      rgba(0,0,0,0.65) 100%
    );
    display: flex;
    align-items: flex-end;
    justify-content: flex-start;
    z-index: 1;
    pointer-events: none;
  }

  .pd-hero-video-content {
    padding: 24px 32px;
    max-width: 600px;
    animation: pd-hero-text-enter 0.55s cubic-bezier(0.23, 1, 0.32, 1) both;
  }

  .pd-hero-badge {
    display: inline-block;
    font-size: 9px;
    font-weight: 700;
    font-family: 'Space Mono', monospace;
    letter-spacing: 0.1em;
    color: #A78BFA;
    background: rgba(108,63,200,0.2);
    backdrop-filter: blur(8px);
    padding: 3px 10px;
    border-radius: 20px;
    text-transform: uppercase;
    margin-bottom: 12px;
  }

  .pd-hero-title {
    font-size: 28px;
    font-weight: 800;
    color: #fff;
    letter-spacing: -0.02em;
    line-height: 1.2;
    margin-bottom: 8px;
    text-shadow: 0 2px 10px rgba(0,0,0,0.3);
  }

  .pd-hero-desc {
    font-size: 13px;
    color: rgba(255,255,255,0.8);
    line-height: 1.4;
    text-shadow: 0 1px 4px rgba(0,0,0,0.2);
  }

  /* ====================== LAYOUT ====================== */

  .pd-container {
    max-width: 1280px;
    margin: 0 auto;
    padding: 0 28px 80px;
  }

  .pd-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 48px;
    align-items: start;
  }

  /* CRITIQUE : min-width: 0 empêche la colonne gauche
     de déborder hors du grid et de casser le scroll du strip */
  .pd-left {
    min-width: 0;
  }

  /* ====================== IMAGES / STRIP ====================== */

  .pd-images-container {
    margin-bottom: 32px;
  }

  /* Wrapper qui confine le scroll à la colonne */
  .pd-strip-outer {
    width: 100%;
    overflow: hidden; /* contient le débordement côté droit */
  }

  /* Le track est scrollable à l'intérieur du outer */
  .pd-strip-track {
    display: flex;
    flex-direction: row;
    gap: 4px;
    overflow-x: auto;
    overflow-y: hidden;
    scroll-snap-type: x mandatory;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: none;
    -ms-overflow-style: none;
  }

  .pd-strip-track::-webkit-scrollbar {
    display: none;
  }

  .pd-strip-thumb {
    flex: 0 0 auto;
    width: 88px;
    height: 66px;
    background: #100D1E;
    border: 1.5px solid rgba(255,255,255,0.08);
    border-radius: 0;
    overflow: hidden;
    cursor: pointer;
    scroll-snap-align: start;
    padding: 0;
    transition: border-color 0.2s ease, opacity 0.2s ease;
    opacity: 0.55;
  }

  .pd-strip-thumb:first-child { border-radius: 4px 0 0 4px; }
  .pd-strip-thumb:last-child  { border-radius: 0 4px 4px 0; }

  .pd-strip-thumb.active {
    border-color: #6C3FC8;
    opacity: 1;
    box-shadow: 0 0 0 1px #6C3FC8;
  }

  .pd-strip-thumb:hover:not(.active) {
    opacity: 0.8;
    border-color: rgba(255,255,255,0.2);
  }

  .pd-strip-thumb img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
    pointer-events: none;
  }

  /* Fallback vide */
  .pd-image-empty {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #100D1E;
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 10px;
  }

  .pd-image-empty-icon {
    width: 64px;
    height: 64px;
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(255,255,255,0.06);
    border-radius: 14px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: rgba(255,255,255,0.1);
  }

  /* Ancien système — masqué */
  .pd-image-wrap,
  .pd-thumbnails,
  .pd-thumbnail,
  .pd-selected-image-wrap {
    display: none;
  }

  /* ====================== BADGES ====================== */

  .pd-stock-badge,
  .pd-stock-inline {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    font-size: 9px;
    font-weight: 700;
    font-family: 'Space Mono', monospace;
    letter-spacing: 0.05em;
    padding: 3px 9px;
    border-radius: 4px;
    line-height: 1;
  }

  .pd-stock-badge.ok, .pd-stock-inline.ok {
    color: #4ADE80;
    background: rgba(74,222,128,0.08);
    border: 1px solid rgba(74,222,128,0.14);
  }

  .pd-stock-badge.low, .pd-stock-inline.low {
    color: #F97316;
    background: rgba(249,115,22,0.08);
    border: 1px solid rgba(249,115,22,0.14);
  }

  .pd-stock-badge.out, .pd-stock-inline.out {
    color: rgba(239,68,68,0.65);
    background: rgba(239,68,68,0.06);
    border: 1px solid rgba(239,68,68,0.1);
  }

  .pd-marge-badge {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-size: 9px;
    font-weight: 700;
    font-family: 'Space Mono', monospace;
    color: #F97316;
    background: rgba(249,115,22,0.08);
    border: 1px solid rgba(249,115,22,0.14);
    border-radius: 4px;
    padding: 3px 9px;
    line-height: 1;
  }

  /* ====================== VIDEOS ====================== */

  .pd-videos {
    background: #0C0918;
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 14px;
    padding: 16px;
    margin-top: 24px;
    animation: pd-fade-up 0.4s ease both;
    animation-delay: 80ms;
  }

  .pd-section-head {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 10px;
  }

  .pd-section-icon { display: flex; color: rgba(255,255,255,0.22); }

  .pd-section-label {
    font-size: 10.5px;
    font-weight: 700;
    font-family: 'Space Mono', monospace;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: rgba(255,255,255,0.28);
    flex: 1;
  }

  .pd-section-count {
    font-size: 9px;
    font-weight: 700;
    font-family: 'Space Mono', monospace;
    color: #A78BFA;
    background: rgba(108,63,200,0.08);
    border: 1px solid rgba(108,63,200,0.16);
    border-radius: 4px;
    padding: 2px 7px;
    letter-spacing: 0.04em;
  }

  .pd-section-sep {
    height: 1px;
    background: rgba(255,255,255,0.04);
    margin-bottom: 10px;
  }

  .pd-video-list { display: flex; flex-direction: column; gap: 4px; }

  .pd-video-item {
    position: relative;
    display: flex;
    align-items: center;
    gap: 11px;
    padding: 10px;
    border-radius: 9px;
    background: transparent;
    border: none;
    cursor: pointer;
    text-align: left;
    transition: background 0.15s;
    width: 100%;
  }

  .pd-video-item:hover { background: rgba(255,255,255,0.04); }
  .pd-video-active    { background: rgba(108,63,200,0.08) !important; }

  .pd-video-thumb {
    width: 36px; height: 36px;
    flex-shrink: 0;
    background: rgba(255,255,255,0.04);
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: rgba(255,255,255,0.2);
    transition: background 0.15s, border-color 0.15s, color 0.15s;
  }

  .pd-video-thumb-active {
    background: rgba(108,63,200,0.15);
    border-color: rgba(108,63,200,0.3);
    color: #A78BFA;
  }

  .pd-video-info { flex: 1; min-width: 0; }

  .pd-video-title {
    display: block;
    font-size: 12px;
    font-weight: 600;
    color: rgba(255,255,255,0.6);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    line-height: 1.3;
    margin-bottom: 2px;
    transition: color 0.15s;
  }

  .pd-video-active .pd-video-title { color: #fff; }

  .pd-video-sub {
    font-size: 10px;
    color: rgba(255,255,255,0.18);
    font-family: 'Space Mono', monospace;
    letter-spacing: 0.02em;
  }

  .pd-video-pip {
    position: absolute;
    left: 0; top: 50%;
    transform: translateY(-50%);
    width: 2px; height: 18px;
    background: linear-gradient(180deg, #6C3FC8, #2B6FE8);
    border-radius: 0 2px 2px 0;
  }

  .pd-player {
    margin-top: 10px;
    background: #080610;
    border: 1px solid rgba(255,255,255,0.06);
    border-radius: 10px;
    overflow: hidden;
    animation: pd-fade-in 0.25s ease both;
  }

  .pd-player-iframe {
    position: relative;
    padding-bottom: 56.25%;
    height: 0;
    overflow: hidden;
    border-radius: 8px;
    background: #000;
  }

  .pd-player-iframe iframe {
    position: absolute;
    top: 0; left: 0;
    width: 100%; height: 100%;
    border: none;
  }

  .pd-player-video { width: 100%; border-radius: 8px; outline: none; }

  /* ====================== COLONNE DROITE ====================== */

  .pd-right {
    display: flex;
    flex-direction: column;
    gap: 0;
    animation: pd-fade-up 0.4s ease both;
    animation-delay: 40ms;
    padding-top: 4px;
    min-width: 0;
  }

  .pd-category {
    font-size: 9.5px;
    font-weight: 700;
    font-family: 'Space Mono', monospace;
    letter-spacing: 0.09em;
    text-transform: uppercase;
    color: rgba(108,63,200,0.9);
    margin-bottom: 10px;
    display: block;
  }

  .pd-title {
    font-size: 28px;
    font-weight: 800;
    color: #fff;
    letter-spacing: -0.03em;
    line-height: 1.1;
    margin-bottom: 18px;
  }

  .pd-price-row {
    display: flex;
    align-items: center;
    gap: 14px;
    margin-bottom: 10px;
    flex-wrap: wrap;
  }

  .pd-price {
    font-family: 'Space Mono', monospace;
    font-size: 28px;
    font-weight: 700;
    color: #fff;
    letter-spacing: -0.02em;
    line-height: 1;
  }

  .pd-currency {
    font-size: 12px;
    font-weight: 400;
    color: rgba(255,255,255,0.3);
    margin-left: 5px;
    letter-spacing: 0.04em;
    font-family: 'Bricolage Grotesque', sans-serif;
  }

  .pd-marge-row {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 11px;
    font-weight: 600;
    color: #F97316;
    background: rgba(249,115,22,0.07);
    border: 1px solid rgba(249,115,22,0.14);
    border-radius: 6px;
    padding: 6px 12px;
    margin-bottom: 18px;
    font-family: 'Space Mono', monospace;
    letter-spacing: 0.02em;
  }

  .pd-marge-row strong { font-weight: 800; }

  .pd-divider {
    height: 1px;
    background: rgba(255,255,255,0.05);
    margin: 18px 0;
  }

  .pd-desc {
    font-size: 13px;
    color: rgba(255,255,255,0.38);
    line-height: 1.75;
    white-space: pre-line;
    font-weight: 400;
  }

  .pd-points-banner {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    background: rgba(251,191,36,0.04);
    border: 1px solid rgba(251,191,36,0.1);
    border-radius: 10px;
    padding: 13px 14px;
  }

  .pd-points-icon {
    width: 28px; height: 28px;
    flex-shrink: 0;
    background: rgba(251,191,36,0.08);
    border: 1px solid rgba(251,191,36,0.14);
    border-radius: 7px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #FBBF24;
  }

  .pd-points-title {
    font-size: 12px;
    font-weight: 700;
    color: rgba(251,191,36,0.8);
    margin-bottom: 3px;
    letter-spacing: 0.01em;
  }

  .pd-points-sub {
    font-size: 11px;
    color: rgba(251,191,36,0.38);
    line-height: 1.5;
  }

  /* ====================== RESPONSIVE ====================== */

  @media (max-width: 900px) {
    .pd-hero-video {
      height: 40vh;
      min-height: 280px;
      margin-bottom: 24px;
    }
    .pd-hero-video-content { padding: 20px; }
    .pd-hero-title { font-size: 22px; }
    .pd-hero-desc  { font-size: 11px; }
    .pd-container  { padding: 0 20px 70px; }
    .pd-grid {
      grid-template-columns: 1fr;
      gap: 32px;
    }
    .pd-title { font-size: 22px; }
    .pd-price { font-size: 22px; }
    .pd-strip-thumb { width: 100px; height: 76px; }
  }

  @media (max-width: 640px) {
    .pd-hero-video {
      height: 35vh;
      min-height: 240px;
    }
    .pd-hero-badge { font-size: 7px; margin-bottom: 8px; }
    .pd-hero-title { font-size: 18px; }
    .pd-hero-desc {
      font-size: 10px;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
    .pd-hero-video-content { padding: 16px; }
    .pd-container { padding: 0 16px 60px; }
    .pd-title { font-size: 20px; }
    .pd-price { font-size: 20px; }
    .pd-strip-thumb { width: 80px; height: 64px; }
    .pd-strip-track { gap: 3px; }
  }

  /* ====================== HERO CAROUSEL ====================== */

  .pd-hero-track-container {
    position: relative;
    width: 100%;
    height: 100%;
    overflow: hidden;
  }

  .pd-hero-track {
    display: flex;
    width: 100%;
    height: 100%;
    transition: transform 0.45s cubic-bezier(0.32, 0.72, 0, 1);
  }

  .pd-hero-slide {
    flex: 0 0 100%;
    position: relative;
  }

  /* Boutons overlay "Voir X images" / "Voir la vidéo" */
  .pd-hero-action-btn {
    position: absolute;
    top: 24px;
    padding: 10px 20px;
    background: rgba(0,0,0,0.65);
    color: #fff;
    border: none;
    border-radius: 9999px;
    font-size: 13px;
    font-weight: 600;
    display: flex;
    align-items: center;
    gap: 8px;
    z-index: 10;
    cursor: pointer;
    backdrop-filter: blur(12px);
    transition: all 0.2s ease;
    pointer-events: all;
  }

  .pd-hero-action-btn:hover {
    background: rgba(108,63,200,0.95);
  }

  .pd-hero-btn-images { right: 24px; }
  .pd-hero-btn-video  { left: 24px; }

  .pd-chevron {
    font-size: 18px;
    line-height: 1;
  }

  /* Icône play sur la miniature vidéo */
  .pd-video-play-overlay {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    background: rgba(108,63,200,0.9);
    color: #fff;
    width: 42px;
    height: 42px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 20px;
    box-shadow: 0 4px 15px rgba(0,0,0,0.4);
    pointer-events: none;
  }

  /* ====================== ANIMATION PRO DES TEXTES ====================== */
  @keyframes pd-hero-text-enter {
    from {
      opacity: 0;
      transform: translateY(35px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  @media (max-width: 640px) {
    .pd-hero-action-btn {
      padding: 8px 16px;
      font-size: 12px;
    }
  }


`