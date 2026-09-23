import { useMemo } from 'react'

export default function CategorySelector({ categories, value, onChange, disabled }) {
  // Trouve la catégorie de niveau 2 correspondante
  const selectedChild = useMemo(() => {
    for (const parent of categories) {
      const child = parent.children?.find((c) => c.id === value)
      if (child) return { parent, child }
    }
    return null
  }, [categories, value])

  const parentId = selectedChild?.parent?.id || ''
  const childId = selectedChild?.child?.id || ''

  const children = useMemo(() => {
    const parent = categories.find((c) => c.id === parentId)
    return parent?.children || []
  }, [categories, parentId])

  function handleParentChange(e) {
    const newParentId = e.target.value
    if (!newParentId) {
      onChange(null)
      return
    }
    const parent = categories.find((c) => c.id === newParentId)
    const firstChild = parent?.children?.[0]
    onChange(firstChild?.id || null)
  }

  function handleChildChange(e) {
    onChange(e.target.value || null)
  }

  return (
    <div style={styles.wrap}>
      <label style={styles.label}>
        Famille
        <select
          value={parentId}
          onChange={handleParentChange}
          disabled={disabled}
          style={styles.select}
        >
          <option value="">— Choisir une famille —</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.nom}</option>
          ))}
        </select>
      </label>

      <label style={styles.label}>
        Catégorie *
        <select
          value={childId}
          onChange={handleChildChange}
          disabled={disabled || !parentId}
          style={styles.select}
        >
          <option value="">— Choisir une catégorie —</option>
          {children.map((c) => (
            <option key={c.id} value={c.id}>{c.nom}</option>
          ))}
        </select>
      </label>
    </div>
  )
}

const styles = {
  wrap: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 },
  label: { display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13, fontWeight: 600, color: '#374151' },
  select: { padding: '10px 12px', fontSize: 14, border: '1px solid #D1D5DB', borderRadius: 8, background: '#fff', color: '#111827', fontFamily: 'inherit', outline: 'none', cursor: 'pointer' },
}