// features/ecommerce/components/ProductDetail/ProductFullDescription.js
import { useState } from 'react'

export default function ProductFullDescription({ description }) {
  const [isExpanded, setIsExpanded] = useState(false)

  if (!description) {
    return null
  }

  // Nettoyage léger du HTML si nécessaire (sécurité basique)
  const cleanDescription = description.trim()

  return (
    <div className="pd-full-description">
      <div className="pd-section-head">
        <div className="pd-section-icon">📝</div>
        <div className="pd-section-label">Description détaillée</div>
      </div>

      <div 
        className={`pd-description-content ${isExpanded ? 'expanded' : 'collapsed'}`}
        dangerouslySetInnerHTML={{ __html: cleanDescription }}
      />

      <button 
        className="pd-description-toggle"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        {isExpanded ? 'Voir moins ↑' : 'Lire la description complète ↓'}
      </button>

      <style jsx>{`
        .pd-full-description {
          margin-top: 40px;
          padding-top: 32px;
          border-top: 1px solid rgba(255,255,255,0.06);
        }

        .pd-section-head {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 16px;
        }

        .pd-section-icon {
          font-size: 18px;
        }

        .pd-section-label {
          font-size: 11px;
          font-weight: 700;
          font-family: 'Space Mono', monospace;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          color: rgba(255,255,255,0.45);
        }

        .pd-description-content {
          font-size: 14.5px;
          line-height: 1.75;
          color: rgba(255,255,255,0.85);
          transition: all 0.4s ease;
        }

        .pd-description-content.collapsed {
          display: -webkit-box;
          -webkit-line-clamp: 6;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }

        .pd-description-content p {
          margin-bottom: 16px;
        }

        .pd-description-content ul, .pd-description-content ol {
          margin-bottom: 16px;
          padding-left: 20px;
        }

        .pd-description-content li {
          margin-bottom: 8px;
        }

        .pd-description-content strong {
          color: #fff;
          font-weight: 600;
        }

        .pd-description-toggle {
          margin-top: 20px;
          background: transparent;
          border: 1px solid rgba(255,255,255,0.15);
          color: rgba(255,255,255,0.7);
          padding: 10px 20px;
          border-radius: 8px;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .pd-description-toggle:hover {
          background: rgba(255,255,255,0.08);
          color: #fff;
          border-color: rgba(255,255,255,0.3);
        }
      `}</style>
    </div>
  )
}