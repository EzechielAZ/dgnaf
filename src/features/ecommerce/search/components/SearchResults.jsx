// components/SearchResults.js
import ProductCard from "../../components/ProductCard"

export default function SearchResults({ products, loading, hasMore, onLoadMore }) {
  if (loading && products.length === 0) {
    return (
      <div className="search-loading">
        <div className="spinner" />
        <p>Recherche en cours...</p>
        <style>{`
          .search-loading {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            padding: 60px 20px;
            gap: 16px;
            color: rgba(255,255,255,0.3);
          }
          .spinner {
            width: 32px;
            height: 32px;
            border: 2px solid rgba(108,63,200,0.2);
            border-top-color: #6C3FC8;
            border-radius: 50%;
            animation: spin 0.8s linear infinite;
          }
          @keyframes spin { to { transform: rotate(360deg); } }
        `}</style>
      </div>
    )
  }

  if (!loading && products.length === 0) {
    return (
      <div className="search-empty">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
        <p>Aucun produit trouvé.</p>
        <p>Essayez avec d'autres mots-clés.</p>
        <style>{`
          .search-empty {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            padding: 60px 20px;
            gap: 12px;
            text-align: center;
            color: rgba(255,255,255,0.3);
          }
        `}</style>
      </div>
    )
  }

  return (
    <div className="search-results">
      <div className="results-grid">
        {products.map((product, idx) => (
          <ProductCard key={product.id} product={product} index={idx} onAddToCart={() => {}} />
        ))}
      </div>
      {hasMore && (
        <div className="load-more">
          <button onClick={onLoadMore} disabled={loading}>
            {loading ? 'Chargement...' : 'Voir plus de produits'}
          </button>
        </div>
      )}
      <style>{`
        .search-results {
          width: 100%;
        }
        .results-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
          gap: 20px;
        }
        .load-more {
          text-align: center;
          margin: 32px 0 20px;
        }
        .load-more button {
          background: rgba(108,63,200,0.08);
          border: 1px solid rgba(108,63,200,0.2);
          border-radius: 40px;
          padding: 10px 24px;
          color: #A78BFA;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
        }
        .load-more button:hover:not(:disabled) {
          background: rgba(108,63,200,0.15);
          border-color: rgba(108,63,200,0.4);
        }
        .load-more button:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
        @media (max-width: 640px) {
          .results-grid {
            grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
            gap: 12px;
          }
        }
      `}</style>
    </div>
  )
}