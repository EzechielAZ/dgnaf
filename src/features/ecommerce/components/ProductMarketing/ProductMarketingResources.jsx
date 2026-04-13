// features/ecommerce/components/ProductMarketing/ProductMarketingResources.jsx
import { useState, useEffect } from 'react'
import { supabase } from '../../../../shared/lib/supabase'
import { Download, FileText, Image, Video, Link as LinkIcon, Loader2 } from 'lucide-react'

const TYPE_ICONS = {
  texte: <FileText size={16} />,
  image: <Image size={16} />,
  video: <Video size={16} />,
}

export default function ProductMarketingResources({ productId }) {
  const [resources, setResources] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [downloading, setDownloading] = useState(null)

  useEffect(() => {
    if (!productId) return
    const fetchResources = async () => {
      setLoading(true)
      const { data, error } = await supabase
        .from('marketing_contents')
        .select(`
          id,
          type,
          contenu,
          module,
          date_publication,
          reseau_social_id,
          social_networks:reseau_social_id (nom)
        `)
        .eq('produit_id', productId)
        .eq('statut', 'publie')
        .order('date_publication', { ascending: false })

      if (error) {
        setError(error.message)
      } else {
        setResources(data || [])
      }
      setLoading(false)
    }
    fetchResources()
  }, [productId])

  const handleDownload = async (resource) => {
    if (downloading === resource.id) return
    setDownloading(resource.id)

    try {
      if (resource.type === 'texte') {
        // Pour un texte, on crée un fichier .txt
        const blob = new Blob([resource.contenu], { type: 'text/plain' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `ressource_${resource.id}.txt`
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        URL.revokeObjectURL(url)
      } else if (resource.type === 'image' || resource.type === 'video') {
        // Pour image/vidéo, le contenu est une URL
        const link = document.createElement('a')
        link.href = resource.contenu
        link.download = '' // déclenche le téléchargement direct (si CORS le permet)
        link.target = '_blank'
        link.rel = 'noopener noreferrer'
        link.click()
      }
    } catch (err) {
      console.error('Erreur téléchargement:', err)
    } finally {
      setDownloading(null)
    }
  }

  if (loading) {
    return (
      <div className="pmr-loading">
        <Loader2 size={24} className="pmr-spin" />
        <span>Chargement des ressources...</span>
      </div>
    )
  }

  if (error) {
    return (
      <div className="pmr-error">
        <span>Erreur : {error}</span>
      </div>
    )
  }

  if (resources.length === 0) {
    return (
      <div className="pmr-empty">
        <p>Aucune ressource marketing disponible pour ce produit.</p>
      </div>
    )
  }

  return (
    <div className="pmr-container">
      <h2 className="pmr-title">Ressources marketing</h2>
      <div className="pmr-grid">
        {resources.map((res) => (
          <div key={res.id} className="pmr-card">
            <div className="pmr-card-icon">
              {TYPE_ICONS[res.type] || <LinkIcon size={16} />}
            </div>
            <div className="pmr-card-info">
              <div className="pmr-card-type">
                {res.type === 'texte' && 'Texte'}
                {res.type === 'image' && 'Image'}
                {res.type === 'video' && 'Vidéo'}
              </div>
              {res.social_networks && (
                <div className="pmr-card-social">{res.social_networks.nom}</div>
              )}
              <div className="pmr-card-date">
                {new Date(res.date_publication).toLocaleDateString('fr-FR')}
              </div>
            </div>
            <button
              className="pmr-download-btn"
              onClick={() => handleDownload(res)}
              disabled={downloading === res.id}
            >
              {downloading === res.id ? (
                <Loader2 size={14} className="pmr-spin" />
              ) : (
                <Download size={14} />
              )}
              <span>Télécharger</span>
            </button>
          </div>
        ))}
      </div>

      <style>{`
        .pmr-container {
          padding: 24px;
          background: #0f0d1a;
          border-radius: 16px;
          border: 1px solid rgba(255,255,255,0.08);
        }
        .pmr-title {
          font-size: 18px;
          font-weight: 700;
          margin-bottom: 20px;
          color: #fff;
        }
        .pmr-grid {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .pmr-card {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px 16px;
          background: rgba(255,255,255,0.03);
          border-radius: 12px;
          border: 1px solid rgba(255,255,255,0.06);
          transition: background 0.2s;
        }
        .pmr-card:hover {
          background: rgba(255,255,255,0.06);
        }
        .pmr-card-icon {
          width: 36px;
          height: 36px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: rgba(222,105,54,0.1);
          border-radius: 10px;
          color: #DE6936;
        }
        .pmr-card-info {
          flex: 1;
        }
        .pmr-card-type {
          font-size: 13px;
          font-weight: 600;
          color: #fff;
          text-transform: capitalize;
        }
        .pmr-card-social {
          font-size: 11px;
          color: rgba(255,255,255,0.4);
          margin-top: 2px;
        }
        .pmr-card-date {
          font-size: 10px;
          color: rgba(255,255,255,0.25);
          margin-top: 2px;
        }
        .pmr-download-btn {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 8px 14px;
          background: rgba(222,105,54,0.1);
          border: 1px solid rgba(222,105,54,0.2);
          border-radius: 20px;
          color: #DE6936;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
        }
        .pmr-download-btn:hover:not(:disabled) {
          background: rgba(222,105,54,0.2);
          border-color: rgba(222,105,54,0.4);
        }
        .pmr-download-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }
        .pmr-loading, .pmr-error, .pmr-empty {
          text-align: center;
          padding: 40px;
          color: rgba(255,255,255,0.5);
        }
        .pmr-spin {
          animation: spin 0.8s linear infinite;
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  )
}