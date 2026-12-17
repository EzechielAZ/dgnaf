// Section « Devenez ambassadeur » : visuels 9:16 pour statuts WhatsApp, générés sur l'appareil.
import { useState } from 'react'
import { Link } from 'react-router-dom'

const VISUELS = [
  { id: 'gagner', titre: 'Regardez.\nGagnez.\nGrandissez.', sous: 'Des vidéos qui rapportent des points', a: '#5B46A0', b: '#1F1A35' },
  { id: 'boutique', titre: 'Votre\nboutique\ncommence ici.', sous: 'Choisissez, partagez, vendez', a: '#A8623A', b: '#3B2030' },
  { id: 'apprendre', titre: 'Un métier.\nÀ votre\nrythme.', sous: 'E-learning sur Afrignity', a: '#2F3B6B', b: '#6D5BA8' },
]

/* Dessine le visuel en 1080×1920 */
function dessiner(v, nom, lien) {
  const cv = document.createElement('canvas')
  cv.width = 1080; cv.height = 1920
  const x = cv.getContext('2d')
  const font = (w, s) => `${w} ${s}px 'Bricolage Grotesque', system-ui, sans-serif`
  const g = x.createLinearGradient(0, 0, 1080, 1920)
  g.addColorStop(0, v.a); g.addColorStop(1, v.b)
  x.fillStyle = g; x.fillRect(0, 0, 1080, 1920)
  x.strokeStyle = '#ffffff1a'; x.lineWidth = 90
  ;[320, 540, 760].forEach(r => { x.beginPath(); x.arc(1080, 260, r, 0, Math.PI * 2); x.stroke() })
  x.fillStyle = '#fff'; x.font = font(800, 58); x.fillText('Afrignity', 90, 150)
  x.font = font(800, 138)
  v.titre.split('\n').forEach((l, i) => x.fillText(l, 90, 900 + i * 160, 900))
  x.font = font(500, 46); x.fillText(v.sous, 90, 1420, 900)
  x.beginPath(); x.roundRect?.(90, 1580, 900, 170, 85); x.fill()
  x.fillStyle = '#17122B'; x.textAlign = 'center'
  x.font = font(800, 48); x.fillText(nom ? `Rejoignez ${nom}` : 'Rejoignez-moi', 540, 1660, 820)
  x.font = font(500, 32); x.fillText(lien || 'sur Afrignity', 540, 1712, 820)
  return new Promise(res => cv.toBlob(res, 'image/png'))
}

export default function Ambassadeur({ nom, lien, to }) {
  const [etat, setEtat] = useState('')

  const partager = async (v) => {
    navigator.vibrate?.(10)
    try {
      await document.fonts.load("800 100px 'Bricolage Grotesque'").catch(() => {})
      const blob = await dessiner(v, nom, lien)
      const file = new File([blob], `afrignity-${v.id}.png`, { type: 'image/png' })
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], text: lien || undefined })
        setEtat('')
      } else {
        const url = URL.createObjectURL(blob)
        Object.assign(document.createElement('a'), { href: url, download: file.name }).click()
        setTimeout(() => URL.revokeObjectURL(url), 1000)
        setEtat('Image enregistrée. Ajoutez-la à votre statut WhatsApp.')
      }
    } catch (e) {
      if (e.name !== 'AbortError') setEtat('Le partage a échoué. Réessayez.')
    }
  }

  return (
    <section className="me-amb me-full">
      <h2>Devenez<br />ambassadeur.</h2>
      <p>Vos contacts regardent déjà vos statuts. Montrez-leur Afrignity et construisez votre équipe.</p>
      <div className="me-posters">
        {VISUELS.map(v => (
          <button key={v.id} type="button" onClick={() => partager(v)}
            style={{ background: `linear-gradient(155deg,${v.a},${v.b})` }}>
            <small>Afrignity</small>
            <strong>{v.titre}</strong>
            <span>Partager</span>
          </button>
        ))}
      </div>
      <p role="status">{etat}</p>
      <Link to={to}>Voir tous les visuels</Link>
    </section>
  )
}