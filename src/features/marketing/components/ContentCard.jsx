import React, { useState } from 'react'

const TYPE_CONFIG = {
  texte: { icon: '📝', label: 'Texte', color: '#6C3FC8' },
  image: { icon: '🖼️', label: 'Image', color: '#2B6FE8' },
  video: { icon: '🎬', label: 'Vidéo', color: '#F97316' }
}

export default function ContentCard({ content }) {
  const [copied, setCopied] = useState(false)
  const cfg = TYPE_CONFIG[content.type] || { icon: '📄', label: 'Document', color: '#888' }

  const handleCopyText = () => {
    navigator.clipboard.writeText(content.contenu)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleDownload = () => {
    // Pour une image ou vidéo, on peut proposer le téléchargement via un lien
    const link = document.createElement('a')
    link.href = content.contenu
    link.download = content.contenu.split('/').pop() || 'fichier'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <div className="content-card" style={{ borderColor: cfg.color + '40' }}>
      <div className="content-type" style={{ background: cfg.color + '15', color: cfg.color }}>
        <span className="content-type-icon">{cfg.icon}</span>
        <span className="content-type-label">{cfg.label}</span>
      </div>

      <div className="content-body">
        {content.type === 'texte' ? (
          <p className="content-text">{content.contenu}</p>
        ) : content.type === 'image' ? (
          <img src={content.contenu} alt={content.titre || 'Image'} className="content-media" />
        ) : content.type === 'video' ? (
          <video src={content.contenu} controls className="content-media" />
        ) : (
          <p className="content-text">{content.contenu}</p>
        )}
      </div>

      <div className="content-footer">
        {content.produit && (
          <span className="content-product" title="Produit associé">
            📦 {content.produit.nom}
          </span>
        )}
        <div className="content-actions">
          {content.type === 'texte' ? (
            <button className="action-btn" onClick={handleCopyText}>
              {copied ? '✓ Copié' : '📋 Copier'}
            </button>
          ) : (
            <button className="action-btn" onClick={handleDownload}>
              ⬇️ Télécharger
            </button>
          )}
        </div>
      </div>

      <style>{`
        .content-card {
          background: #0C0918;
          border: 1px solid rgba(255,255,255,0.07);
          border-radius: 14px;
          overflow: hidden;
          transition: all 0.2s;
          display: flex;
          flex-direction: column;
        }
        .content-card:hover {
          border-color: ${cfg.color}80;
          box-shadow: 0 8px 20px rgba(0,0,0,0.4);
        }
        .content-type {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 8px 12px;
          font-size: 11px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.06em;
          border-bottom: 1px solid rgba(255,255,255,0.05);
        }
        .content-body {
          padding: 16px;
          flex: 1;
        }
        .content-text {
          font-size: 13px;
          color: rgba(255,255,255,0.8);
          line-height: 1.5;
          white-space: pre-wrap;
          word-break: break-word;
        }
        .content-media {
          max-width: 100%;
          border-radius: 8px;
        }
        .content-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 12px 16px;
          background: rgba(0,0,0,0.2);
          border-top: 1px solid rgba(255,255,255,0.05);
        }
        .content-product {
          font-size: 11px;
          color: rgba(255,255,255,0.4);
          background: rgba(255,255,255,0.03);
          padding: 4px 8px;
          border-radius: 4px;
        }
        .content-actions {
          display: flex;
          gap: 8px;
        }
        .action-btn {
          background: rgba(255,255,255,0.05);
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 6px;
          padding: 6px 12px;
          font-size: 11px;
          color: rgba(255,255,255,0.7);
          cursor: pointer;
          transition: all 0.2s;
        }
        .action-btn:hover {
          background: ${cfg.color}20;
          border-color: ${cfg.color}60;
          color: #fff;
        }
      `}</style>
    </div>
  )
}