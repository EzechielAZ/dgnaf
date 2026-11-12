import { useState, useEffect, useRef, useId, useMemo, useCallback } from 'react'
import { createPortal } from 'react-dom'
import { ChevronDown, Check, Search } from 'lucide-react'
import styles from './CustomSelect.module.css'

const isMobile = () =>
  typeof window !== 'undefined' && window.matchMedia('(max-width: 720px)').matches

const initials = (name = '') =>
  name.trim().split(/\s+/).slice(0, 2).map(w => w[0]?.toUpperCase() || '').join('') || '?'

/**
 * Select personnalisé : popover sur desktop, bottom sheet sur mobile, clavier complet.
 *
 * options : [{ value, label, hint?, image? }]
 *   - hint  : sous-titre (ex. nom de l'annonceur)
 *   - image : miniature affichée à gauche
 * withAvatar : affiche des initiales quand il n'y a pas d'image
 */
export default function CustomSelect({
  id, value, onChange, options, placeholder = 'Sélectionner…',
  disabled, loading, searchable, invalid, withAvatar, ariaLabel
}) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const [pos, setPos] = useState(null)

  const triggerRef = useRef(null)
  const popRef = useRef(null)
  const listRef = useRef(null)
  const searchRef = useRef(null)
  const listId = useId()

  const selected = options.find(o => o.value === value)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return q
      ? options.filter(o => `${o.label} ${o.hint || ''}`.toLowerCase().includes(q))
      : options
  }, [options, query])

  const close = useCallback((refocus = true) => {
    setOpen(false)
    if (refocus) triggerRef.current?.focus({ preventScroll: true })
  }, [])

  const openMenu = () => {
    if (disabled || loading) return
    const r = triggerRef.current.getBoundingClientRect()
    const below = window.innerHeight - r.bottom
    const flip = below < 260 && r.top > below
    setPos({
      left: r.left,
      width: r.width,
      top: flip ? undefined : r.bottom + 6,
      bottom: flip ? window.innerHeight - r.top + 6 : undefined,
      maxH: Math.max(160, Math.min(340, (flip ? r.top : below) - 16))
    })
    setQuery('')
    setActive(Math.max(0, options.findIndex(o => o.value === value)))
    setOpen(true)
  }

  const choose = (o) => {
    onChange(o.value)
    close()
  }

  useEffect(() => {
    if (!open) return
    const t = setTimeout(() => {
      if (searchable && !isMobile()) searchRef.current?.focus()
      else listRef.current?.focus({ preventScroll: true })
    }, 0)
    return () => clearTimeout(t)
  }, [open, searchable])

  useEffect(() => {
    if (!open) return
    const onDown = (e) => {
      if (popRef.current?.contains(e.target) || triggerRef.current?.contains(e.target)) return
      close(false)
    }
    const onScroll = (e) => {
      if (isMobile() || popRef.current?.contains(e.target)) return
      close(false)
    }
    const onResize = () => { if (!isMobile()) close(false) }
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        close()
      }
    }
    document.addEventListener('pointerdown', onDown)
    window.addEventListener('scroll', onScroll, true)
    window.addEventListener('resize', onResize)
    document.addEventListener('keydown', onKey, true)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      window.removeEventListener('scroll', onScroll, true)
      window.removeEventListener('resize', onResize)
      document.removeEventListener('keydown', onKey, true)
    }
  }, [open, close])

  useEffect(() => {
    if (!open) return
    popRef.current?.querySelector('[data-active]')?.scrollIntoView({ block: 'nearest' })
  }, [active, open, filtered])

  const handleKey = (e) => {
    if (!open) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) {
        e.preventDefault()
        openMenu()
      }
      return
    }
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault()
        setActive(i => Math.min(filtered.length - 1, i + 1))
        break
      case 'ArrowUp':
        e.preventDefault()
        setActive(i => Math.max(0, i - 1))
        break
      case 'Enter':
        e.preventDefault()
        if (filtered[active]) choose(filtered[active])
        break
      case 'Tab':
        close(false)
        break
      default:
    }
  }

  const leading = (o) => {
    if (o.image) return <img src={o.image} alt="" className={styles.thumb} />
    if (withAvatar) return <span className={styles.avatar}>{initials(o.label)}</span>
    return null
  }

  return (
    <>
      <button
        type="button"
        id={id}
        ref={triggerRef}
        className={styles.trigger}
        data-open={open || undefined}
        data-invalid={invalid || undefined}
        disabled={disabled}
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        onClick={() => (open ? close() : openMenu())}
        onKeyDown={handleKey}
      >
        {selected ? (
          <>
            {leading(selected)}
            <span className={styles.value}>{selected.label}</span>
            {selected.hint && <span className={styles.valueHint}>{selected.hint}</span>}
          </>
        ) : (
          <span className={styles.placeholder}>{loading ? 'Chargement…' : placeholder}</span>
        )}
        <ChevronDown size={16} className={styles.chevron} />
      </button>

      {open && pos && createPortal(
        <>
          <div className={styles.backdrop} />
          <div
            ref={popRef}
            className={styles.popover}
            style={{
              '--left': `${pos.left}px`,
              '--width': `${pos.width}px`,
              '--top': pos.top !== undefined ? `${pos.top}px` : undefined,
              '--bottom': pos.bottom !== undefined ? `${pos.bottom}px` : undefined,
              '--max-h': `${pos.maxH}px`
            }}
            onKeyDown={handleKey}
          >
            <div className={styles.handle} />
            {searchable && (
              <div className={styles.search}>
                <Search size={15} />
                <input
                  ref={searchRef}
                  className={styles.searchInput}
                  value={query}
                  onChange={(e) => { setQuery(e.target.value); setActive(0) }}
                  placeholder="Rechercher…"
                  aria-label="Rechercher"
                />
              </div>
            )}
            <ul id={listId} ref={listRef} role="listbox" tabIndex={-1} className={styles.options}>
              {filtered.length === 0 ? (
                <li className={styles.empty}>Aucun résultat</li>
              ) : filtered.map((o, i) => (
                <li
                  key={o.value}
                  role="option"
                  aria-selected={o.value === value}
                  data-active={i === active || undefined}
                  className={styles.option}
                  onPointerEnter={() => setActive(i)}
                  onClick={() => choose(o)}
                >
                  {leading(o)}
                  <span className={styles.optionBody}>
                    <span className={styles.optionLabel}>{o.label}</span>
                    {o.hint && <span className={styles.optionHint}>{o.hint}</span>}
                  </span>
                  {o.value === value && <Check size={16} className={styles.check} />}
                </li>
              ))}
            </ul>
          </div>
        </>,
        document.body
      )}
    </>
  )
}