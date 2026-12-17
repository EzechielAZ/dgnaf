import React, { useEffect, useState } from 'react'
import { WhatsappLogo, CheckCircle, X } from 'phosphor-react'
import {
  WHATSAPP_CHANNEL_URL,
  getWhatsAppPromptStatus,
  setWhatsAppPromptStatus,
  clearWhatsAppPromptPending,
} from '../hooks/useWhatsAppPrompt'

export default function WhatsAppChannelPrompt() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const status = getWhatsAppPromptStatus()
    if (status === 'pending') {
      // petit délai pour laisser le temps au dashboard de se poser
      // après la redirection post-inscription
      const t = setTimeout(() => setVisible(true), 600)
      return () => clearTimeout(t)
    }
  }, [])

  const close = () => {
    setVisible(false)
    clearWhatsAppPromptPending()
  }

  const handleSubscribe = () => {
    window.open(WHATSAPP_CHANNEL_URL, '_blank', 'noopener,noreferrer')
    setWhatsAppPromptStatus('subscribed')
    setVisible(false)
  }

  const handleAlreadySubscribed = () => {
    setWhatsAppPromptStatus('subscribed')
    setVisible(false)
  }

  const handleLater = () => {
    close()
  }

  if (!visible) return null

  return (
    <div
      className="wa-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="wa-title"
    >
      <div className="wa-backdrop" onClick={handleLater} />

      <div className="wa-modal">
        <button
          className="wa-close"
          onClick={handleLater}
          aria-label="Fermer"
        >
          <X size={16} weight="bold" />
        </button>

        {/* ══ HERO (gradient nuit — signature carte solde) ══ */}
        <div className="wa-hero">
          <span className="wa-icon" aria-hidden="true">
            <WhatsappLogo size={28} weight="fill" />
          </span>
          <h2 id="wa-title" className="wa-title">Ne manquez aucune offre</h2>
          <p className="wa-sub">
            Abonnez-vous gratuitement à notre chaîne WhatsApp et profitez :
          </p>
        </div>

        {/* ══ BODY ══ */}
        <div className="wa-body">
          <ul className="wa-benefits">
            <li>
              <CheckCircle size={16} weight="fill" className="wa-benefit-check" />
              <span>Des réductions exclusives sur une sélection de produits et services.</span>
            </li>
            <li>
              <CheckCircle size={16} weight="fill" className="wa-benefit-check" />
              <span>Des promotions réservées exclusivement aux abonnés.</span>
            </li>
          </ul>

          <p className="wa-free">
            <CheckCircle size={14} weight="fill" aria-hidden="true" />
            L'abonnement est 100&nbsp;% gratuit
          </p>

          <div className="wa-actions">
            <button className="wa-btn wa-btn--primary" onClick={handleSubscribe}>
              S'abonner à la chaîne
            </button>
            <button className="wa-btn wa-btn--secondary" onClick={handleAlreadySubscribed}>
              Je me suis déjà abonné
            </button>
          </div>

          <button className="wa-later" onClick={handleLater}>
            Plus tard
          </button>
        </div>
      </div>

      <style>{CSS}</style>
    </div>
  )
}

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400..800&display=swap');

