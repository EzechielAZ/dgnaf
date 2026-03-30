// pages/SearchPage.js
import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useSearch } from '../hooks/useSearch'
import SearchBar from '../components/SearchBar'
import SearchFilters from '../components/SearchFilters'
import SearchResults from '../components/SearchResults'

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const initialQuery = searchParams.get('q') || ''
  const [localQuery, setLocalQuery] = useState(initialQuery)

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

  const handleSearch = (newQuery) => {
    setLocalQuery(newQuery)
    setSearchParams({ q: newQuery })
    performSearch(newQuery)
  }

  const handleFilterChange = (newFilters) => {
    updateFilters(newFilters)
  }

  return (
    <div className="search-page">
      <div className="search-header">
        <SearchBar
          initialQuery={localQuery}
          onSearch={handleSearch}
          suggestions={suggestions}
          showSuggestions={showSuggestions}
          setShowSuggestions={setShowSuggestions}
        />
      </div>

      <div className="search-container">
        <aside className="filters-sidebar">
          <SearchFilters
            filters={filters}
            onFilterChange={handleFilterChange}
            onClear={clearFilters}
          />
        </aside>
        <main className="results-area">
          {!loading && !error && total > 0 && (
            <div className="results-info">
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
        </main>
      </div>

      <style>{`
        .search-page {
          min-height: 100vh;
          background: #080610;
          color: #fff;
          padding: 24px 28px 48px;
        }
        .search-header {
          margin-bottom: 32px;
          max-width: 600px;
          margin-left: auto;
          margin-right: auto;
        }
        .search-container {
          display: flex;
          gap: 32px;
          align-items: flex-start;
        }
        .filters-sidebar {
          width: 280px;
          flex-shrink: 0;
        }
        .results-area {
          flex: 1;
        }
        .results-info {
          margin-bottom: 20px;
          font-size: 13px;
          color: rgba(255,255,255,0.4);
          border-bottom: 1px solid rgba(255,255,255,0.05);
          padding-bottom: 12px;
        }
        .search-error {
          padding: 40px;
          text-align: center;
          color: rgba(239,68,68,0.7);
        }
        @media (max-width: 768px) {
          .search-page {
            padding: 16px 16px 32px;
          }
          .search-container {
            flex-direction: column;
            gap: 20px;
          }
          .filters-sidebar {
            width: 100%;
          }
        }
      `}</style>
    </div>
  )
}