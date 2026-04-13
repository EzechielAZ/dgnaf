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

export default function SearchBarPro({ onSearch, value = '', onFilterToggle, showFilters = false }) {
  const navigate = useNavigate()
  const [placeholderIndex, setPlaceholderIndex] = useState(0)
  const [isAnimating, setIsAnimating] = useState(false)
  const [currentPlaceholder, setCurrentPlaceholder] = useState(suggestions[0])
  const [localValue, setLocalValue] = useState(value)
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

  useEffect(() => {
    setLocalValue(value)
  }, [value])

  const handleInputChange = (e) => {
    const newValue = e.target.value
    setLocalValue(newValue)
    if (onSearch) {
      onSearch(newValue)
    }
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      navigate(`/search?q=${encodeURIComponent(localValue)}`)
    }
  }

  const handleFilterClick = (e) => {
    e.stopPropagation()
    if (onFilterToggle) {
      onFilterToggle()
    }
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
          cursor: text;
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

        .search-bar-pro__filter-icon {
          flex-shrink: 0;
          color: rgba(255, 255, 255, 0.65);
          transition: color 0.3s, transform 0.2s;
          margin-right: 8px;
          cursor: pointer;
        }

        .search-bar-pro__container:hover .search-bar-pro__filter-icon {
          color: #c4b5fd;
          transform: scale(1.05);
        }

        .search-bar-pro__filter-icon.active {
          color: #a78bfa;
        }

        .search-bar-pro__input {
          flex: 1;
          background: transparent;
          border: none;
          outline: none;
          font-size: 15px;
          font-weight: 450;
          color: rgba(255, 255, 255, 0.9);
          letter-spacing: -0.2px;
          font-family: inherit;
          position: relative;
          z-index: 2;
        }

        .search-bar-pro__placeholder {
          position: absolute;
          left: 48px; /* icône 18px + gap 14px + padding 6px + 10px adjustment */
          right: 100px; /* shortcut + filter + gaps */
          top: 0;
          bottom: 0;
          display: flex;
          align-items: center;
          pointer-events: none;
          z-index: 1;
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
          .search-bar-pro__filter-icon svg {
            width: 14px;
            height: 14px;
          }
          .search-bar-pro__placeholder {
            left: 44px;
            right: 80px;
          }
        }
      `}</style>

      <div className="search-bar-pro">
        <div className="search-bar-pro__container">
          <div className="search-bar-pro__icon">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
          </div>
          <input
            type="text"
            className="search-bar-pro__input"
            value={localValue}
            onChange={handleInputChange}
            onKeyPress={handleKeyPress}
          />
          {!localValue && (
            <div className="search-bar-pro__placeholder">
              <span
                className={`search-bar-pro__animated-text ${isAnimating ? 'search-bar-pro__animated-text--exit' : ''}`}
                style={{ display: 'inline-block' }}
              >
                {currentPlaceholder}
              </span>
            </div>
          )}
          <div className="search-bar-pro__shortcut">
            ⌘K
          </div>
          <div className={`search-bar-pro__filter-icon ${showFilters ? 'active' : ''}`} onClick={handleFilterClick}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="3" y1="6" x2="21" y2="6" />
              <circle cx="7" cy="6" r="2" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <circle cx="17" cy="12" r="2" />
              <line x1="3" y1="18" x2="21" y2="18" />
              <circle cx="12" cy="18" r="2" />
            </svg>
          </div>
        </div>
      </div>
    </>
  )
}