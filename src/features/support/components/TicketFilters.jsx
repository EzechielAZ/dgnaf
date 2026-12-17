import { useEffect, useRef, useState } from 'react'
import { statusLabel } from '../utils/status'
import CustomSelect from './CustomSelect'
import s from '../styles/support.module.css'

export default function TicketFilters({ filters = {}, onChange, statuses = [], categories = [] }) {
  const [search, setSearch] = useState(filters.search || '')
  const first = useRef(true)

  // Recherche avec debounce pour éviter une requête à chaque frappe
  useEffect(() => {
    if (first.current) { first.current = false; return }
    const t = setTimeout(() => onChange({ ...filters, search: search.trim() || undefined }), 300)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search])

  const set = (patch) => onChange({ ...filters, ...patch })

  return (
    <div className={s.filters}>
      <div className={s.filterRow}>
        <label className={s.search}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
          <input
            className={s.input}
            type="search"
            placeholder="Rechercher un ticket"
            value={search}
            onChange={e => setSearch(e.target.value)}
            aria-label="Rechercher un ticket"
          />
        </label>
        {categories.length > 0 && (
          <CustomSelect
            ariaLabel="Catégorie"
            value={filters.category_id || ''}
            onChange={v => set({ category_id: v || undefined })}
            options={[{ value: '', label: 'Catégories' }, ...categories.map(c => ({ value: c.id, label: c.nom }))]}
          />
        )}
      </div>

      {statuses.length > 0 && (
        <div className={s.chips} role="tablist" aria-label="Statut">
          <button type="button" role="tab" aria-selected={!filters.status_id}
            className={`${s.chip} ${!filters.status_id ? s.chipActive : ''}`}
            onClick={() => set({ status_id: undefined })}>Tous</button>
          {statuses.map(st => (
            <button key={st.id} type="button" role="tab" aria-selected={filters.status_id === st.id}
              className={`${s.chip} ${filters.status_id === st.id ? s.chipActive : ''}`}
              onClick={() => set({ status_id: st.id })}>{statusLabel(st)}</button>
          ))}
        </div>
      )}
    </div>
  )
}
