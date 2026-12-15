import { Trophy } from 'lucide-react'

export default function PointsBadge({ points = 0, videosWatched = 0 }) {
  const pts = Number(points) || 0
  const vids = Number(videosWatched) || 0

  return (
    <div className="pb-root">
      <div className="pb-icon">
        <Trophy size={18} strokeWidth={2} />
      </div>
      <div className="pb-info">
        <div className="pb-value">
          {pts.toLocaleString('fr-FR')}
          <span className="pb-unit">pts</span>
        </div>
        <div className="pb-label">
          {vids} vidéo{vids !== 1 ? 's' : ''} regardée{vids !== 1 ? 's' : ''}
        </div>
      </div>
      <style>{CSS}</style>
    </div>
  )
}

const CSS = `
  .pb-root {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px 18px 12px 14px;
    background: var(--surface-0, #FFFFFF);
    border: 1px solid var(--border-subtle, #F1F5F9);
    border-radius: var(--radius-xl, 14px);
    box-shadow: var(--shadow-xs, 0 1px 2px rgba(15,23,42,0.04));
    flex-shrink: 0;
  }

  .pb-icon {
    width: 40px; height: 40px;
    display: flex; align-items: center; justify-content: center;
    background: var(--brand-orange-soft, #FFF4EC);
    border: 1px solid rgba(234, 88, 12, 0.14);
    border-radius: var(--radius-lg, 10px);
    color: var(--brand-orange, #EA580C);
    flex-shrink: 0;
  }

  .pb-info {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
  }

  .pb-value {
    font-family: var(--font-sans, 'Bricolage Grotesque'), sans-serif;
    font-size: 17px;
    font-weight: 800;
    color: var(--text-strong, #0F172A);
    line-height: 1.1;
    letter-spacing: -0.02em;
    display: flex;
    align-items: baseline;
    gap: 4px;
  }

  .pb-unit {
    font-family: var(--font-mono, 'Space Mono'), monospace;
    font-size: 10px;
    font-weight: 500;
    color: var(--text-tertiary, #94A3B8);
    letter-spacing: 0.04em;
    text-transform: lowercase;
  }

  .pb-label {
    font-size: 11px;
    font-weight: 500;
    color: var(--text-tertiary, #94A3B8);
    letter-spacing: 0.005em;
    white-space: nowrap;
  }

  @media (max-width: 480px) {
    .pb-root { padding: 10px 14px 10px 12px; gap: 10px; }
    .pb-icon { width: 36px; height: 36px; }
    .pb-value { font-size: 15px; }
    .pb-label { font-size: 10.5px; }
  }
`