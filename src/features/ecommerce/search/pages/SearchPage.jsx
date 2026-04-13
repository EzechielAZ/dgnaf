// pages/SearchPage.js
import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useSearch } from '../hooks/useSearch'
import SearchBar from '../components/SearchBar'
import SearchFilters from '../components/SearchFilters'
import SearchResults from '../components/SearchResults'
import SearchBanner from '../components/SearchBanner'

// ─── SVG ICONS ────────────────────────────────────────────────────────────────
const IconTag = () => (
  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
    <path d="M20.59 13.41l-7.17 7.17a2 2 0 01-2.83 0L2 12V2h10l8.59 8.59a2 2 0 010 2.82z"/>
    <line x1="7" y1="7" x2="7.01" y2="7"/>
  </svg>
)

// ─── CSS ───────────────────────────────────────────────────────────────────────
const SEARCH_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=Bricolage+Grotesque:opsz,wght@12..96,300;400;500;600;700;800&display=swap');

  @keyframes search-pulse    { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:.3;transform:scale(.55)} }
  @keyframes fade-up     { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }

  *, *::before, *::after { box-sizing:border-box; margin:0; padding:0; }

  /* ── Root ─────────────────────────────────────────────────── */
  .search-root {
    font-family: 'Bricolage Grotesque', sans-serif;
    min-height: 100vh;
    background: #080610;
    color: #fff;
    background-image:
      linear-gradient(rgba(108,63,200,0.022) 1px, transparent 1px),
      linear-gradient(90deg, rgba(108,63,200,0.022) 1px, transparent 1px);
    background-size: 40px 40px;
    overflow-x: hidden;
  }

  .search-main {
    max-width: 1280px;
    margin: 0 auto;
    padding: 24px 28px 60px;
  }

  /* ── Top ──────────────────────────────────────────────────── */
  .search-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 16px;
    animation: fade-up 0.35s ease both;
  }

  .search-title {
    font-size: 12px !important;
    font-weight: 300 !important;
    color: rgba(255, 255, 255, 0.4) !important;
    letter-spacing: 0.01em !important;
    line-height: 1.2 !important;
    margin: 0 !important;
    text-transform: uppercase !important;
  }

  /* ── Actions ──────────────────────────────────────────────── */
  .search-actions {
    display: flex;
    align-items: center;
    gap: 10px;
    padding-top: 18px;
  }

  .search-count {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    font-size: 9.5px;
    font-weight: 700;
    font-family: 'Space Mono', monospace;
    color: rgba(255,255,255,0.22);
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(255,255,255,0.06);
    border-radius: 4px;
    padding: 3px 9px;
    letter-spacing: 0.04em;
  }

  /* ── Separator ─────────────────────────────────────────────── */
  .search-sep {
    height: 1px;
    background: rgba(255,255,255,0.04);
    margin-bottom: 16px;
    animation: fade-up 0.4s ease both;
    animation-delay: 40ms;
  }

  /* ── Layout ─────────────────────────────────────────────────── */
  .search-layout {
    display: grid;
    grid-template-columns: 1fr;
    gap: 12px;
    animation: fade-up 0.4s ease both;
    animation-delay: 80ms;
    position: relative;
  }
  .search-results-col { min-width: 0; }
  .search-filters-col {
    position: fixed;
    top: 0;
    right: 0;
    width: 320px;
    height: 100vh;
    background: rgba(12, 9, 24, 0.95);
    backdrop-filter: blur(20px);
    border-left: 1px solid rgba(255, 255, 255, 0.1);
    z-index: 1000;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    transform: translateX(100%);
    opacity: 0;
    pointer-events: none;
    padding: 80px 20px 20px;
    overflow-y: auto;
  }
  .search-filters-col.visible {
    transform: translateX(0);
    opacity: 1;
    pointer-events: auto;
  }

  /* Overlay pour mobile/desktop */
  .search-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(8, 6, 16, 0.6);
    backdrop-filter: blur(4px);
    z-index: 999;
    opacity: 0;
    pointer-events: none;
    transition: opacity 0.3s ease;
  }
  .search-overlay.visible {
    opacity: 1;
    pointer-events: auto;
  }

  /* ── Results info ──────────────────────────────────────────── */
  .search-results-info {
    margin-bottom: 12px;
    font-size: 13px;
    color: rgba(255,255,255,0.4);
    border-bottom: 1px solid rgba(255,255,255,0.05);
    padding-bottom: 8px;
  }

  /* ── Error ─────────────────────────────────────────────────── */
  .search-error {
    padding: 40px;
    text-align: center;
    color: rgba(239,68,68,0.7);
  }

  /* ── Responsive ───────────────────────────────────────────── */

  /* Tablette */
  @media (min-width: 641px) and (max-width: 1023px) {
    .search-filters-col {
      width: 300px;
    }
  }

  /* Mobile */
  @media (max-width: 640px) {
    .search-main { padding: 16px 14px 60px; }
    .search-title { font-size: 20px; }
    .search-top { margin-bottom: 10px; }
    .search-actions { padding-top: 12px; }
    .search-layout {
      grid-template-columns: 1fr;
      gap: 16px;
    }
    .search-filters-col {
      width: 100%;
      right: 0;
      left: 0;
      transform: translateY(100%);
      border-left: none;
      border-top: 1px solid rgba(255, 255, 255, 0.1);
      padding: 50px 16px 20px;
    }
    .search-filters-col.visible {
      transform: translateY(0);
    }
  }