.wa-overlay {
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.wa-backdrop {
  position: absolute;
  inset: 0;
  background: rgba(15, 8, 38, 0.55);
  -webkit-backdrop-filter: blur(8px) saturate(1.2);
  backdrop-filter: blur(8px) saturate(1.2);
  animation: wa-fade 0.22s ease-out;
}
@keyframes wa-fade {
  from { opacity: 0; }
  to   { opacity: 1; }
}

/* ── Modal ── */
.wa-modal {
  position: relative;
  width: 100%;
  max-width: 440px;
  max-height: calc(100dvh - 40px);
  display: flex;
  flex-direction: column;
  background: #FFFFFF;
  border-radius: 24px;
  overflow: hidden;
  outline: none;
  box-shadow:
    0 32px 80px -24px rgba(15, 8, 38, 0.55),
    0 12px 32px -12px rgba(15, 8, 38, 0.25),
    0 0 0 1px rgba(255, 255, 255, 0.04);
  animation: wa-pop 0.3s cubic-bezier(0.16, 1, 0.3, 1);
  font-family: 'Bricolage Grotesque', system-ui, sans-serif;
}
@keyframes wa-pop {
  from { opacity: 0; transform: translateY(16px) scale(0.96); }
  to   { opacity: 1; transform: translateY(0)   scale(1); }
}

/* ── Close ── */
.wa-close {
  position: absolute;
  top: 14px;
  right: 14px;
  z-index: 3;
  width: 34px;
  height: 34px;
  display: grid;
  place-items: center;
  background: rgba(255, 255, 255, 0.14);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 10px;
  color: rgba(255, 255, 255, 0.95);
  cursor: pointer;
  transition: background 0.15s, color 0.15s, transform 0.15s;
}
.wa-close:hover {
  background: rgba(255, 255, 255, 0.26);
  color: #FFFFFF;
}
.wa-close:active { transform: scale(0.94); }
.wa-close:focus-visible {
  outline: 3px solid #FF6A1A;
  outline-offset: 2px;
}

/* ── Hero ── */
.wa-hero {
  flex-shrink: 0;
  position: relative;
  padding: 32px 28px 26px;
  text-align: center;
  background: radial-gradient(120% 120% at 0% 0%, #2A1A5E 0%, #1d1140 40%, #0F0826 100%);
  color: #FFFFFF;
}

.wa-icon {
  display: inline-grid;
  place-items: center;
  width: 56px;
  height: 56px;
  margin-bottom: 16px;
  background: #FFFFFF;
  border-radius: 18px;
  color: #25D366;
  box-shadow:
    0 0 0 4px rgba(37, 211, 102, 0.16),
    0 12px 28px -10px rgba(37, 211, 102, 0.4);
}

.wa-title {
  margin: 0 0 8px;
  font-family: 'Bricolage Grotesque', system-ui, sans-serif;
  font-size: 22px;
  font-weight: 800;
  letter-spacing: -0.03em;
  line-height: 1.15;
  color: #FFFFFF;
  text-wrap: balance;
}

.wa-sub {
  margin: 0;
  font-size: 14px;
  line-height: 1.55;
  color: rgba(255, 255, 255, 0.75);
  text-wrap: pretty;
}

/* ── Body ── */
.wa-body {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 22px 28px 26px;
  background: #FFFFFF;
  color: #17122B;
  scrollbar-width: thin;
  scrollbar-color: #D4C8F0 transparent;
}
.wa-body::-webkit-scrollbar { width: 4px; }
.wa-body::-webkit-scrollbar-track { background: transparent; }
.wa-body::-webkit-scrollbar-thumb {
  background: #D4C8F0;
  border-radius: 4px;
}

/* ── Benefits callout ── */
.wa-benefits {
  list-style: none;
  margin: 0 0 16px;
  padding: 16px 18px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  background: #F7F4FD;
  border: 1px solid #E8E1F8;
  border-radius: 16px;
}
.wa-benefits li {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  font-size: 13.5px;
  font-weight: 500;
  line-height: 1.45;
  color: #17122B;
}
.wa-benefit-check {
  flex-shrink: 0;
  color: #6C3FC8;
  margin-top: 2px;
}

/* ── Free chip ── */
.wa-free {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  margin: 0 0 20px;
  padding: 10px 14px;
  background: rgba(37, 211, 102, 0.08);
  border: 1px solid rgba(37, 211, 102, 0.22);
  border-radius: 12px;
  font-size: 13.5px;
  font-weight: 600;
  color: #0F7A4D;
}
.wa-free svg { color: #25D366; }

/* ── Actions ── */
.wa-actions {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.wa-btn {
  width: 100%;
  height: 48px;
  border-radius: 99px;
  font: inherit;
  font-size: 14.5px;
  font-weight: 700;
  letter-spacing: -0.005em;
  cursor: pointer;
  border: 1.5px solid transparent;
  transition: transform 0.2s cubic-bezier(0.2, 0.8, 0.2, 1),
              box-shadow 0.2s,
              background 0.15s,
              border-color 0.15s,
              color 0.15s;
}
.wa-btn:active { transform: scale(0.97); }
.wa-btn:focus-visible {
  outline: 3px solid #FF6A1A;
  outline-offset: 2px;
}

.wa-btn--primary {
  background: #25D366;
  color: #06130B;
  box-shadow: 0 10px 24px -10px rgba(37, 211, 102, 0.65);
}
.wa-btn--primary:hover {
  background: #2ee878;
  transform: translateY(-2px);
  box-shadow: 0 14px 28px -10px rgba(37, 211, 102, 0.75);
}

.wa-btn--secondary {
  background: transparent;
  border-color: #E4E0F0;
  color: #17122B;
}
.wa-btn--secondary:hover {
  background: #F4EFFE;
  border-color: #D4C8F0;
}

/* ── Later (ghost text) ── */
.wa-later {
  display: block;
  width: 100%;
  margin-top: 12px;
  padding: 10px;
  background: none;
  border: 0;
  font: inherit;
  font-size: 13px;
  font-weight: 600;
  color: #8a85a0;
  cursor: pointer;
  transition: color 0.15s;
  border-radius: 8px;
}
.wa-later:hover { color: #17122B; }
.wa-later:focus-visible {
  outline: 3px solid #FF6A1A;
  outline-offset: 2px;
}

/* ── Mobile : bottom sheet ── */
@media (max-width: 480px) {
  .wa-overlay {
    align-items: flex-end;
    padding: 0;
  }
  .wa-modal {
    max-width: 100%;
    max-height: calc(100dvh - 40px);
    border-radius: 24px 24px 0 0;
    animation: wa-sheet-up 0.32s cubic-bezier(0.16, 1, 0.3, 1);
  }
  @keyframes wa-sheet-up {
    from { opacity: 0; transform: translateY(100%); }
    to   { opacity: 1; transform: translateY(0); }
  }
  .wa-hero { padding: 28px 22px 22px; }
  .wa-body { padding: 20px 22px calc(22px + env(safe-area-inset-bottom, 0px)); }
  .wa-title { font-size: 20px; }
  .wa-icon {
    width: 52px;
    height: 52px;
    border-radius: 16px;
    margin-bottom: 14px;
  }
  .wa-benefits { padding: 14px 16px; gap: 10px; margin-bottom: 14px; }
  .wa-benefits li { font-size: 13px; }
  .wa-free { font-size: 13px; padding: 9px 12px; margin-bottom: 18px; }
  .wa-btn { height: 46px; font-size: 14px; }
}

/* ── Reduced motion ── */
@media (prefers-reduced-motion: reduce) {
  .wa-backdrop,
  .wa-modal { animation: none; }
  .wa-btn,
  .wa-close,
  .wa-later { transition: none; }
}
`