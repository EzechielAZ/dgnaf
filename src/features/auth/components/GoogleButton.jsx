import { useState } from 'react'
import { authService } from '../services/authService'

const G = (
  <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
    <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z"/>
    <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7.1-10.1 7.1-17.5z"/>
    <path fill="#FBBC05" d="M10.5 28.7c-.5-1.4-.8-3-.8-4.7s.3-3.2.8-4.7l-7.9-6.1C.9 16.4 0 20.1 0 24s.9 7.6 2.6 10.8l7.9-6.1z"/>
    <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.8 2.3-8.4 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z"/>
  </svg>
)

export default function GoogleButton({ label = 'Continuer avec Google', onError }) {
  const [busy, setBusy] = useState(false)
  const click = async () => {
    setBusy(true)
    const { error } = await authService.signInWithGoogle()
    if (error) { setBusy(false); onError?.('Connexion Google indisponible pour le moment.') }
  }
  return (
    <>
      <button type="button" className="rg-google" onClick={click} disabled={busy} aria-busy={busy}>
        {G}{busy ? 'Redirection…' : label}
      </button>
      <div className="rg-or" aria-hidden="true"><span>ou</span></div>
    </>
  )
}

export const GOOGLE_CSS = `
.rg .rg-google{width:100%;height:54px;display:flex;align-items:center;justify-content:center;gap:12px;border:1.5px solid #e4e0f0;border-radius:99px;background:#fff;color:var(--ink);font:inherit;font-size:16px;font-weight:700;cursor:pointer;transition:transform .3s var(--e),box-shadow .3s,border-color .2s}
.rg .rg-google:hover:not(:disabled){transform:translateY(-2px);border-color:#cfc8e6;box-shadow:0 12px 24px -14px #17122b60}
.rg .rg-google:disabled{opacity:.7;cursor:wait}
.rg-or{display:flex;align-items:center;gap:12px;margin:18px 0;color:#8a85a0;font-size:13px}
.rg-or::before,.rg-or::after{content:"";flex:1;height:1px;background:#e4e0f0}
`
