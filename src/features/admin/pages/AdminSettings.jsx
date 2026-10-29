import { useState, useEffect, useMemo } from 'react'
import { toast } from 'sonner'
import { useAdminSettings } from '../hooks/useAdmin'
import AdminToolbar from '../components/AdminToolbar'
import FormSelect from '../components/FormSelect'
import styles from './AdminSettings.module.css'

const GROUPS = [
  {
    id: 'platform',
    hue: 'Blue',
    title: 'Plateforme',
    description: 'Identité et paramètres globaux de l’application',
    keys: ['platform_name', 'platform_slogan', 'default_currency'],
  },
  {
    id: 'commissions',
    hue: 'Indigo',
    title: 'Commissions',
    description: 'Taux de commission prélevés et reversés',
    keys: [
      'taux_commission_plateforme_default',
      'video.commission.direct_percent',
      'video.commission.indirect_percent',
    ],
  },
  {
    id: 'withdrawals',
    hue: 'Teal',
    title: 'Retraits & conversion',
    description: 'Seuils de retrait et taux de conversion des points',
    keys: [
      'min_withdrawal_amount_usd',
      'withdrawal_delay_days',
      'conversion_rate_points_to_usd',
    ],
  },
  {
    id: 'payments',
    hue: 'Amber',
    title: 'Paiement & change',
    description: 'Taux de change et coûts des services annexes',
    keys: [
      'usd_to_xof_rate',
      'xof_to_usd_rate',
      'urgent_ticket_price_usd',
      'urgent_ticket_cost_points',
    ],
  },
  {
    id: 'crypto',
    hue: 'Cyan',
    title: 'Crypto AGC',
    description: 'Paramètres de la cryptomonnaie AfrignityCoin',
    keys: [
      'crypto.name',
      'crypto.symbol',
      'crypto.rate_points_to_coin',
      'display.currency_mode',
    ],
  },
  {
    id: 'videos',
    hue: 'Violet',
    title: 'Vidéos',
    description: 'Système de récompenses pour le visionnage de vidéos',
    keys: [
      'video.points.per_second',
      'video.min_watch_seconds',
      'video.max_points_per_video',
      'video.allow_multiple_watch_points',
      'video.points.permanent.fixed',
      'video.points.weekly.fixed',
      'video.points.product_presentation.fixed',
      'video.points.affiliate_marketing.fixed',
    ],
  },
]

function SettingRow({ setting, onSave }) {
  const original = setting.value ?? ''
  const [value, setValue] = useState(original)
  const [saving, setSaving] = useState(false)

  const dirty = String(value) !== String(original)

  useEffect(() => { setValue(original) }, [original])

  const reset = () => setValue(original)

  const save = async () => {
    setSaving(true)
    const r = await onSave(setting.key, String(value))
    setSaving(false)
    if (r?.data?.success) {
      toast.success(`${setting.key} mis à jour`)
    } else {
      toast.error(r?.data?.errors?.[0] || 'Erreur lors de la mise à jour')
    }
  }

  // Options du select — inclut la valeur actuelle si elle est hors liste
  const selectOptions = useMemo(() => {
    const base = Array.isArray(setting.options) ? setting.options : []
    if (!value || base.some(o => o.value === value)) return base
    return [{ value, label: `${value} (hors liste)` }, ...base]
  }, [setting.options, value])

  const hasSelect = Array.isArray(setting.options) && setting.options.length > 0

  const renderControl = () => {
    // ── 1. Select si options définies ──────────────────────
    if (hasSelect) {
      return (
        <FormSelect
          value={value}
          onChange={setValue}
          options={selectOptions}
          compact
        />
      )
    }

    // ── 2. Toggle pour boolean ─────────────────────────────
    if (setting.value_type === 'boolean') {
      const checked = value === 'true'
      return (
        <button
          type="button"
          role="switch"
          aria-checked={checked}
          onClick={() => setValue(checked ? 'false' : 'true')}
          className={`${styles.toggle} ${checked ? styles.toggleOn : ''}`}
        >
          <span className={styles.toggleKnob} />
        </button>
      )
    }

    // ── 3. Textarea pour JSON ──────────────────────────────
    if (setting.value_type === 'json') {
      return (
        <textarea
          value={value}
          onChange={e => setValue(e.target.value)}
          rows={3}
          className={styles.textarea}
          spellCheck={false}
        />
      )
    }

    // ── 4. Input numérique ou texte ────────────────────────
    const isNumeric = setting.value_type === 'integer' || setting.value_type === 'float'
    return (
      <input
        type={isNumeric ? 'number' : 'text'}
        step={setting.value_type === 'integer' ? '1' : setting.value_type === 'float' ? 'any' : undefined}
        value={value}
        onChange={e => setValue(e.target.value)}
        className={styles.input}
      />
    )
  }

  return (
    <div className={`${styles.row} ${dirty ? styles.rowDirty : ''}`}>
      <div className={styles.rowMeta}>
        <div className={styles.rowLabel}>{setting.description || setting.key}</div>
        <code className={styles.rowKey}>
          {setting.key}
          {hasSelect && <span className={styles.rowKeyBadge}>enum</span>}
        </code>
      </div>

      <div className={styles.rowControl}>{renderControl()}</div>

      <div className={styles.rowActions}>
        {dirty && (
          <>
            <button
              type="button"
              className={styles.btnGhost}
              onClick={reset}
              disabled={saving}
            >
              Annuler
            </button>
            <button
              type="button"
              className={styles.btnSave}
              onClick={save}
              disabled={saving}
            >
              {saving ? <span className={styles.spinner} /> : 'Enregistrer'}
            </button>
          </>
        )}
      </div>
    </div>
  )
}

