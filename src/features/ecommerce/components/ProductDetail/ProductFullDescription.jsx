// features/ecommerce/components/ProductDetail/ProductFullDescription.js
import { useState } from 'react'

export default function ProductFullDescription({ description }) {
  const [isExpanded, setIsExpanded] = useState(false)

  if (!description) {
    return null
  }

  const cleanDescription = description.trim()

  return (
    <div className="pd-full-description">
      <div 
        className={`pd-description-text ${isExpanded ? 'expanded' : 'collapsed'}`}
        dangerouslySetInnerHTML={{ __html: cleanDescription }}
      />

      <button 
        className="pd-description-toggle"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        {isExpanded ? 'Réduire' : 'Lire la suite'}
      </button>

      <style jsx>{`
        .pd-full-description {
          margin: 0;
          padding: 0;
          border: none;
        }

        .pd-description-text {
          font-size: 15px;
          line-height: 1.7;
          color: rgba(255,255,255,0.82);
          text-align: left;
          transition: all 0.3s ease;
        }

        .pd-description-text.collapsed {
          display: -webkit-box;
          -webkit-line-clamp: 6;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }

        .pd-description-text p {
          margin-bottom: 1em;
        }

        .pd-description-text ul,
        .pd-description-text ol {
          margin-bottom: 1em;
          padding-left: 1.5em;
        }

        .pd-description-text li {
          margin-bottom: 0.5em;
        }

        .pd-description-text strong {
          color: #fff;
          font-weight: 600;
        }

        .pd-description-toggle {
          margin-top: 20px;
          background: transparent;
          border: 1px solid rgba(255,255,255,0.2);
          padding: 8px 20px;
          border-radius: 30px;
          font-family: 'DM Mono', monospace;
          font-size: 11px;
          font-weight: 500;
          letter-spacing: 0.06em;
          color: rgba(255,255,255,0.7);
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .pd-description-toggle:hover {
          background: rgba(255,255,255,0.05);
          border-color: rgba(255,255,255,0.4);
          color: #fff;
        }
      `}</style>
    </div>
  )
}