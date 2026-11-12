import { useEffect, useMemo, useState } from 'react'
import styles from './CommissionRatesEditor.module.css'

function parseRates(value) {
  try {
    const obj = JSON.parse(value || '{}')
    return obj && typeof obj === 'object' ? obj : {}
  } catch {
    return {}
  }
}

/**
 * Éditeur visuel des taux de commission par niveau.
 * - value    : chaîne JSON, ex. '{"1":10,"2":5}'
 * - onChange : reçoit la nouvelle chaîne JSON (limitée à maxLevels niveaux)
 */
export default function CommissionRatesEditor({ value, onChange, maxLevels = 5 }) {
  const levels = Math.max(0, Math.min(Number(maxLevels) || 0, 20))
  const rates = useMemo(() => parseRates(value), [value])

  // Saisie brute par niveau : permet de taper « 0. » ou « 2.5 » sans être coupé
  const [typed, setTyped] = useState({})

  // Si la valeur change de l'extérieur (rétablir, resynchro), on abandonne la saisie obsolète
  useEffect(() => {
    setTyped(prev => {
      const next = {}
      for (const [lvl, raw] of Object.entries(prev)) {
        if ((parseFloat(raw) || 0) === (Number(rates[lvl]) || 0)) next[lvl] = raw
      }
      return next
    })
  }, [rates])

  const handleChange = (level, raw) => {
    setTyped(prev => ({ ...prev, [level]: raw }))
    const parsed = Math.max(0, parseFloat(raw) || 0)
    const next = {}
    for (let i = 1; i <= levels; i++) {
      next[i] = i === level ? parsed : Number(rates[i]) || 0
    }
    onChange(JSON.stringify(next))
  }

  const handleBlur = level => {
    setTyped(prev => {
      const next = { ...prev }
      delete next[level]
      return next
    })
  }

  const total = useMemo(() => {
    let sum = 0
    for (let i = 1; i <= levels; i++) sum += Number(rates[i]) || 0
    return Math.round(sum * 100) / 100
  }, [rates, levels])

  if (levels === 0) {
    return <p className={styles.empty}>Aucun niveau rémunéré pour le moment.</p>
  }

  return (
    <div className={styles.wrap}>
      <div className={styles.grid}>
        {Array.from({ length: levels }, (_, i) => i + 1).map(level => {
          const shown = typed[level] ?? String(rates[level] ?? 0)
          return (
            <div key={level} className={styles.card}>
              <label className={styles.label} htmlFor={`rate-level-${level}`}>
                Niveau {level}
              </label>
              <div className={styles.inputGroup}>
                <input
                  id={`rate-level-${level}`}
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="0.1"
                  value={shown}
                  onChange={e => handleChange(level, e.target.value)}
                  onBlur={() => handleBlur(level)}
                  className={styles.input}
                />
                <span className={styles.suffix}>%</span>
              </div>
            </div>
          )
        })}
      </div>

      <p className={total > 100 ? `${styles.total} ${styles.totalWarn}` : styles.total}>
        <span>Total reversé sur le réseau</span>
        <strong>{total} %</strong>
        {total > 100 && <em>Le total dépasse 100 %</em>}
      </p>
    </div>
  )
}