`

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const initialQuery = searchParams.get('q') || ''
  const [localQuery, setLocalQuery] = useState(initialQuery)
  const [showFilters, setShowFilters] = useState(false)

  const {
    results,
    total,
    loading,
    error,
    filters,
    suggestions,
    showSuggestions,
    setShowSuggestions,
    hasMore,
    performSearch,
    updateFilters,
    clearFilters,
    loadMore
  } = useSearch()

  // Initialiser la recherche avec la query de l'URL
  useEffect(() => {
    if (initialQuery) {
      performSearch(initialQuery)
    }
  }, [])

  const handleFilterToggle = () => {
    setShowFilters(prev => !prev)
  }

  const handleSearch = (newQuery) => {
    setLocalQuery(newQuery)
    setSearchParams({ q: newQuery })
    performSearch(newQuery)
  }

  const handleFilterChange = (newFilters) => {
    updateFilters(newFilters)
  }

  const handleApplyFilters = (appliedFilters) => {
    updateFilters(appliedFilters)
  }

  return (
    <>
      <style suppressHydrationWarning>{SEARCH_CSS}</style>
      <div className="search-root">
        <main className="search-main">

          {/* ── Top ── */}
          <div className="search-top">
            <h1 className="search-title">
              {localQuery ? `Résultats pour "${localQuery}"` : 'Résultats'}
            </h1>

            {!loading && !error && total > 0 && (
              <span className="search-count">
                <IconTag />
                {total} résultat{total > 1 ? 's' : ''}
              </span>
            )}
          </div>

          {/* ── Separator ── */}
          <div className="search-sep" />

          {/* ── BANNER DE RECHERCHE ── */}
          <SearchBanner
            onSearch={handleSearch}
            value={localQuery}
            onFilterToggle={handleFilterToggle}
            showFilters={showFilters}
          />

          {/* ── Layout ── */}
          <div className="search-layout">

            {/* Overlay */}
            <div className={`search-overlay ${showFilters ? 'visible' : ''}`} onClick={handleFilterToggle} />

            {/* Résultats - main */}
            <div className="search-results-col">
              {!loading && !error && total > 0 && (
                <div className="search-results-info">
                  <p>{total} résultat{total > 1 ? 's' : ''} trouvé{total > 1 ? 's' : ''}</p>
                </div>
              )}
              <SearchResults
                products={results}
                loading={loading}
                hasMore={hasMore}
                onLoadMore={loadMore}
              />
              {error && (
                <div className="search-error">
                  <p>Une erreur est survenue : {error}</p>
                </div>
              )}
            </div>

            {/* Filtres - sidebar overlay */}
            <aside className={`search-filters-col ${showFilters ? 'visible' : ''}`}>
              <SearchFilters
                filters={filters}
                onFilterChange={handleFilterChange}
                onClear={clearFilters}
                onApplyFilters={handleApplyFilters}
                onClose={() => setShowFilters(false)}
              />
            </aside>
          </div>
        </main>
      </div>
    </>
  )
}