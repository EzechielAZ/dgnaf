const fmt = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 })

export default function ProductTable({ items, loading, onEdit, onDelete }) {
  if (loading) {
    return <div style={styles.wrap}><p style={styles.state}>Chargement…</p></div>
  }

  if (!items.length) {
    return (
      <div style={styles.wrap}>
        <p style={styles.state}>
          Aucun produit pour le moment. Clique sur <strong>Ajouter un produit</strong> pour commencer.
        </p>
      </div>
    )
  }

  return (
    <div style={styles.wrap}>
      <table style={styles.table}>
        <thead>
          <tr>
            <th style={styles.th}>Produit</th>
            <th style={styles.th}>Catégorie</th>
            <th style={{ ...styles.th, ...styles.thRight }}>Prix</th>
            <th style={{ ...styles.th, ...styles.thRight }}>Stock</th>
            <th style={styles.th}>Statut</th>
            <th style={{ ...styles.th, ...styles.thRight }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {items.map((p) => (
            <tr key={p.id} style={styles.tr}>
              <td style={styles.td}>
                <div style={styles.productCell}>
                  {p.image_principale ? (
                    <img src={p.image_principale} alt="" style={styles.thumb} />
                  ) : (
                    <div style={styles.thumbPlaceholder} />
                  )}
                  <div style={styles.productText}>
                    <span style={styles.productName}>{p.nom}</span>
                    <span style={styles.productSku}>SKU : {p.sku || '—'}</span>
                  </div>
                </div>
              </td>
              <td style={styles.td}>
                <span style={styles.catLabel}>{p.categorie_nom || '—'}</span>
              </td>
              <td style={{ ...styles.td, textAlign: 'right', fontWeight: 700 }}>
                {fmt.format(Math.round(p.prix_vente))} F
              </td>
              <td style={{ ...styles.td, textAlign: 'right' }}>
                {p.is_digital ? '∞' : fmt.format(p.stock)}
              </td>
              <td style={styles.td}>
                <span style={p.statut === 'actif' ? styles.badgeActive : styles.badgeInactive}>
                  {p.statut === 'actif' ? 'Actif' : 'Inactif'}
                </span>
              </td>
              <td style={{ ...styles.td, textAlign: 'right' }}>
                <button type="button" onClick={() => onEdit(p.id)} style={styles.btnEdit}>
                  Éditer
                </button>
                <button type="button" onClick={() => onDelete(p)} style={styles.btnDelete}>
                  Supprimer
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

const styles = {
  wrap: { background: '#fff', border: '1px solid #E5E7EB', borderRadius: 12, overflow: 'hidden' },
  state: { padding: 40, textAlign: 'center', fontSize: 13.5, color: '#6B7280', margin: 0 },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { textAlign: 'left', padding: '12px 16px', fontSize: 11.5, fontWeight: 700, letterSpacing: '0.04em', textTransform: 'uppercase', color: '#6B7280', background: '#F9FAFB', borderBottom: '1px solid #E5E7EB' },
  thRight: { textAlign: 'right' },
  tr: { borderBottom: '1px solid #F3F4F6' },
  td: { padding: '14px 16px', fontSize: 13.5, color: '#111827', verticalAlign: 'middle' },
  productCell: { display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 },
  thumb: { width: 42, height: 42, borderRadius: 8, objectFit: 'cover', border: '1px solid #E5E7EB', flexShrink: 0 },
  thumbPlaceholder: { width: 42, height: 42, borderRadius: 8, background: '#F3F4F6', flexShrink: 0 },
  productText: { display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 },
  productName: { fontSize: 13.5, fontWeight: 600, color: '#111827', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  productSku: { fontSize: 11, color: '#9CA3AF', fontFamily: 'monospace' },
  catLabel: { fontSize: 12.5, color: '#6B7280' },
  badgeActive: { display: 'inline-block', padding: '3px 8px', background: '#DCFCE7', color: '#166534', borderRadius: 6, fontSize: 11, fontWeight: 700 },
  badgeInactive: { display: 'inline-block', padding: '3px 8px', background: '#F3F4F6', color: '#6B7280', borderRadius: 6, fontSize: 11, fontWeight: 700 },
  btnEdit: { padding: '7px 12px', marginRight: 6, background: '#EDE9FE', color: '#7C4DEA', border: '1px solid #DDD6FE', borderRadius: 7, fontSize: 12, fontWeight: 700, cursor: 'pointer' },
  btnDelete: { padding: '7px 12px', background: '#FEF2F2', color: '#B91C1C', border: '1px solid #FCA5A5', borderRadius: 7, fontSize: 12, fontWeight: 700, cursor: 'pointer' },
}