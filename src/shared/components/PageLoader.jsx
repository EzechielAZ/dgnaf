// shared/components/PageLoader.jsx
export default function PageLoader({ label = 'Chargement', fullscreen = true, size = 96 }) {
  return (
    <div
      className={`pl-root${fullscreen ? ' pl-root--fullscreen' : ''}`}
      role="status"
      aria-live="polite"
    >
      <div className="pl-inner">
        <img
          className="pl-logo"
          src="/fleche-animee.svg"
          width={size}
          height={size}
          alt=""
          aria-hidden="true"
          draggable={false}
        />

        {label && <p className="pl-label">{label}</p>}
      </div>

      <style>{CSS}</style>
    </div>
  )
}

const CSS = `
  .pl-root {
    display: flex;
    align-items: center;
    justify-content: center;
    background: var(--surface-1, #F8FAFC);
  }

  .pl-root--fullscreen {
    min-height: 100vh;
    min-height: 100dvh;
  }

  .pl-inner {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 14px;
  }

  .pl-logo {
    display: block;
    user-select: none;
    pointer-events: none;
  }

  .pl-label {
    font-family: var(--font-mono, 'Space Mono'), monospace;
    font-size: 10px;
    font-weight: 600;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--text-tertiary, #94A3B8);
    margin: 0;
    line-height: 1;
  }
`