export default function AdminSettings() {
  const { data: settings, loading, error, update } = useAdminSettings()
  const [search, setSearch] = useState('')

  const filtered = useMemo(() => {
    if (!settings) return []
    const q = search.trim().toLowerCase()
    if (!q) return settings
    return settings.filter(s =>
      (s.key || '').toLowerCase().includes(q) ||
      (s.description || '').toLowerCase().includes(q)
    )
  }, [settings, search])

  const grouped = useMemo(() => {
    if (!filtered.length) return []
    const byKey = Object.fromEntries(filtered.map(s => [s.key, s]))
    const usedKeys = new Set()

    const groups = GROUPS
      .map(g => {
        const items = g.keys
          .map(k => {
            if (byKey[k]) {
              usedKeys.add(k)
              return byKey[k]
            }
            return null
          })
          .filter(Boolean)
        return { ...g, items }
      })
      .filter(g => g.items.length > 0)

    const others = filtered.filter(s => !usedKeys.has(s.key))
    if (others.length > 0) {
      groups.push({
        id: 'others',
        hue: 'Gray',
        title: 'Autres',
        description: 'Paramètres divers',
        items: others,
      })
    }

    return groups
  }, [filtered])

  return (
    <div className={styles.page}>
      <header className={styles.pageHeader}>
        <h1 className={styles.title}>Paramètres</h1>
        <p className={styles.subtitle}>Configuration globale de la plateforme</p>
      </header>

      <AdminToolbar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Rechercher un paramètre…"
      />

      {loading && (
        <div className={styles.skeletonList}>
          {[0, 1, 2].map(i => <div key={i} className={styles.skeletonGroup} />)}
        </div>
      )}
      {error && <div className={styles.stateError}>{error}</div>}

      {!loading && !error && grouped.length === 0 && (
        <div className={styles.state}>
          {search ? 'Aucun paramètre ne correspond à cette recherche.' : 'Aucun paramètre configuré.'}
        </div>
      )}

      {!loading && grouped.map(g => (
        <section key={g.id} className={styles.group}>
          <header className={`${styles.groupHeader} ${styles[`hue${g.hue}`] || ''}`}>
            <h2 className={styles.groupTitle}>{g.title}</h2>
            <p className={styles.groupDesc}>{g.description}</p>
          </header>
          <div className={styles.groupBody}>
            {g.items.map(s => (
              <SettingRow key={s.key} setting={s} onSave={update} />
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}