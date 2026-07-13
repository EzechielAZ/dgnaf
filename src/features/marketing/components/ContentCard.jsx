import React, { useState } from 'react'
import {
  FileText,
  Image as ImageIcon,
  FilmSlate,
  File,
  Copy,
  Check,
  DownloadSimple,
  Package,
} from 'phosphor-react'

const TYPE_CONFIG = {
  texte: { icon: FileText, label: 'Texte', color: '#8B5CF6', tint: 'rgba(139,92,246,0.10)' },
  image: { icon: ImageIcon, label: 'Image', color: '#3B82F6', tint: 'rgba(59,130,246,0.10)' },
  video: { icon: FilmSlate, label: 'Vidéo', color: '#F97316', tint: 'rgba(249,115,22,0.10)' },
}

export default function ContentCard({ content }) {
  const [copied, setCopied] = useState(false)
  const cfg = TYPE_CONFIG[content.type] || { icon: File, label: 'Document', color: '#8A8A99', tint: 'rgba(138,138,153,0.10)' }
  const TypeIcon = cfg.icon
  const hasLegende = !!content.legende

  const copy = (text) => {
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }

  const handleDownload = () => {
    const link = document.createElement('a')
    link.href = content.contenu
    link.download = content.contenu.split('/').pop() || 'fichier'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <div className="content-card" style={{ '--accent': cfg.color, '--accent-tint': cfg.tint }}>

      {/* Header */}
      <div className="content-header">
        <div className="content-type">
          <span className="type-badge">
            <TypeIcon size={14} weight="bold" />
          </span>
          <span className="type-label">{cfg.label}</span>
        </div>

        {content.produit && (
          <span className="content-product">
            <Package size={12} weight="bold" />
            <span>{content.produit.nom}</span>
          </span>
        )}
      </div>

      {/* Média / texte */}
      <div className="content-body">
        {content.type === 'texte' ? (
          <p className="content-text">{content.contenu}</p>
        ) : content.type === 'image' ? (
          <div className="content-media-wrap">
            <img src={content.contenu} alt="" className="content-media" />
            <div className="content-media-scrim" />
          </div>
        ) : content.type === 'video' ? (
          <div className="content-media-wrap">
            <video src={content.contenu} controls className="content-media" />
          </div>
        ) : (
          <p className="content-text">{content.contenu}</p>
        )}

        {hasLegende && content.type !== 'texte' && (
          <p className="content-legende">{content.legende}</p>
        )}
      </div>

      {/* Footer */}
      <div className="content-footer">
        <div className="content-actions">
          {content.type === 'texte' ? (
            <button className="action-btn action-btn--primary" onClick={() => copy(content.contenu)}>
              {copied ? <Check size={14} weight="bold" /> : <Copy size={14} weight="bold" />}
              <span>{copied ? 'Copié' : 'Copier le texte'}</span>
            </button>
          ) : (
            <>
              {hasLegende && (
                <button className="action-btn" onClick={() => copy(content.legende)}>
                  {copied ? <Check size={14} weight="bold" /> : <Copy size={14} weight="bold" />}
                  <span>{copied ? 'Copié' : 'Légende'}</span>
                </button>
              )}
              <button className="action-btn action-btn--primary" onClick={handleDownload}>
                <DownloadSimple size={14} weight="bold" />
                <span>Télécharger</span>
              </button>
            </>
          )}
        </div>
      </div>

      <style>{`
        .content-card {
          --card-bg: #0A0812;
          background: linear-gradient(180deg, #0D0A16 0%, #0A0812 100%);
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 16px;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          position: relative;
          transition: border-color 0.25s ease, box-shadow 0.25s ease, transform 0.25s ease;
        }
        .content-card::before {
          content: '';
          position: absolute;
          top: 0; left: 0; right: 0;
          height: 2px;
          background: linear-gradient(90deg, transparent, var(--accent), transparent);
          opacity: 0;
          transition: opacity 0.25s ease;
        }
        .content-card:hover {
          border-color: color-mix(in srgb, var(--accent) 38%, rgba(255,255,255,0.08));
          box-shadow: 0 20px 40px -12px rgba(0,0,0,0.55), 0 0 0 1px color-mix(in srgb, var(--accent) 12%, transparent);
          transform: translateY(-2px);
        }
        .content-card:hover::before {
          opacity: 1;
        }

        /* Header */
        .content-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding: 16px 18px;
          border-bottom: 1px solid rgba(255,255,255,0.06);
        }
        .content-type {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .type-badge {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 28px;
          height: 28px;
          border-radius: 8px;
          background: var(--accent-tint);
          border: 1px solid color-mix(in srgb, var(--accent) 28%, transparent);
          color: var(--accent);
          flex-shrink: 0;
        }
        .type-label {
          font-size: 12px;
          font-weight: 600;
          font-family: 'Space Mono', monospace;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: rgba(255,255,255,0.82);
        }
        .content-product {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-size: 11px;
          font-weight: 500;
          font-family: 'Space Mono', monospace;
          color: rgba(255,255,255,0.45);
          background: rgba(255,255,255,0.035);
          border: 1px solid rgba(255,255,255,0.08);
          padding: 5px 10px;
          border-radius: 20px;
          max-width: 45%;
        }
        .content-product span {
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        /* Media */
        .content-media-wrap {
          width: 100%;
          height: 280px;
          overflow: hidden;
          background: #050308;
          position: relative;
        }
        .content-media {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
          transition: transform 0.5s ease;
        }
        .content-card:hover .content-media {
          transform: scale(1.035);
        }
        .content-media-scrim {
          position: absolute;
          inset: 0;
          background: linear-gradient(180deg, rgba(0,0,0,0) 60%, rgba(0,0,0,0.35) 100%);
          pointer-events: none;
        }

        .content-text {
          font-size: 14px;
          color: rgba(255,255,255,0.82);
          line-height: 1.7;
          white-space: pre-wrap;
          word-break: break-word;
          padding: 22px 20px;
          margin: 0;
        }
        .content-legende {
          font-size: 12.5px;
          color: rgba(255,255,255,0.5);
          line-height: 1.6;
          white-space: pre-wrap;
          word-break: break-word;
          padding: 14px 20px;
          border-top: 1px solid rgba(255,255,255,0.06);
          margin: 0;
        }

        /* Footer */
        .content-footer {
          display: flex;
          align-items: center;
          padding: 14px 18px;
          background: rgba(255,255,255,0.02);
          border-top: 1px solid rgba(255,255,255,0.06);
        }
        .content-actions {
          display: flex;
          gap: 8px;
          width: 100%;
        }
        .action-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.10);
          border-radius: 9px;
          padding: 9px 14px;
          font-size: 12.5px;
          font-weight: 600;
          color: rgba(255,255,255,0.72);
          cursor: pointer;
          transition: background 0.15s ease, border-color 0.15s ease, color 0.15s ease, transform 0.15s ease;
          white-space: nowrap;
          flex: 1;
        }
        .action-btn:hover {
          background: rgba(255,255,255,0.09);
          border-color: rgba(255,255,255,0.18);
          color: #fff;
          transform: translateY(-1px);
        }
        .action-btn:active {
          transform: translateY(0);
        }
        .action-btn--primary {
          background: var(--accent);
          border-color: var(--accent);
          color: #FFFFFF;
          font-weight: 700;
          flex: 1.3;
          box-shadow: 0 4px 14px -2px color-mix(in srgb, var(--accent) 55%, transparent);
        }
        .action-btn--primary:hover {
          background: color-mix(in srgb, var(--accent) 88%, white);
          border-color: color-mix(in srgb, var(--accent) 88%, white);
          color: #FFFFFF;
          box-shadow: 0 6px 20px -2px color-mix(in srgb, var(--accent) 70%, transparent);
          transform: translateY(-1px);
        }
        .action-btn--primary:active {
          transform: translateY(0);
          box-shadow: 0 2px 8px -2px color-mix(in srgb, var(--accent) 55%, transparent);
        }
      `}</style>
    </div>
  )
}