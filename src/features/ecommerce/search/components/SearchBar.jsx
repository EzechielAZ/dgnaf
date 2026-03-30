// components/SearchBar.js
import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

export default function SearchBar({ 
  initialQuery = '',
  onSearch,
  suggestions = [],
  showSuggestions = false,
  setShowSuggestions,
  className = ''
}) {
  const [inputValue, setInputValue] = useState(initialQuery)
  const navigate = useNavigate()
  const inputRef = useRef(null)
  const wrapperRef = useRef(null)

  useEffect(() => {
    setInputValue(initialQuery)
  }, [initialQuery])

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setShowSuggestions?.(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [setShowSuggestions])

  const handleSubmit = (e) => {
    e.preventDefault()
    if (inputValue.trim()) {
      if (onSearch) {
        onSearch(inputValue)
      } else {
        navigate(`/search?q=${encodeURIComponent(inputValue.trim())}`)
      }
      setShowSuggestions?.(false)
      inputRef.current?.blur()
    }
  }

  const handleSuggestionClick = (suggestion) => {
    setInputValue(suggestion)
    if (onSearch) {
      onSearch(suggestion)
    } else {
      navigate(`/search?q=${encodeURIComponent(suggestion)}`)
    }
    setShowSuggestions?.(false)
  }

  return (
    <div ref={wrapperRef} className={`search-bar-wrapper ${className}`} style={{ position: 'relative' }}>
      <form onSubmit={handleSubmit} className="search-bar-form">
        <input
          ref={inputRef}
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onFocus={() => setShowSuggestions?.(true)}
          placeholder="Rechercher un produit..."
          className="search-input"
        />
        <button type="submit" className="search-button">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
        </button>
      </form>

      {showSuggestions && suggestions.length > 0 && (
        <div className="search-suggestions">
          {suggestions.map((sug, idx) => (
            <button
              key={idx}
              className="suggestion-item"
              onClick={() => handleSuggestionClick(sug)}
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              {sug}
            </button>
          ))}
        </div>
      )}

      <style>{`
        .search-bar-wrapper {
          width: 100%;
          max-width: 400px;
        }
        .search-bar-form {
          display: flex;
          align-items: center;
          background: rgba(255,255,255,0.03);
          border: 1px solid rgba(255,255,255,0.07);
          border-radius: 40px;
          overflow: hidden;
          transition: border-color 0.2s, background 0.2s;
        }
        .search-bar-form:focus-within {
          border-color: rgba(108,63,200,0.6);
          background: rgba(108,63,200,0.05);
        }
        .search-input {
          flex: 1;
          background: transparent;
          border: none;
          padding: 10px 16px;
          font-size: 14px;
          color: #fff;
          outline: none;
          font-family: inherit;
        }
        .search-input::placeholder {
          color: rgba(255,255,255,0.3);
        }
        .search-button {
          background: transparent;
          border: none;
          padding: 0 16px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          color: rgba(255,255,255,0.5);
          transition: color 0.2s;
        }
        .search-button:hover {
          color: #fff;
        }
        .search-suggestions {
          position: absolute;
          top: calc(100% + 8px);
          left: 0;
          right: 0;
          background: #0C0918;
          border: 1px solid rgba(255,255,255,0.07);
          border-radius: 12px;
          z-index: 100;
          overflow: hidden;
          backdrop-filter: blur(8px);
        }
        .suggestion-item {
          display: flex;
          align-items: center;
          gap: 8px;
          width: 100%;
          padding: 10px 16px;
          background: transparent;
          border: none;
          color: rgba(255,255,255,0.7);
          font-size: 13px;
          text-align: left;
          cursor: pointer;
          transition: background 0.15s;
        }
        .suggestion-item:hover {
          background: rgba(108,63,200,0.1);
          color: #fff;
        }
        @media (max-width: 640px) {
          .search-bar-wrapper {
            max-width: none;
          }
          .search-input {
            font-size: 13px;
            padding: 8px 12px;
          }
        }
      `}</style>
    </div>
  )
}