// CommunityPopup.jsx — refonte
import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import * as Dialog from '@radix-ui/react-dialog'
import { AnimatePresence, motion } from 'framer-motion'
import { X, Users, ArrowRight, Check } from 'lucide-react'
import { useCommunityConfig } from '../../hooks/useCommunityConfig'
import styles from './CommunityPopup.module.css'

const STORAGE_KEY = 'community_popup_seen'      // "Plus tard" : valable pour la session
const JOINED_KEY = 'community_popup_joined'    // "Rejoindre" : définitif (lié à l'URL de la communauté)

const hasJoined = (url) => {
  try { return !!url && localStorage.getItem(JOINED_KEY) === url } catch { return false }
}
const markJoined = (url) => {
  try { localStorage.setItem(JOINED_KEY, url) } catch { /* stockage indisponible */ }
}

const EXCLUDED_PREFIXES = [
  '/admin',
  '/login',
  '/register',
  '/logout',
  '/forgot-password',
  '/reset-password',
  '/complete-profile',
  '/age-restricted',
]

const APPEAR_DELAY_MS = 2500

const BENEFITS = [
  'Annonces exclusives',
  'Échanges entre membres',
  'Support prioritaire',
]

export default function CommunityPopup() {
  const { enabled, name, joinUrl, message, loading } = useCommunityConfig()
  const location = useLocation()
  const [open, setOpen] = useState(false)

  const isExcluded = EXCLUDED_PREFIXES.some(p =>
    location.pathname === p || location.pathname.startsWith(p + '/')
  )

  useEffect(() => {
    if (loading) return
    if (!enabled) return
    if (isExcluded) return
    if (!joinUrl) return
    if (sessionStorage.getItem(STORAGE_KEY) === '1' || hasJoined(joinUrl)) return

    const t = setTimeout(() => setOpen(true), APPEAR_DELAY_MS)
    return () => clearTimeout(t)
  }, [loading, enabled, isExcluded, joinUrl])

  useEffect(() => {
    if (loading || !enabled || isExcluded || !joinUrl) return
    if (sessionStorage.getItem(STORAGE_KEY) === '1' || hasJoined(joinUrl)) return
    if (open) return

    const t = setTimeout(() => setOpen(true), APPEAR_DELAY_MS)
    return () => clearTimeout(t)
  }, [location.pathname]) // eslint-disable-line react-hooks/exhaustive-deps

  const dismiss = () => {
    sessionStorage.setItem(STORAGE_KEY, '1')
    setOpen(false)
  }

  const handleJoin = () => {
    sessionStorage.setItem(STORAGE_KEY, '1')
    markJoined(joinUrl)
    setOpen(false)
    window.open(joinUrl, '_blank', 'noopener,noreferrer')
  }

  if (!enabled || isExcluded) return null

  return (
    <Dialog.Root open={open} onOpenChange={(o) => !o && dismiss()}>
      <AnimatePresence>
        {open && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild forceMount>
              <motion.div
                className={styles.overlay}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.22 }}
              />
            </Dialog.Overlay>

            <Dialog.Content asChild forceMount aria-describedby={undefined}>
              <motion.div
                className={styles.modal}
                initial={{ opacity: 0, x: '-50%', y: '-48%', scale: 0.96 }}
                animate={{ opacity: 1, x: '-50%', y: '-50%', scale: 1 }}
                exit={{ opacity: 0, x: '-50%', y: '-49%', scale: 0.98 }}
                transition={{ type: 'spring', stiffness: 380, damping: 32, mass: 0.8 }}
              >
                <Dialog.Close asChild>
                  <button className={styles.close} aria-label="Fermer">
                    <X size={16} strokeWidth={2.2} />
                  </button>
                </Dialog.Close>

                {/* ══ HERO (gradient nuit — signature solde card) ══ */}
                <div className={styles.hero}>
                  <div className={styles.iconWrap}>
                    <span className={styles.iconPulse} aria-hidden="true" />
                    <span className={styles.iconBox}>
                      <Users size={26} strokeWidth={1.7} />
                    </span>
                  </div>

                  <Dialog.Title className={styles.title}>
                    Rejoignez la {name}
                  </Dialog.Title>

                  <p className={styles.message}>{message}</p>
                </div>

                {/* ══ BODY ══ */}
                <div className={styles.body}>
                  <ul className={styles.benefits}>
                    {BENEFITS.map(b => (
                      <li key={b} className={styles.benefit}>
                        <span className={styles.benefitIcon} aria-hidden="true">
                          <Check size={11} strokeWidth={3.2} />
                        </span>
                        {b}
                      </li>
                    ))}
                  </ul>

                  <div className={styles.actions}>
                    <button type="button" className={styles.btnGhost} onClick={dismiss}>
                      Plus tard
                    </button>
                    <button type="button" className={styles.btnPrimary} onClick={handleJoin}>
                      Rejoindre
                      <ArrowRight size={14} strokeWidth={2.4} />
                    </button>
                  </div>
                </div>
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  )
}