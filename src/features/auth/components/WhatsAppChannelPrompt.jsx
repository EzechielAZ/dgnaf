import React, { useEffect, useState } from 'react'
import { WhatsappLogo, CheckCircle, X } from 'phosphor-react'
import { WHATSAPP_CHANNEL_URL, getWhatsAppPromptStatus, setWhatsAppPromptStatus, clearWhatsAppPromptPending } from '../hooks/useWhatsAppPrompt'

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
    <div className="wa-prompt-overlay" role="dialog" aria-modal="true" aria-labelledby="wa-prompt-title">
      <div className="wa-prompt-backdrop" onClick={handleLater} />

      <div className="wa-prompt-card">
        <button className="wa-prompt-close" onClick={handleLater} aria-label="Fermer">
          <X size={18} weight="bold" />
        </button>

        <div className="wa-prompt-icon">
          <WhatsappLogo size={30} weight="fill" />
        </div>

        <h2 id="wa-prompt-title" className="wa-prompt-title">
          🎁 Ne manquez aucune offre !
        </h2>

        <p className="wa-prompt-text">
          Abonnez-vous gratuitement à notre chaîne WhatsApp et profitez :
        </p>

        <ul className="wa-prompt-list">
          <li>
            <CheckCircle size={17} weight="fill" />
            <span>Des réductions exclusives sur une sélection de produits et services.</span>
          </li>
          <li>
            <CheckCircle size={17} weight="fill" />
            <span>Des promotions réservées exclusivement aux abonnés.</span>
          </li>
        </ul>

        <p className="wa-prompt-free">🎉 L'abonnement est 100&nbsp;% gratuit.</p>

        <div className="wa-prompt-actions">
          <button className="wa-btn wa-btn--primary" onClick={handleSubscribe}>
            👉 S'abonner à la chaîne
          </button>
          <button className="wa-btn wa-btn--secondary" onClick={handleAlreadySubscribed}>
            ✅ Je me suis déjà abonné
          </button>
          <button className="wa-btn wa-btn--ghost" onClick={handleLater}>
            ⏳ Plus tard
          </button>
        </div>
      </div>

      <style>{`
        .wa-prompt-overlay {
          position: fixed;
          inset: 0;
          z-index: 1000;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .wa-prompt-backdrop {
          position: absolute;
          inset: 0;
          background: rgba(5,3,10,0.72);
          backdrop-filter: blur(6px);
        }

        .wa-prompt-card {
          position: relative;
          width: 100%;
          max-width: 440px;
          background: linear-gradient(180deg, #14101F 0%, #0A0812 100%);
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 20px;
          padding: 32px 28px 28px;
          box-shadow: 0 30px 60px -12px rgba(0,0,0,0.6);
          margin: 20px;
          animation: wa-pop 0.25s ease;
        }
        @keyframes wa-pop {
          from { opacity: 0; transform: translateY(8px) scale(0.98); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }

        .wa-prompt-close {
          position: absolute;
          top: 16px;
          right: 16px;
          width: 32px;
          height: 32px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          background: rgba(255,255,255,0.05);
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 8px;
          color: rgba(255,255,255,0.5);
          cursor: pointer;
          transition: background 0.15s ease, color 0.15s ease;
        }
        .wa-prompt-close:hover {
          background: rgba(255,255,255,0.1);
          color: #fff;
        }

        .wa-prompt-icon {
          width: 52px;
          height: 52px;
          border-radius: 14px;
          background: rgba(37,211,102,0.12);
          border: 1px solid rgba(37,211,102,0.3);
          color: #25D366;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 18px;
        }

        .wa-prompt-title {
          font-size: 19px;
          font-weight: 700;
          color: #fff;
          margin: 0 0 12px;
          line-height: 1.35;
        }
        .wa-prompt-text {
          font-size: 14px;
          color: rgba(255,255,255,0.72);
          line-height: 1.55;
          margin: 0 0 16px;
        }

        .wa-prompt-list {
          list-style: none;
          margin: 0 0 16px;
          padding: 0;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .wa-prompt-list li {
          display: flex;
          align-items: flex-start;
          gap: 10px;
          font-size: 13.5px;
          color: rgba(255,255,255,0.8);
          line-height: 1.5;
        }
        .wa-prompt-list li svg {
          color: #6C3FC8;
          flex-shrink: 0;
          margin-top: 2px;
        }

        .wa-prompt-free {
          font-size: 14px;
          font-weight: 600;
          color: #fff;
          background: rgba(108,63,200,0.14);
          border: 1px solid rgba(108,63,200,0.32);
          border-radius: 10px;
          padding: 10px 14px;
          margin: 0 0 24px;
          text-align: center;
        }

        .wa-prompt-actions {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .wa-btn {
          width: 100%;
          border-radius: 11px;
          padding: 13px 18px;
          font-size: 14.5px;
          font-weight: 700;
          cursor: pointer;
          transition: background 0.15s ease, border-color 0.15s ease, transform 0.15s ease, box-shadow 0.15s ease;
          border: 1px solid transparent;
        }
        .wa-btn:active { transform: translateY(1px); }

        .wa-btn--primary {
          background: #25D366;
          color: #06130B;
          box-shadow: 0 6px 18px -4px rgba(37,211,102,0.5);
        }
        .wa-btn--primary:hover {
          background: #2ee878;
          box-shadow: 0 8px 22px -4px rgba(37,211,102,0.6);
        }

        .wa-btn--secondary {
          background: rgba(108,63,200,0.14);
          border-color: rgba(108,63,200,0.35);
          color: #B79CF0;
        }
        .wa-btn--secondary:hover {
          background: rgba(108,63,200,0.22);
          border-color: rgba(108,63,200,0.55);
          color: #fff;
        }

        .wa-btn--ghost {
          background: transparent;
          border-color: rgba(255,255,255,0.1);
          color: rgba(255,255,255,0.5);
          font-weight: 600;
        }
        .wa-btn--ghost:hover {
          background: rgba(255,255,255,0.05);
          color: rgba(255,255,255,0.8);
        }

        /* Fullscreen sur mobile */
        @media (max-width: 640px) {
          .wa-prompt-card {
            max-width: 100%;
            width: 100%;
            height: 100%;
            margin: 0;
            border-radius: 0;
            display: flex;
            flex-direction: column;
            justify-content: center;
            padding: 28px 24px;
            animation: wa-pop-mobile 0.25s ease;
          }
          @keyframes wa-pop-mobile {
            from { opacity: 0; transform: translateY(16px); }
            to { opacity: 1; transform: translateY(0); }
          }
          .wa-prompt-actions {
            margin-top: auto;
            padding-top: 24px;
          }
        }
      `}</style>
    </div>
  )
}