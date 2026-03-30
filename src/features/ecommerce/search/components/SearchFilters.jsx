// components/SearchFilters.js
import { useState, useEffect } from 'react'

export default function SearchFilters({ filters, onFilterChange, onClear }) {
  const [localFilters, setLocalFilters] = useState(filters)
  const [priceRange, setPriceRange] = useState([0, 1000000])

  useEffect(() => {
    setLocalFilters(filters)
  }, [filters])

  const handleChange = (key, value) => {
    const newFilters = { ...localFilters, [key]: value }
    setLocalFilters(newFilters)
    onFilterChange(newFilters)
  }

  const handlePriceChange = (min, max) => {
    const newFilters = { ...localFilters, minPrice: min, maxPrice: max }
    setLocalFilters(newFilters)
    onFilterChange(newFilters)
  }

  return (
    <div className="search-filters">
      <div className="filter-header">
        <h4>Filtres</h4>
        <button onClick={onClear} className="clear-filters">Tout effacer</button>
      </div>

      {/* Catégorie (exemple avec données statiques – à adapter si vous avez une table categories) */}
      <div className="filter-group">
        <label>Catégorie</label>
        <select
          value={localFilters.category || ''}
          onChange={(e) => handleChange('category', e.target.value || null)}
        >
          <option value="">Toutes</option>
          <option value="electronique">Électronique</option>
          <option value="vetements">Vêtements</option>
          <option value="maison">Maison</option>
        </select>
      </div>

      {/* Prix */}
      <div className="filter-group">
        <label>Prix (FCFA)</label>
        <div className="price-inputs">
          <input
            type="number"
            placeholder="Min"
            value={localFilters.minPrice ?? ''}
            onChange={(e) => handlePriceChange(e.target.value ? Number(e.target.value) : null, localFilters.maxPrice)}
          />
          <span>–</span>
          <input
            type="number"
            placeholder="Max"
            value={localFilters.maxPrice ?? ''}
            onChange={(e) => handlePriceChange(localFilters.minPrice, e.target.value ? Number(e.target.value) : null)}
          />
        </div>
      </div>

      {/* Tri */}
      <div className="filter-group">
        <label>Trier par</label>
        <select
          value={localFilters.sortBy || 'newest'}
          onChange={(e) => handleChange('sortBy', e.target.value)}
        >
          <option value="newest">Plus récents</option>
          <option value="price_asc">Prix croissant</option>
          <option value="price_desc">Prix décroissant</option>
        </select>
      </div>

      <style>{`
        .search-filters {
          background: #0C0918;
          border: 1px solid rgba(255,255,255,0.07);
          border-radius: 14px;
          padding: 16px;
          margin-bottom: 20px;
        }
        .filter-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
          font-size: 14px;
          font-weight: 600;
        }
        .clear-filters {
          background: none;
          border: none;
          color: #6C3FC8;
          font-size: 12px;
          cursor: pointer;
        }
        .filter-group {
          margin-bottom: 16px;
        }
        .filter-group label {
          display: block;
          font-size: 12px;
          font-weight: 500;
          color: rgba(255,255,255,0.5);
          margin-bottom: 8px;
        }
        .filter-group select,
        .price-inputs input {
          width: 100%;
          background: rgba(255,255,255,0.03);
          border: 1px solid rgba(255,255,255,0.07);
          border-radius: 8px;
          padding: 8px 12px;
          color: #fff;
          font-size: 13px;
          outline: none;
        }
        .price-inputs {
          display: flex;
          gap: 8px;
          align-items: center;
        }
        .price-inputs input {
          flex: 1;
        }
        .price-inputs span {
          color: rgba(255,255,255,0.3);
        }
        @media (max-width: 640px) {
          .search-filters {
            margin-bottom: 16px;
          }
        }
      `}</style>
    </div>
  )
}