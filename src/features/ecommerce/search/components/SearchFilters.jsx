// components/SearchFilters.js
import { useState, useEffect } from 'react'
import Select from 'react-select'

export default function SearchFilters({ filters, onFilterChange, onClear, onApplyFilters, onClose }) {
  const [localFilters, setLocalFilters] = useState(filters)
  const [priceRange, setPriceRange] = useState([0, 1000000])
  const [isApplying, setIsApplying] = useState(false)

  useEffect(() => {
    setLocalFilters(filters)
  }, [filters])

  const handleChange = (key, value) => {
    const newFilters = { ...localFilters, [key]: value }
    setLocalFilters(newFilters)
    onFilterChange(newFilters)
  }

  const handleApplyFilters = async () => {
    setIsApplying(true)
    // Simuler un délai pour l'effet visuel
    await new Promise(resolve => setTimeout(resolve, 800))
    if (onApplyFilters) {
      onApplyFilters(localFilters)
    }
    setIsApplying(false)
    if (onClose) {
      onClose()
    }
  }

  // Options pour les selects
  const categoryOptions = [
    { value: '', label: 'Toutes les catégories' },
    { value: 'electronique', label: 'Électronique' },
    { value: 'vetements', label: 'Vêtements' },
    { value: 'maison', label: 'Maison & Jardin' },
    { value: 'sport', label: 'Sport & Loisirs' },
    { value: 'beaute', label: 'Beauté & Santé' }
  ]

  const sortOptions = [
    { value: '', label: 'Trier par' },
    { value: 'price_asc', label: 'Prix croissant' },
    { value: 'price_desc', label: 'Prix décroissant' },
    { value: 'name_asc', label: 'Nom A-Z' },
    { value: 'name_desc', label: 'Nom Z-A' },
    { value: 'newest', label: 'Plus récent' }
  ]

  // Styles personnalisés pour react-select
  const customStyles = {
    control: (provided, state) => ({
      ...provided,
      backgroundColor: 'rgba(255, 255, 255, 0.05)',
      border: '1px solid rgba(255, 255, 255, 0.1)',
      borderRadius: '8px',
      color: '#fff',
      fontSize: '14px',
      minHeight: '40px',
      cursor: 'pointer',
      transition: 'all 0.2s ease',
      '&:hover': {
        borderColor: 'rgba(108, 63, 200, 0.3)',
        backgroundColor: 'rgba(255, 255, 255, 0.08)',
      },
      '&:focus-within': {
        borderColor: 'rgba(108, 63, 200, 0.5)',
        boxShadow: '0 0 0 2px rgba(108, 63, 200, 0.1)',
      }
    }),
    menu: (provided) => ({
      ...provided,
      backgroundColor: '#0C0918',
      border: '1px solid rgba(255, 255, 255, 0.1)',
      borderRadius: '8px',
      boxShadow: '0 8px 24px rgba(0, 0, 0, 0.4)',
      marginTop: '4px',
    }),
    option: (provided, state) => ({
      ...provided,
      backgroundColor: state.isSelected
        ? 'rgba(108, 63, 200, 0.2)'
        : state.isFocused
        ? 'rgba(255, 255, 255, 0.05)'
        : 'transparent',
      color: '#fff',
      cursor: 'pointer',
      '&:active': {
        backgroundColor: 'rgba(108, 63, 200, 0.3)',
      }
    }),
    singleValue: (provided) => ({
      ...provided,
      color: '#fff',
    }),
    placeholder: (provided) => ({
      ...provided,
      color: 'rgba(255, 255, 255, 0.5)',
    }),
    input: (provided) => ({
      ...provided,
      color: '#fff',
    }),
    indicatorSeparator: (provided) => ({
      ...provided,
      backgroundColor: 'rgba(255, 255, 255, 0.1)',
    }),
    dropdownIndicator: (provided) => ({
      ...provided,
      color: 'rgba(255, 255, 255, 0.4)',
      '&:hover': {
        color: 'rgba(255, 255, 255, 0.6)',
      }
    })
  }

  return (
    <div className="search-filters">
      <div className="filter-header">
        <h4>Filtres</h4>
        <button onClick={onClear} className="clear-filters">Tout effacer</button>
      </div>
      <div className="filter-divider" />

      {/* Catégorie */}
      <div className="filter-group">
        <label>Catégorie</label>
        <Select
          value={categoryOptions.find(option => option.value === (localFilters.category || ''))}
          onChange={(option) => handleChange('category', option.value || null)}
          options={categoryOptions}
          styles={customStyles}
          isSearchable={false}
          placeholder="Toutes les catégories"
        />
      </div>

      {/* Tri */}
      <div className="filter-group">
        <label>Trier par</label>
        <Select
          value={sortOptions.find(option => option.value === (localFilters.sort || ''))}
          onChange={(option) => handleChange('sort', option.value || null)}
          options={sortOptions}
          styles={customStyles}
          isSearchable={false}
          placeholder="Trier par"
        />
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
        <Select
          value={sortOptions.find(option => option.value === (localFilters.sortBy || 'newest'))}
          onChange={(option) => handleChange('sortBy', option.value)}
          options={sortOptions}
          styles={customStyles}
          isSearchable={false}
          placeholder="Trier par"
        />
      </div>

      {/* Bouton appliquer avec spinner */}
      <div className="filter-actions">
        <button
          className={`apply-filters-btn ${isApplying ? 'applying' : ''}`}
          onClick={handleApplyFilters}
          disabled={isApplying}
        >
          {isApplying ? (
            <>
              <div className="spinner"></div>
              <span>Application...</span>
            </>
          ) : (
            <>
              <span className="apply-icon">⚡</span>
              <span>Voir les résultats</span>
            </>
          )}
        </button>
      </div>

      <style>{`
        .search-filters {
          background: #0C0918;
          border: 1px solid rgba(255,255,255,0.07);
          border-radius: 14px;
          padding: 20px;
          margin-bottom: 0;
        }
        .filter-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 12px;
          font-size: 14px;
          font-weight: 600;
        }
        .filter-divider {
          height: 1px;
          background: rgba(255,255,255,0.08);
          margin-bottom: 16px;
        }
        .filter-group {
          margin-bottom: 12px;
        }
        .filter-group label {
          display: block;
          font-size: 12px;
          font-weight: 500;
          color: rgba(255,255,255,0.5);
          margin-bottom: 6px;
        }
        .price-inputs {
          display: flex;
          gap: 8px;
          align-items: center;
          max-width: 100%;
        }
        .price-inputs input {
          flex: 1;
          min-width: 0;
          max-width: 120px;
          background: rgba(255,255,255,0.03);
          border: 1px solid rgba(255,255,255,0.07);
          border-radius: 8px;
          padding: 8px 12px;
          color: #fff;
          font-size: 13px;
          outline: none;
        }
        .price-inputs span {
          color: rgba(255,255,255,0.3);
        }
        .filter-actions {
          margin-top: 16px;
          padding-top: 16px;
          border-top: 1px solid rgba(255,255,255,0.05);
        }
        .apply-filters-btn {
          width: 100%;
          background: linear-gradient(135deg, #6C3FC8 0%, #8B5CF6 100%);
          border: none;
          border-radius: 10px;
          padding: 12px 16px;
          color: #fff;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          box-shadow: 0 4px 12px rgba(108, 63, 200, 0.3);
        }
        .apply-filters-btn:hover {
          transform: translateY(-1px);
          box-shadow: 0 6px 20px rgba(108, 63, 200, 0.4);
        }
        .apply-filters-btn:active {
          transform: translateY(0);
        }
        .apply-icon {
          font-size: 16px;
          animation: pulse 2s infinite;
        }
        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.1); }
        }
        .clear-filters {
          background: none;
          border: none;
          color: #6C3FC8;
          font-size: 12px;
          cursor: pointer;
          transition: color 0.2s ease;
        }
        .clear-filters:hover {
          color: #8B5CF6;
        }
        @media (max-width: 640px) {
          .search-filters {
            margin-bottom: 0;
            padding: 16px;
          }
          .filter-actions {
            margin-top: 12px;
            padding-top: 12px;
          }
        }
      `}</style>
    </div>
  )
}