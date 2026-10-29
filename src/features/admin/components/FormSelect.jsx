import { useEffect, useRef, useState } from 'react'
import { Check, ChevronDown } from 'lucide-react'
import styles from './FormSelect.module.css'

export default function FormSelect({
  value, onChange, options, placeholder = 'Sélectionner…', error, compact = false,
}) {
  const [open, setOpen] = useState(false)
  const [coords, setCoords] = useState(null)
  const triggerRef = useRef(null)
  const menuRef = useRef(null)
  const justClosedRef = useRef(false)

  useEffect(() => {
    if (!open) return

    const onDocDown = (e) => {
      if (triggerRef.current?.contains(e.target)) return
      if (menuRef.current?.contains(e.target)) return
      setOpen(false)
      justClosedRef.current = true
      setTimeout(() => { justClosedRef.current = false }, 150)
    }
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpen(false)
        justClosedRef.current = true
        setTimeout(() => { justClosedRef.current = false }, 150)
      }
    }
    const onScroll = () => {
      if (!menuRef.current) return
      // Reposition ou ferme au scroll pour éviter un menu flottant orphelin
      if (triggerRef.current) {
        const r = triggerRef.current.getBoundingClientRect()
        setCoords({ top: r.bottom + 4, left: r.left, width: r.width })
      }
    }
    const onResize = () => setOpen(false)

    document.addEventListener('mousedown', onDocDown)
    document.addEventListener('keydown', onKey)
    window.addEventListener('scroll', onScroll, true)
    window.addEventListener('resize', onResize)

    return () => {
      document.removeEventListener('mousedown', onDocDown)
      document.removeEventListener('keydown', onKey)
      window.removeEventListener('scroll', onScroll, true)
      window.removeEventListener('resize', onResize)
    }
  }, [open])

  const toggle = () => {
    if (justClosedRef.current) return
    if (!open && triggerRef.current) {
      const r = triggerRef.current.getBoundingClientRect()
      setCoords({ top: r.bottom + 4, left: r.left, width: r.width })
      setOpen(true)
    } else {
      setOpen(false)
    }
  }

  const handleSelect = (optValue) => {
    setOpen(false)
    justClosedRef.current = true
    setTimeout(() => { justClosedRef.current = false }, 150)
    if (optValue !== value) onChange(optValue)
  }

  const selected = options.find(o => o.value === value)

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={toggle}
        className={`${styles.trigger} ${compact ? styles.triggerCompact : ''} ${error ? styles.triggerError : ''} ${open ? styles.triggerOpen : ''}`}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <span className={`${styles.value} ${!selected ? styles.placeholder : ''}`}>
          {selected ? selected.label : placeholder}
        </span>
        <ChevronDown
          size={compact ? 14 : 16}
          strokeWidth={2}
          className={`${styles.icon} ${open ? styles.iconOpen : ''}`}
        />
      </button>

      {open && coords && (
        <div
          ref={menuRef}
          className={styles.menu}
          style={{ top: coords.top, left: coords.left, width: coords.width }}
          role="listbox"
        >
          {options.map(opt => (
            <button
              key={opt.value}
              type="button"
              onClick={() => handleSelect(opt.value)}
              className={`${styles.item} ${opt.value === value ? styles.itemActive : ''}`}
              role="option"
              aria-selected={opt.value === value}
            >
              <span>{opt.label}</span>
              {opt.value === value && <Check size={14} strokeWidth={2.4} />}
            </button>
          ))}
        </div>
      )}
    </>
  )
}