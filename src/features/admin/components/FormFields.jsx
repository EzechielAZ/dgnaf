import { forwardRef } from 'react'
import styles from './FormFields.module.css'

export function Section({ title, children }) {
  return (
    <section className={styles.section}>
      {title && <h3 className={styles.sectionTitle}>{title}</h3>}
      <div className={styles.sectionBody}>{children}</div>
    </section>
  )
}

export function FormField({ label, hint, error, children }) {
  return (
    <div className={styles.field}>
      {label && <label className={styles.label}>{label}</label>}
      {children}
      {error
        ? <p className={styles.error}>{error}</p>
        : hint && <p className={styles.hint}>{hint}</p>}
    </div>
  )
}

export const FormInput = forwardRef(({ error, ...props }, ref) => (
  <input
    ref={ref}
    className={`${styles.input} ${error ? styles.inputError : ''}`}
    {...props}
  />
))
FormInput.displayName = 'FormInput'

export const FormTextarea = forwardRef(({ error, ...props }, ref) => (
  <textarea
    ref={ref}
    className={`${styles.textarea} ${error ? styles.inputError : ''}`}
    {...props}
  />
))
FormTextarea.displayName = 'FormTextarea'

export function FormToggle({ checked, onChange, label, description }) {
  return (
    <label className={styles.toggleRow}>
      <div className={styles.toggleText}>
        <span className={styles.toggleLabel}>{label}</span>
        {description && <span className={styles.toggleDesc}>{description}</span>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`${styles.toggle} ${checked ? styles.toggleOn : ''}`}
      >
        <span className={styles.toggleKnob} />
      </button>
    </label>
  )
}

export function FormRow({ children }) {
  return <div className={styles.row}>{children}</div>
}