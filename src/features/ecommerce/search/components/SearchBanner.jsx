// components/SearchBarPro.js
import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'

const suggestions = [
  'iPhone 15 Pro',
  'Casque Bluetooth',
  'Montre connectée',
  'Sac à dos urbain',
  'Lampes LED',
  'Chaussures de running',
  'Enceinte portable',
  'Smart TV 4K'
]

export default function SearchBarPro() {
  const navigate = useNavigate()
  const [placeholderIndex, setPlaceholderIndex] = useState(0)
  const [isAnimating, setIsAnimating] = useState(false)
  const [currentPlaceholder, setCurrentPlaceholder] = useState(suggestions[0])
  const intervalRef = useRef(null)

  useEffect(() => {
    intervalRef.current = setInterval(() => {
      setIsAnimating(true)
      setTimeout(() => {
        setPlaceholderIndex((prev) => (prev + 1) % suggestions.length)
        setIsAnimating(false)
      }, 200)
    }, 3000)

    return () => clearInterval(intervalRef.current)
  }, [])

  useEffect(() => {
    setCurrentPlaceholder(suggestions[placeholderIndex])
  }, [placeholderIndex])

  const handleClick = () => {
    navigate('/search')
  }

  return (
    <>
      <style>{`
        .search-bar-pro {
          width: 100%;
          max-width: 560px;
          margin: 0 auto 24px auto; /* marge inférieure */
        }

        .search-bar-pro__container {
          background: rgba(18, 15, 28, 0.65);
          backdrop-filter: blur(16px);
          border: 1px solid rgba(108, 63, 200, 0.3);
          border-radius: 64px;
          padding: 6px 6px 6px 24px;
          display: flex;
          align-items: center;
          gap: 14px;
          transition: all 0.3s cubic-bezier(0.2, 0.8, 0.4, 1);
          cursor: pointer;
          box-shadow: 0 8px 20px rgba(0, 0, 0, 0.25), 0 0 0 0px rgba(108, 63, 200, 0);
          position: relative;
          overflow: hidden;
        }

        /* Effet de brillance au hover */
        .search-bar-pro__container::before {
          content: '';
          position: absolute;
          top: 0;
          left: -100%;
          width: 100%;
          height: 100%;
          background: linear-gradient(90deg, transparent, rgba(108, 63, 200, 0.15), transparent);
          transition: left 0.5s ease;
          pointer-events: none;
        }

        .search-bar-pro__container:hover::before {
          left: 100%;
        }

        .search-bar-pro__container:hover {
          border-color: rgba(108, 63, 200, 0.8);
          background: rgba(25, 20, 40, 0.75);
          transform: translateY(-2px);
          box-shadow: 0 14px 32px rgba(108, 63, 200, 0.2), 0 0 0 1px rgba(108, 63, 200, 0.2);
        }

        .search-bar-pro__icon {
          flex-shrink: 0;
          color: rgba(255, 255, 255, 0.65);
          transition: color 0.3s, transform 0.2s;
        }

        .search-bar-pro__container:hover .search-bar-pro__icon {
          color: #c4b5fd;
          transform: scale(1.05);
        }

        .search-bar-pro__placeholder {
          flex: 1;
          font-size: 15px;
          font-weight: 450;
          color: rgba(255, 255, 255, 0.5);
          letter-spacing: -0.2px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          transition: color 0.2s;
        }

        .search-bar-pro__container:hover .search-bar-pro__placeholder {
          color: rgba(255, 255, 255, 0.7);
        }

        .search-bar-pro__animated-text {
          display: inline-block;
          transition: opacity 0.2s ease, transform 0.2s ease;
          opacity: 1;
          transform: translateY(0);
        }

        .search-bar-pro__animated-text--exit {
          opacity: 0;
          transform: translateY(-4px);
        }

        .search-bar-pro__shortcut {
          background: rgba(108, 63, 200, 0.2);
          border-radius: 40px;
          padding: 6px 12px;
          font-size: 11px;
          font-weight: 600;
          font-family: 'Space Mono', monospace;
          color: #a78bfa;
          letter-spacing: 0.04em;
          backdrop-filter: blur(4px);
          transition: background 0.2s, color 0.2s, transform 0.2s;
        }

        .search-bar-pro__container:hover .search-bar-pro__shortcut {
          background: rgba(108, 63, 200, 0.35);
          color: #e9d5ff;
          transform: scale(1.02);
        }

        /* Mobile : barre plus épaisse et espacement ajusté */
        @media (max-width: 640px) {
          .search-bar-pro {
            max-width: 100%;
            margin-bottom: 20px;
          }
          .search-bar-pro__container {
            padding: 10px 10px 10px 20px;
            border-radius: 48px;
            gap: 10px;
          }
          .search-bar-pro__placeholder {
            font-size: 14px;
          }
          .search-bar-pro__shortcut {
            display: none;
          }
          .search-bar-pro__icon svg {
            width: 16px;
            height: 16px;
          }
        }
      `}</style>

      <div className="search-bar-pro">
        <div className="search-bar-pro__container" onClick={handleClick}>
          <div className="search-bar-pro__icon">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
          </div>
          <div className="search-bar-pro__placeholder">
            <span
              className={`search-bar-pro__animated-text ${isAnimating ? 'search-bar-pro__animated-text--exit' : ''}`}
              style={{ display: 'inline-block' }}
            >
              {currentPlaceholder}
            </span>
          </div>
          <div className="search-bar-pro__shortcut">
            ⌘K
          </div>
        </div>
      </div>
    </>
  )
}