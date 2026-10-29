import { useEffect, useMemo, useState } from 'react'
import { Search, X } from 'lucide-react'
import FormSelect from './FormSelect'
import styles from './AdminToolbar.module.css'

const SENTINEL = '__all__'

function useDebounced(value, delay = 300) {
    const [debounced, setDebounced] = useState(value)
    useEffect(() => {
        const t = setTimeout(() => setDebounced(value), delay)
        return () => clearTimeout(t)
    }, [value, delay])
    return debounced
}

export default function AdminToolbar({
    search, onSearchChange, searchPlaceholder = 'Rechercher…',
    filters = [],
}) {
    const [localSearch, setLocalSearch] = useState(search || '')
    const debounced = useDebounced(localSearch, 300)

    useEffect(() => { setLocalSearch(search || '') }, [search])

    useEffect(() => {
        if (debounced !== search) onSearchChange(debounced)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [debounced])

    // Transforme les filtres : 'Tous les X' → placeholder court + sentinel
    const transformedFilters = useMemo(() => {
        return filters.map(f => {
            // Premier option est considéré comme "tous" si sa valeur est ''
            const allOption = f.options.find(o => o.value === '' || o.value == null)
            const restOptions = f.options.filter(o => o.value !== '' && o.value != null)

            return {
                key: f.key,
                // Le label du filtre quand rien n'est sélectionné = nom court fourni
                label: f.label,
                options: [
                    { value: SENTINEL, label: f.label },
                    ...restOptions.map(o => ({ ...o, value: o.value })),
                ],
                value: f.value === '' || f.value == null ? SENTINEL : f.value,
                onChange: (v) => f.onChange(v === SENTINEL ? '' : v),
            }
        })
    }, [filters])

    return (
        <div className={styles.bar}>
            <div className={styles.searchWrap}>
                <Search size={15} strokeWidth={2} className={styles.searchIcon} />
                <input
                    type="text"
                    value={localSearch}
                    onChange={e => setLocalSearch(e.target.value)}
                    placeholder={searchPlaceholder}
                    className={styles.searchInput}
                />
                {localSearch && (
                    <button
                        type="button"
                        onClick={() => setLocalSearch('')}
                        className={styles.searchClear}
                        aria-label="Effacer la recherche"
                    >
                        <X size={13} strokeWidth={2.2} />
                    </button>
                )}
            </div>

            {transformedFilters.map(f => (
                <div key={f.key} className={styles.filterWrap}>
                    <FormSelect
                        value={f.value}
                        onChange={f.onChange}
                        options={f.options}
                        placeholder={f.label}
                        compact
                    />
                </div>
            ))}
        </div>
    )
}