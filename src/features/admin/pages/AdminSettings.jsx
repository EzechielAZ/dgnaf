import { useState, useEffect, useMemo } from 'react'
import { toast } from 'sonner'
import { useAdminSettings } from '../hooks/useAdmin'
import AdminToolbar from '../components/AdminToolbar'
import FormSelect from '../components/FormSelect'
import CommissionRatesEditor from '../components/CommissionRatesEditor'
import styles from './AdminSettings.module.css'

/* ─────────────────────────────────────────────────────────────
   Configuration de l'interface
   ───────────────────────────────────────────────────────────── */

const KEY_MAX = 'ambassador.commission.max_levels'
const KEY_RATES = 'ambassador.commission.rates'

const GROUPS = [
  {
    id: 'platform',
    hue: 'Blue',
    title: 'Plateforme',
    description: 'Identité et paramètres globaux de l’application.',
    keys: ['platform_name', 'platform_slogan', 'default_currency'],
  },
  {
    id: 'commissions',
    hue: 'Indigo',
    title: 'Commissions',
    description: 'Ce que prélève la plateforme et ce qui est reversé aux parrains.',
    keys: [
      'taux_commission_plateforme_default',
      'video.commission.direct_percent',
      'video.commission.indirect_percent',
    ],
  },
  {
    id: 'ambassadors',
    hue: 'Amber',
    title: 'Ambassadeurs',
    description: 'Rémunération du réseau : qui touche, sur combien de niveaux, et à quel taux.',
    keys: [KEY_MAX, 'ambassador.commission.mode', KEY_RATES],
  },
  {
    id: 'withdrawals',
    hue: 'Teal',
    title: 'Retraits',
    description: 'Seuils de retrait et conversion des points en argent réel.',
    keys: [
      'min_withdrawal_amount_usd',
      'withdrawal_delay_days',
      'conversion_rate_points_to_usd',
    ],
  },
  {
    id: 'payments',
    hue: 'Orange',
    title: 'Paiement & change',
    description: 'Taux de change et prix des services annexes.',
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
    description: 'Paramètres de l’AfrignityCoin, l’unité de compte interne.',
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
    description: 'Récompenses gagnées en regardant du contenu.',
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
  {
    id: 'sequence',
    hue: 'Pink',
    title: 'Parcours vidéo',
    description: 'Déblocage progressif des vidéos, étape par étape.',
    keys: [
      'video.sequence.enabled',
      'video.sequence.catchup_mode',
      'video.sequence.default_unlock_hours',
      'video.sequence.grandfather_before',
    ],
  },
]

/* Libellés humains, aide contextuelle et unités. Fallback : description / clé. */
const META = {
  platform_name: { label: 'Nom de la plateforme', hint: 'Affiché sur les pages publiques, les emails et le tableau de bord.' },
  platform_slogan: { label: 'Slogan', hint: 'Phrase d’accroche de la plateforme.' },
  default_currency: { label: 'Devise par défaut', hint: 'Devise de référence pour les nouvelles commandes et les wallets FIAT.' },

  taux_commission_plateforme_default: { label: 'Commission de la plateforme', hint: 'Part prélevée sur chaque vente. Exemple : 0.10 = 10 %.' },
  'video.commission.direct_percent': { label: 'Parrain direct (niveau 1)', unit: '%', hint: 'Part des points vidéo gagnés reversée au parrain direct.' },
  'video.commission.indirect_percent': { label: 'Parrain indirect (niveau 2)', unit: '%', hint: 'Part des points vidéo gagnés reversée au parrain indirect.' },

  [KEY_MAX]: { label: 'Profondeur du réseau', unit: 'niveaux', hint: 'Nombre de niveaux rémunérés. La grille des taux s’ajuste automatiquement.' },
  'ambassador.commission.mode': { label: 'Qui touche les commissions ?' },
  [KEY_RATES]: { label: 'Taux par niveau', hint: 'Pourcentage reversé à chaque niveau de profondeur.' },

  min_withdrawal_amount_usd: { label: 'Retrait minimum', unit: 'USD', hint: 'En dessous de ce solde, le bouton « Retirer » est bloqué.' },
  withdrawal_delay_days: { label: 'Délai avant premier retrait', unit: 'jours', hint: 'Période de sécurité anti-fraude appliquée aux nouveaux comptes.' },
  conversion_rate_points_to_usd: { label: 'Conversion points → USD', hint: 'Taux de change interne entre les points et les dollars.' },

  usd_to_xof_rate: { label: 'Taux USD → XOF', hint: 'Mis à jour automatiquement par le service de change.' },
  xof_to_usd_rate: { label: 'Taux XOF → USD', hint: 'Mis à jour automatiquement par le service de change.' },
  urgent_ticket_price_usd: { label: 'Ticket urgent — prix', unit: 'USD', hint: 'Prix pour passer un ticket de support en « Urgent ».' },
  urgent_ticket_cost_points: { label: 'Ticket urgent — coût en points', unit: 'pts', hint: 'Équivalent pour ceux qui paient avec leurs récompenses.' },

  'crypto.name': { label: 'Nom de la monnaie' },
  'crypto.symbol': { label: 'Symbole' },
  'crypto.rate_points_to_coin': { label: 'Conversion points → AGC', hint: 'Combien d’AGC vaut un point gagné.' },
  'display.currency_mode': { label: 'Devise d’affichage', hint: 'Format utilisé sur la page Gains et dans le Wallet.' },

  'video.points.per_second': { label: 'Points par seconde', unit: 'pts/s', hint: 'Points gagnés pour chaque seconde de vidéo regardée.' },
  'video.min_watch_seconds': { label: 'Visionnage minimum', unit: 's', hint: 'Durée à regarder avant que les points soient crédités (anti-triche).' },
  'video.max_points_per_video': { label: 'Plafond par vidéo', unit: 'pts', hint: 'Maximum de points gagnables sur une seule vidéo.' },
  'video.allow_multiple_watch_points': { label: 'Gains répétés', hint: 'Permet de regagner des points en revoyant une vidéo (blocage de 24 h).' },
  'video.points.permanent.fixed': { label: 'Forfait — vidéo permanente', unit: 'pts', hint: 'Points fixes, sans calcul à la seconde.' },
  'video.points.weekly.fixed': { label: 'Forfait — vidéo hebdomadaire', unit: 'pts' },
  'video.points.product_presentation.fixed': { label: 'Forfait — présentation produit', unit: 'pts' },
  'video.points.affiliate_marketing.fixed': { label: 'Forfait — marketing d’affiliation', unit: 'pts' },

  'video.sequence.enabled': { label: 'Parcours séquentiel', hint: 'Interrupteur principal. Désactivé : toutes les vidéos sont accessibles librement.' },
  'video.sequence.catchup_mode': { label: 'Gestion du retard' },
  'video.sequence.default_unlock_hours': { label: 'Délai entre deux vidéos', unit: 'h', hint: '24 h = 1 jour, 168 h = 1 semaine. Modifiable vidéo par vidéo.' },
  'video.sequence.grandfather_before': { label: 'Date de clémence', hint: 'Les inscrits avant cette date voient tout le parcours débloqué.' },
}

/* Explication affichée sous une liste déroulante, selon l'option choisie. */
const OPTION_HINTS = {
  'ambassador.commission.mode': {
    strict: 'Seul l’ambassadeur en haut de la chaîne touche tous les niveaux ; les utilisateurs simples en touchent 2.',
    contagious: 'Dès qu’un ambassadeur est présent, tous ceux en dessous débloquent tous les niveaux.',
    role_based: 'Chacun gagne selon son propre grade (ambassadeur ou utilisateur simple).',
  },
  'video.sequence.catchup_mode': {
    strict: 'Il faut attendre le délai après chaque vidéo regardée.',
    cascade_ordered: 'Recommandé. En cas de retard, les vidéos s’ouvrent à la suite et se regardent dans l’ordre.',
    cascade_unlimited: 'Toutes les vidéos dont le délai est écoulé s’ouvrent d’un coup, sans ordre imposé.',
  },
}

/* ─────────────────────────────────────────────────────────────
   Utilitaires
   ───────────────────────────────────────────────────────────── */

const cx = (...c) => c.filter(Boolean).join(' ')
const toStr = v => (v === null || v === undefined ? '' : String(v))
const isNumericType = t => t === 'integer' || t === 'float'

function normalizeJson(v) {
  try { return JSON.stringify(JSON.parse(v)) } catch { return toStr(v) }
}

function isSame(setting, a, b) {
  const t = setting?.value_type
  if (t === 'json') return normalizeJson(a) === normalizeJson(b)
  if (isNumericType(t) && toStr(a).trim() !== '' && toStr(b).trim() !== '') {
    return Number(a) === Number(b)
  }
  return toStr(a) === toStr(b)
}

function validate(setting, value) {
  const v = toStr(value).trim()
  const t = setting?.value_type
  if (isNumericType(t)) {
    if (v === '') return 'Une valeur est requise.'
    const n = Number(v)
    if (Number.isNaN(n)) return 'Nombre invalide.'
    if (t === 'integer' && !Number.isInteger(n)) return 'Un nombre entier est attendu.'
    if (n < 0) return 'La valeur ne peut pas être négative.'
  }
  if (t === 'json') {
    try { JSON.parse(v || '{}') } catch { return 'Format JSON invalide.' }
  }
  return null
}

/* Redimensionne la grille des taux ; réutilise l'original si un niveau réapparaît. */
function resizeRates(current, original, newMax) {
  const parse = s => { try { return JSON.parse(s || '{}') || {} } catch { return null } }
  const cur = parse(current)
  if (cur === null) return null
  const orig = parse(original) || {}
  const next = {}
  for (let i = 1; i <= newMax; i++) {
    next[i] = Number(cur[i] ?? orig[i]) || 0
  }
  return JSON.stringify(next)
}

/* ─────────────────────────────────────────────────────────────
   Ligne de paramètre
   ───────────────────────────────────────────────────────────── */

function SettingRow({ setting, value, dirty, error, maxLevels, onChange, onReset }) {
  const meta = META[setting.key] || {}
  const label = meta.label || setting.description || setting.key
  const hint = meta.hint
  const unit = meta.unit
  const id = `setting-${setting.key.replace(/[^a-z0-9]/gi, '-')}`

  const isRates = setting.key === KEY_RATES
  const isDate = setting.key === 'video.sequence.grandfather_before'
  const isBoolean = setting.value_type === 'boolean'
  const isJson = setting.value_type === 'json' && !isRates
  const hasSelect = Array.isArray(setting.options) && setting.options.length > 0
  const wide = isRates || isJson

  const selectOptions = useMemo(() => {
    const base = Array.isArray(setting.options) ? setting.options : []
    if (!value || base.some(o => o.value === value)) return base
    return [{ value, label: `${value} (hors liste)` }, ...base]
  }, [setting.options, value])

  const optionHint = OPTION_HINTS[setting.key]?.[value]

  const renderControl = () => {
    if (isRates) {
      return <CommissionRatesEditor value={value} onChange={onChange} maxLevels={maxLevels} />
    }

    if (hasSelect) {
      return (
        <FormSelect value={value} onChange={onChange} options={selectOptions} compact />
      )
    }

    if (isBoolean) {
      const checked = value === 'true'
      return (
        <button
          id={id}
          type="button"
          role="switch"
          aria-checked={checked}
          aria-label={label}
          onClick={() => onChange(checked ? 'false' : 'true')}
          className={cx(styles.toggle, checked && styles.toggleOn)}
        >
          <span className={styles.toggleKnob} />
        </button>
      )
    }

    if (isJson) {
      return (
        <textarea
          id={id}
          value={value}
          onChange={e => onChange(e.target.value)}
          rows={4}
          className={styles.textarea}
          spellCheck={false}
        />
      )
    }

    if (isDate) {
      return (
        <input
          id={id}
          type="date"
          value={toStr(value).slice(0, 10)}
          onChange={e => onChange(e.target.value)}
          className={styles.input}
        />
      )
    }

    const numeric = isNumericType(setting.value_type)
    return (
      <div className={styles.inputWrap}>
        <input
          id={id}
          type={numeric ? 'number' : 'text'}
          inputMode={numeric ? 'decimal' : undefined}
          min={numeric ? 0 : undefined}
          step={setting.value_type === 'integer' ? '1' : numeric ? 'any' : undefined}
          value={value}
          onChange={e => onChange(e.target.value)}
          aria-invalid={error ? 'true' : undefined}
          className={cx(styles.input, unit && styles.inputHasUnit, error && styles.inputError)}
        />
        {unit && <span className={styles.unit}>{unit}</span>}
      </div>
    )
  }

  return (
    <div
      className={cx(
        styles.row,
        dirty && styles.rowDirty,
        wide && styles.rowWide,
        isBoolean && styles.rowToggle,
      )}
    >
      <div className={styles.rowText}>
        <div className={styles.rowLabelLine}>
          <label className={styles.rowLabel} htmlFor={id}>{label}</label>
          {dirty && <span className={styles.dirtyBadge}>Modifié</span>}
        </div>
        {hint && <p className={styles.rowHint}>{hint}</p>}
        <code className={styles.rowKey}>{setting.key}</code>
      </div>

      <div className={styles.rowControl}>
        {renderControl()}
        {optionHint && <p className={styles.optionHint}>{optionHint}</p>}
        {error && <p className={styles.rowError} role="alert">{error}</p>}
        {dirty && !isBoolean && (
          <button type="button" className={styles.resetLink} onClick={onReset}>
            Rétablir la valeur d’origine
          </button>
        )}
      </div>
    </div>
  )
}

/* ─────────────────────────────────────────────────────────────
   Page
   ───────────────────────────────────────────────────────────── */

export default function AdminSettings() {
  const { data: settings, loading, error, update, reload } = useAdminSettings()
  const [search, setSearch] = useState('')
  const [drafts, setDrafts] = useState({})   // { key: valeur modifiée non enregistrée }
  const [activeId, setActiveId] = useState(null)
  const [saving, setSaving] = useState(false)

  const list = useMemo(() => settings || [], [settings])
  const byKey = useMemo(() => Object.fromEntries(list.map(s => [s.key, s])), [list])

  const getValue = key => (key in drafts ? drafts[key] : toStr(byKey[key]?.value))

  /* ── Modification d'un brouillon (avec synchro max_levels → taux) ── */
  const setDraft = (key, raw) => {
    setDrafts(prev => {
      const next = { ...prev }
      const apply = (k, v) => {
        if (isSame(byKey[k], v, byKey[k]?.value)) delete next[k]
        else next[k] = v
      }
      apply(key, raw)

      if (key === KEY_MAX && byKey[KEY_RATES]) {
        const n = parseInt(raw, 10)
        if (!Number.isNaN(n) && n >= 0) {
          const current = KEY_RATES in prev ? prev[KEY_RATES] : byKey[KEY_RATES].value
          const resized = resizeRates(current, byKey[KEY_RATES].value, n)
          if (resized) apply(KEY_RATES, resized)
        }
      }
      return next
    })
  }

  const resetDraft = key => setDrafts(prev => {
    const next = { ...prev }
    delete next[key]
    return next
  })

  const dirtyKeys = Object.keys(drafts)
  const errors = useMemo(() => {
    const out = {}
    for (const k of Object.keys(drafts)) {
      const msg = byKey[k] ? validate(byKey[k], drafts[k]) : null
      if (msg) out[k] = msg
    }
    return out
  }, [drafts, byKey])
  const hasErrors = Object.keys(errors).length > 0

  /* ── Avertissement avant de quitter avec des modifications ── */
  useEffect(() => {
    if (!dirtyKeys.length) return undefined
    const handler = e => { e.preventDefault(); e.returnValue = '' }
    window.addEventListener('beforeunload', handler)
    return () => window.removeEventListener('beforeunload', handler)
  }, [dirtyKeys.length])

  /* ── Enregistrement groupé ── */
  const saveAll = async () => {
    if (!dirtyKeys.length || hasErrors || saving) return
    setSaving(true)
    const saved = []
    const failed = []

    for (const key of dirtyKeys) {
      try {
        const r = await update(key, toStr(drafts[key]))
        if (r?.data?.success) saved.push(key)
        else failed.push({ key, msg: r?.data?.errors?.[0] })
      } catch {
        failed.push({ key })
      }
    }

    setDrafts(prev => {
      const next = { ...prev }
      saved.forEach(k => delete next[k])
      return next
    })
    setSaving(false)

    if (saved.length) {
      toast.success(saved.length === 1 ? 'Paramètre enregistré' : `${saved.length} paramètres enregistrés`)
      reload?.()
    }
    if (failed.length) {
      toast.error(failed[0].msg || `Échec de l’enregistrement (${failed.map(f => f.key).join(', ')})`)
    }
  }

  /* ── Groupes disponibles ── */
  const groups = useMemo(() => {
    const used = new Set()
    const out = GROUPS
      .map(g => {
        const items = g.keys.map(k => byKey[k]).filter(Boolean)
        items.forEach(s => used.add(s.key))
        return { ...g, items }
      })
      .filter(g => g.items.length > 0)

    const others = list.filter(s => !used.has(s.key))
    if (others.length) {
      out.push({
        id: 'others',
        hue: 'Gray',
        title: 'Autres',
        description: 'Paramètres divers.',
        items: others,
      })
    }
    return out
  }, [byKey, list])

  const activeGroup = groups.find(g => g.id === activeId) || groups[0]
  const q = search.trim().toLowerCase()

  const shownGroups = useMemo(() => {
    if (!q) return activeGroup ? [activeGroup] : []
    return groups
      .map(g => ({
        ...g,
        items: g.items.filter(s => {
          const m = META[s.key] || {}
          return [s.key, s.description, m.label, m.hint]
            .filter(Boolean)
            .some(t => t.toLowerCase().includes(q))
        }),
      }))
      .filter(g => g.items.length > 0)
  }, [q, groups, activeGroup])

  const resultCount = q ? shownGroups.reduce((n, g) => n + g.items.length, 0) : 0
  const dirtyIn = g => g.items.filter(s => s.key in drafts).length

  const maxLevels = (() => {
    const n = parseInt(getValue(KEY_MAX), 10)
    return Number.isNaN(n) ? 5 : Math.max(0, Math.min(n, 20))
  })()

  const selectGroup = id => {
    setActiveId(id)
    if (search) setSearch('')
  }

  return (
    <div className={styles.page}>
      <header className={styles.pageHeader}>
        <h1 className={styles.title}>Paramètres</h1>
        <p className={styles.subtitle}>
          Configuration globale de la plateforme. Les changements s’appliquent immédiatement après enregistrement.
        </p>
      </header>

      <AdminToolbar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Rechercher un paramètre…"
      />

      {loading && (
        <div className={styles.skeletonLayout}>
          <div className={styles.skeletonNav} />
          <div className={styles.skeletonGroup} />
        </div>
      )}

      {error && <div className={styles.stateError}>{error}</div>}

      {!loading && !error && groups.length === 0 && (
        <div className={styles.state}>Aucun paramètre configuré.</div>
      )}

      {!loading && !error && groups.length > 0 && (
        <div className={styles.layout}>
          <nav className={styles.nav} role="tablist" aria-label="Catégories de paramètres">
            {groups.map(g => {
              const active = !q && g.id === activeGroup?.id
              const count = dirtyIn(g)
              return (
                <button
                  key={g.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => selectGroup(g.id)}
                  className={cx(styles.navItem, styles[`hue${g.hue}`], active && styles.navActive)}
                >
                  <span className={styles.navDot} />
                  <span className={styles.navTitle}>{g.title}</span>
                  {count > 0 && <span className={styles.navCount}>{count}</span>}
                </button>
              )
            })}
          </nav>

          <div className={styles.content}>
            {q && (
              <p className={styles.resultInfo} aria-live="polite">
                {resultCount > 0
                  ? `${resultCount} résultat${resultCount > 1 ? 's' : ''} pour « ${search.trim()} »`
                  : `Aucun paramètre ne correspond à « ${search.trim()} ».`}
              </p>
            )}

            {shownGroups.map(g => (
              <section key={g.id} className={cx(styles.group, styles[`hue${g.hue}`])}>
                <header className={styles.groupHeader}>
                  <span className={styles.groupDot} />
                  <div>
                    <h2 className={styles.groupTitle}>{g.title}</h2>
                    <p className={styles.groupDesc}>{g.description}</p>
                  </div>
                </header>
                <div className={styles.groupBody}>
                  {g.items.map(s => (
                    <SettingRow
                      key={s.key}
                      setting={s}
                      value={getValue(s.key)}
                      dirty={s.key in drafts}
                      error={errors[s.key]}
                      maxLevels={maxLevels}
                      onChange={v => setDraft(s.key, v)}
                      onReset={() => resetDraft(s.key)}
                    />
                  ))}
                </div>
              </section>
            ))}
          </div>
        </div>
      )}

      {dirtyKeys.length > 0 && (
        <div className={styles.saveBar} role="region" aria-live="polite" aria-label="Modifications en attente">
          <div className={styles.saveInfo}>
            <strong>
              {dirtyKeys.length} modification{dirtyKeys.length > 1 ? 's' : ''}
            </strong>
            <span className={hasErrors ? styles.saveWarn : undefined}>
              {hasErrors ? 'Corrigez les champs en erreur' : 'non enregistrée' + (dirtyKeys.length > 1 ? 's' : '')}
            </span>
          </div>
          <div className={styles.saveActions}>
            <button
              type="button"
              className={styles.btnGhost}
              onClick={() => setDrafts({})}
              disabled={saving}
            >
              Annuler
            </button>
            <button
              type="button"
              className={styles.btnSave}
              onClick={saveAll}
              disabled={saving || hasErrors}
            >
              {saving ? <span className={styles.spinner} /> : 'Enregistrer'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}