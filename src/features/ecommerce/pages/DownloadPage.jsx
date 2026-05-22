// features/ecommerce/pages/DownloadPage.jsx
import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { supabase } from '../../../shared/lib/supabase'

export default function DownloadPage() {
  const { token } = useParams()
  const [state, setState] = useState('loading') // loading | valid | expired | blocked | maxed | notfound
  const [tokenData, setTokenData] = useState(null)
  const [downloading, setDownloading] = useState(false)

  useEffect(() => {
    loadToken()
  }, [token])

  const loadToken = async () => {
    const { data, error } = await supabase
      .from('download_tokens')
      .select('*, product:product_id(nom, image_principale)')
      .eq('token', token)
      .single()

    if (error || !data) { setState('notfound'); return }
    if (data.blocked)   { setState('blocked');  return }
    if (new Date() > new Date(data.expires_at)) { setState('expired'); return }
    if (data.download_count >= data.max_downloads) { setState('maxed'); return }

    setTokenData(data)
    setState('valid')
  }

  const handleDownload = async () => {
    if (!tokenData || downloading) return
    setDownloading(true)

    // Incrémenter download_count
    await supabase
      .from('download_tokens')
      .update({ download_count: tokenData.download_count + 1 })
      .eq('token', token)

    // Déclencher le téléchargement
    const a = document.createElement('a')
    a.href = tokenData.pdf_path
    a.download = `${tokenData.product?.nom || 'ebook'}.pdf`
    a.target = '_blank'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)

    // Recharger pour mettre à jour le compteur affiché
    await loadToken()
    setDownloading(false)
  }

  const remaining = tokenData ? tokenData.max_downloads - tokenData.download_count : 0
  const cover = tokenData?.cover_url || tokenData?.product?.image_principale || null

  return (
    <>
      <style>{CSS}</style>
      <div className="dl-root">
        <div className="dl-card">

          {state === 'loading' && (
            <div className="dl-state">
              <div className="dl-spinner" />
              <p>Vérification du lien…</p>
            </div>
          )}

          {state === 'notfound' && (
            <div className="dl-state dl-state--error">
              <div className="dl-icon dl-icon--error">✕</div>
              <h2>Lien invalide</h2>
              <p>Ce lien de téléchargement n'existe pas.</p>
            </div>
          )}

          {state === 'expired' && (
            <div className="dl-state dl-state--error">
              <div className="dl-icon dl-icon--error">⏱</div>
              <h2>Lien expiré</h2>
              <p>Ce lien de téléchargement a expiré (valable 48h).</p>
              <p className="dl-hint">Contactez le support pour obtenir un nouveau lien.</p>
            </div>
          )}

          {state === 'blocked' && (
            <div className="dl-state dl-state--error">
              <div className="dl-icon dl-icon--error">🔒</div>
              <h2>Accès bloqué</h2>
              <p>Ce lien a été désactivé. Contactez le support.</p>
            </div>
          )}

          {state === 'maxed' && (
            <div className="dl-state dl-state--error">
              <div className="dl-icon dl-icon--error">✕</div>
              <h2>Limite atteinte</h2>
              <p>Le nombre maximum de téléchargements a été atteint.</p>
              <p className="dl-hint">Contactez le support si vous avez besoin d'aide.</p>
            </div>
          )}

          {state === 'valid' && tokenData && (
            <>
              {cover && (
                <img src={cover} alt="Couverture" className="dl-cover" />
              )}
              <div className="dl-body">
                <div className="dl-tag">eBook</div>
                <h1 className="dl-title">{tokenData.product?.nom}</h1>
                <p className="dl-remaining">
                  {remaining} téléchargement{remaining > 1 ? 's' : ''} restant{remaining > 1 ? 's' : ''}
                </p>
                <button
                  className="dl-btn"
                  onClick={handleDownload}
                  disabled={downloading}
                >
                  {downloading
                    ? <><div className="dl-btn-spinner" /> Préparation…</>
                    : <>
                        <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                          <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3"/>
                        </svg>
                        Télécharger mon eBook
                      </>
                  }
                </button>
                <p className="dl-expiry">
                  Lien valable jusqu'au {new Date(tokenData.expires_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
                </p>
              </div>
            </>
          )}

        </div>
      </div>
    </>
  )
}

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  .dl-root {
    min-height: 100vh;
    background: #080610;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 24px 16px;
    font-family: 'Plus Jakarta Sans', sans-serif;
  }

  .dl-card {
    width: 100%;
    max-width: 380px;
    background: #0D0A1E;
    border: 1px solid rgba(255,255,255,0.08);
    border-radius: 20px;
    overflow: hidden;
    box-shadow: 0 32px 80px rgba(0,0,0,0.5);
  }

  .dl-cover {
    width: 100%;
    aspect-ratio: 16/9;
    object-fit: cover;
    display: block;
  }

  .dl-body {
    padding: 24px;
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    gap: 12px;
  }

  .dl-tag {
    font-size: 9px;
    font-weight: 700;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: #A78BFA;
    background: rgba(167,139,250,0.1);
    border: 1px solid rgba(167,139,250,0.2);
    border-radius: 4px;
    padding: 3px 10px;
  }

  .dl-title {
    font-size: 18px;
    font-weight: 800;
    color: #fff;
    letter-spacing: -0.025em;
    line-height: 1.2;
  }

  .dl-remaining {
    font-size: 11.5px;
    font-weight: 600;
    color: rgba(255,255,255,0.3);
  }

  .dl-btn {
    width: 100%;
    height: 50px;
    background: linear-gradient(135deg, #6C3FC8, #2B6FE8);
    border: none;
    border-radius: 12px;
    font-family: 'Plus Jakarta Sans', sans-serif;
    font-size: 14px;
    font-weight: 700;
    color: #fff;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 9px;
    margin-top: 4px;
    transition: opacity 0.2s, transform 0.1s;
    box-shadow: 0 4px 20px rgba(108,63,200,0.35);
  }
  .dl-btn:hover:not(:disabled) { opacity: 0.9; transform: translateY(-1px); }
  .dl-btn:disabled { opacity: 0.5; cursor: not-allowed; }

  .dl-btn-spinner {
    width: 14px; height: 14px;
    border: 2px solid rgba(255,255,255,0.3);
    border-top-color: #fff;
    border-radius: 50%;
    animation: dlspin 0.65s linear infinite;
  }

  .dl-expiry {
    font-size: 10.5px;
    color: rgba(255,255,255,0.18);
    font-weight: 500;
  }

  /* États */
  .dl-state {
    padding: 48px 24px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
    text-align: center;
    color: rgba(255,255,255,0.5);
    font-size: 13px;
  }

  .dl-state h2 {
    font-size: 17px;
    font-weight: 700;
    color: #fff;
  }

  .dl-state--error h2 { color: #F87171; }

  .dl-icon {
    width: 48px; height: 48px;
    border-radius: 50%;
    display: flex; align-items: center; justify-content: center;
    font-size: 20px;
    background: rgba(255,255,255,0.04);
    border: 1px solid rgba(255,255,255,0.08);
  }
  .dl-icon--error {
    background: rgba(248,113,113,0.08);
    border-color: rgba(248,113,113,0.15);
  }

  .dl-hint {
    font-size: 11.5px;
    color: rgba(255,255,255,0.2);
  }

  .dl-spinner {
    width: 24px; height: 24px;
    border: 2px solid rgba(255,255,255,0.1);
    border-top-color: #6C3FC8;
    border-radius: 50%;
    animation: dlspin 0.7s linear infinite;
  }

  @keyframes dlspin { to { transform: rotate(360deg); } }
`