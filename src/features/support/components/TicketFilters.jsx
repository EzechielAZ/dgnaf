import { useState, useEffect } from 'react'
import { supportService } from '../services/supportService'

export default function TicketFilters({ filters = {}, onChange, showAgentFilter = false }) {
  const [categories, setCategories] = useState([])
  const [statuses, setStatuses] = useState([])
  const [priorities, setPriorities] = useState([])
  const [agents, setAgents] = useState([])
  const [localFilters, setLocalFilters] = useState(filters)
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    loadFilters()
    if (showAgentFilter) loadAgents()
  }, [showAgentFilter])

  const loadFilters = async () => {
    const [cats, stats, prios] = await Promise.all([
      supportService.getCategories(),
      supportService.getStatuses(),
      supportService.getPriorities()
    ])
    if (!cats.error) setCategories(cats.data || [])
    if (!stats.error) setStatuses(stats.data || [])
    if (!prios.error) setPriorities(prios.data || [])
  }

  const loadAgents = async () => {
    // À adapter selon ta table users
    const { data } = await supabase
      .from('users')
      .select('id, nom_complet')
      .eq('role', 'admin')
    setAgents(data || [])
  }

  const handleChange = (key, value) => {
    const newFilters = { ...localFilters, [key]: value }
    setLocalFilters(newFilters)
    onChange(newFilters)
  }

  const clearFilters = () => {
    setLocalFilters({})
    onChange({})
  }

  const activeCount = Object.keys(localFilters).length

  return (
    <>
      <style>{TICKET_FILTERS_CSS}</style>
      <div className="filters-container">
        <button 
          className={`filters-toggle ${activeCount > 0 ? 'has-filters' : ''}`}
          onClick={() => setIsOpen(!isOpen)}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M3 6h18M3 12h18M3 18h18"/>
            <circle cx="8" cy="6" r="2"/><circle cx="16" cy="12" r="2"/><circle cx="12" cy="18" r="2"/>
          </svg>
          Filtres
          {activeCount > 0 && (
            <span className="filter-count">{activeCount}</span>
          )}
        </button>

        {isOpen && (
          <div className="filters-panel">
            <div className="filters-header">
              <span className="filters-title">Filtrer les tickets</span>
              {activeCount > 0 && (
                <button className="clear-filters" onClick={clearFilters}>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                  </svg>
                  Effacer
                </button>
              )}
            </div>

            <div className="filters-grid">
              {/* Statut */}
              <div className="filter-group">
                <label className="filter-label">Statut</label>
                <select
                  className="filter-select"
                  value={localFilters.status_id || ''}
                  onChange={(e) => handleChange('status_id', e.target.value || null)}
                >
                  <option value="">Tous les statuts</option>
                  {statuses.map(status => (
                    <option key={status.id} value={status.id}>
                      {status.nom}
                    </option>
                  ))}
                </select>
              </div>

              {/* Catégorie */}
              <div className="filter-group">
                <label className="filter-label">Catégorie</label>
                <select
                  className="filter-select"
                  value={localFilters.category_id || ''}
                  onChange={(e) => handleChange('category_id', e.target.value || null)}
                >
                  <option value="">Toutes les catégories</option>
                  {categories.map(cat => (
                    <option key={cat.id} value={cat.id}>
                      {cat.icon} {cat.nom}
                    </option>
                  ))}
                </select>
              </div>

              {/* Priorité */}
              <div className="filter-group">
                <label className="filter-label">Priorité</label>
                <select
                  className="filter-select"
                  value={localFilters.priority_id || ''}
                  onChange={(e) => handleChange('priority_id', e.target.value || null)}
                >
                  <option value="">Toutes les priorités</option>
                  {priorities.map(prio => (
                    <option key={prio.id} value={prio.id}>
                      {prio.nom}
                    </option>
                  ))}
                </select>
              </div>

              {/* Agent (admin seulement) */}
              {showAgentFilter && (
                <div className="filter-group">
                  <label className="filter-label">Agent assigné</label>
                  <select
                    className="filter-select"
                    value={localFilters.assigned_to_id || ''}
                    onChange={(e) => handleChange('assigned_to_id', e.target.value || null)}
                  >
                    <option value="">Tous les agents</option>
                    {agents.map(agent => (
                      <option key={agent.id} value={agent.id}>
                        {agent.nom_complet}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Recherche */}
              <div className="filter-group search-group">
                <label className="filter-label">Recherche</label>
                <input
                  type="text"
                  className="filter-input"
                  placeholder="Sujet ou description..."
                  value={localFilters.search || ''}
                  onChange={(e) => handleChange('search', e.target.value)}
                />
              </div>
            </div>

            {/* Date range (optionnel) */}
            <div className="filters-footer">
              <div className="filter-group">
                <label className="filter-label">Période</label>
                <div className="date-range">
                  <input
                    type="date"
                    className="filter-input"
                    value={localFilters.date_from || ''}
                    onChange={(e) => handleChange('date_from', e.target.value)}
                  />
                  <span>→</span>
                  <input
                    type="date"
                    className="filter-input"
                    value={localFilters.date_to || ''}
                    onChange={(e) => handleChange('date_to', e.target.value)}
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  )
}

const TICKET_FILTERS_CSS = `
  @keyframes slideDown {
    from { opacity: 0; transform: translateY(-10px); }
    to { opacity: 1; transform: translateY(0); }
  }

  .filters-container {
    margin-bottom: 24px;
  }

  .filters-toggle {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 8px 16px;
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 8px;
    color: rgba(255,255,255,0.7);
    font-size: 13px;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.2s;
  }

  .filters-toggle:hover {
    background: rgba(255,255,255,0.05);
    border-color: rgba(108,63,200,0.3);
  }

  .filters-toggle.has-filters {
    background: rgba(108,63,200,0.1);
    border-color: rgba(108,63,200,0.3);
    color: #A78BFA;
  }

  .filter-count {
    margin-left: 4px;
    padding: 0 6px;
    background: #6C3FC8;
    border-radius: 12px;
    color: #fff;
    font-size: 10px;
    font-weight: 700;
    line-height: 16px;
  }

  .filters-panel {
    margin-top: 12px;
    padding: 20px;
    background: #0C0918;
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 12px;
    animation: slideDown 0.3s ease both;
  }

  .filters-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 16px;
    padding-bottom: 12px;
    border-bottom: 1px solid rgba(255,255,255,0.05);
  }

  .filters-title {
    font-size: 14px;
    font-weight: 600;
    color: rgba(255,255,255,0.8);
  }

  .clear-filters {
    display: flex;
    align-items: center;
    gap: 4px;
    padding: 4px 10px;
    background: rgba(239,68,68,0.1);
    border: 1px solid rgba(239,68,68,0.15);
    border-radius: 6px;
    color: #F87171;
    font-size: 11px;
    cursor: pointer;
    transition: all 0.2s;
  }

  .clear-filters:hover {
    background: rgba(239,68,68,0.15);
  }

  .filters-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 16px;
    margin-bottom: 16px;
  }

  .filter-group {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .filter-label {
    font-size: 11px;
    font-weight: 600;
    color: rgba(255,255,255,0.5);
    letter-spacing: 0.03em;
    text-transform: uppercase;
  }

  .filter-select,
  .filter-input {
    width: 100%;
    padding: 8px 12px;
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 6px;
    color: #fff;
    font-size: 12px;
    transition: border-color 0.2s;
  }

  .filter-select:hover,
  .filter-input:hover {
    border-color: rgba(108,63,200,0.3);
  }

  .filter-select:focus,
  .filter-input:focus {
    outline: none;
    border-color: #6C3FC8;
  }

  .filter-select option {
    background: #0C0918;
    color: #fff;
  }

  .search-group {
    grid-column: span 2;
  }

  .filters-footer {
    margin-top: 16px;
    padding-top: 16px;
    border-top: 1px solid rgba(255,255,255,0.05);
  }

  .date-range {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .date-range input {
    flex: 1;
  }

  .date-range span {
    color: rgba(255,255,255,0.3);
    font-size: 14px;
  }

  @media (max-width: 768px) {
    .filters-grid {
      grid-template-columns: 1fr;
    }
    
    .search-group {
      grid-column: span 1;
    }
    
    .date-range {
      flex-direction: column;
    }
    
    .date-range span {
      display: none;
    }
  }
`