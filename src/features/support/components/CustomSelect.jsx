import { useEffect, useRef, useState } from 'react'
import s from '../styles/support.module.css'

export default function CustomSelect({ value, onChange, options, placeholder = 'Choisir', ariaLabel, block = false }) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const ref = useRef(null)
  const selectedIdx = options.findIndex(o => o.value === value)
  const selected = options[selectedIdx]

  useEffect(() => {
    if (!open) return
    const close = (e) => { if (!ref.current?.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', close)
    document.addEventListener('touchstart', close)
    return () => { document.removeEventListener('mousedown', close); document.removeEventListener('touchstart', close) }
  }, [open])

  const toggle = () => { setActive(Math.max(selectedIdx, 0)); setOpen(o => !o) }
  const pick = (o) => { onChange(o.value); setOpen(false) }

  const onKeyDown = (e) => {
    if (e.key === 'Escape') return setOpen(false)
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      if (!open) return toggle()
      setActive(i => (i + (e.key === 'ArrowDown' ? 1 : -1) + options.length) % options.length)
    } else if ((e.key === 'Enter' || e.key === ' ') && open) {
      e.preventDefault()
      pick(options[active])
    }
  }

  return (
    <div className={`${s.cs} ${block ? s.csBlock : ''}`} ref={ref} onKeyDown={onKeyDown}>
      <button type="button" className={`${s.csBtn} ${open ? s.csBtnOpen : ''}`} onClick={toggle}
        aria-haspopup="listbox" aria-expanded={open} aria-label={ariaLabel}>
        <span className={selected ? '' : s.csPlaceholder}>{selected?.label || placeholder}</span>
        <svg className={s.csChevron} width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9l6 6 6-6" /></svg>
      </button>
      {open && (
        <ul className={s.csMenu} role="listbox">
          {options.map((o, i) => (
            <li key={String(o.value)} role="option" aria-selected={o.value === value}
              className={`${s.csOpt} ${i === active ? s.csOptActive : ''} ${o.value === value ? s.csOptSelected : ''}`}
              onMouseEnter={() => setActive(i)} onClick={() => pick(o)}>
              <span>{o.label}</span>
              {o.value === value && <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5" /></svg>}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
