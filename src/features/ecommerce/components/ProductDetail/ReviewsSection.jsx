// features/ecommerce/components/ProductDetail/ReviewsSection.jsx
import { useState } from 'react'
import { toast } from 'sonner'
import { Star, ThumbsUp, ThumbsDown, Send, User } from 'lucide-react'

const POINTS_TOAST_STYLE = {
  background: '#1a1a1a',
  color: '#fff',
  border: '1px solid rgba(222,105,54,0.4)',
  borderRadius: '10px',
  fontFamily: 'Bricolage Grotesque, sans-serif',
  fontSize: '13px',
  fontWeight: '600',
}

const REVIEWS_CSS = `
  .pd-reviews-section {
    margin-top: 48px;
    border-top: 1px solid rgba(255,255,255,0.08);
    padding-top: 32px;
  }

  /* En-tête des stats */
  .pd-reviews-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    flex-wrap: wrap;
    gap: 24px;
    margin-bottom: 40px;
  }
  .pd-reviews-stats {
    display: flex;
    gap: 32px;
    align-items: center;
    flex-wrap: wrap;
  }
  .pd-reviews-average {
    text-align: center;
    min-width: 100px;
  }
  .pd-average-number {
    font-size: 42px;
    font-weight: 600;
    color: #fff;
    line-height: 1;
    letter-spacing: -0.02em;
  }
  .pd-average-stars {
    display: flex;
    gap: 3px;
    margin-top: 8px;
    justify-content: center;
  }
  .pd-star-filled { color: #DE6936; fill: #DE6936; }
  .pd-star-empty { color: rgba(255,255,255,0.2); }
  .pd-total-reviews {
    font-size: 11px;
    color: #888;
    margin-top: 6px;
    font-family: 'DM Mono', monospace;
  }
  .pd-rating-bars {
    flex: 1;
    min-width: 200px;
  }
  .pd-rating-bar-item {
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 11px;
    font-family: 'DM Mono', monospace;
    margin-bottom: 8px;
  }
  .pd-rating-bar-label {
    width: 30px;
    color: #aaa;
    font-weight: 450;
  }
  .pd-rating-bar-track {
    flex: 1;
    height: 3px;
    background: rgba(255,255,255,0.08);
    border-radius: 3px;
    overflow: hidden;
  }
  .pd-rating-bar-fill {
    height: 100%;
    background: #DE6936;
    border-radius: 3px;
  }
  .pd-rating-bar-count {
    width: 36px;
    color: #666;
    text-align: right;
    font-size: 10px;
  }

  /* Contrôles de tri */
  .pd-reviews-controls select {
    background: rgba(255,255,255,0.04);
    border: 1px solid rgba(255,255,255,0.1);
    border-radius: 20px;
    padding: 6px 12px;
    font-family: 'DM Mono', monospace;
    font-size: 10px;
    color: #ccc;
    cursor: pointer;
    outline: none;
    transition: all 0.2s;
  }
  .pd-reviews-controls select:hover {
    border-color: rgba(255,255,255,0.3);
    background: rgba(255,255,255,0.08);
  }

  /* Liste des avis */
  .pd-reviews-list {
    margin-bottom: 32px;
  }
  .pd-review-item {
    padding: 24px 0;
    border-bottom: 1px solid rgba(255,255,255,0.06);
    transition: background 0.2s;
  }
  .pd-review-item:hover {
    background: rgba(255,255,255,0.01);
  }
  .pd-review-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 16px;
    margin-bottom: 12px;
  }
  .pd-review-user {
    display: flex;
    align-items: center;
    gap: 14px;
  }
  .pd-avatar {
    width: 36px;
    height: 36px;
    border-radius: 50%;
    background: linear-gradient(135deg, #DE6936 0%, #C4552A 100%);
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
    font-weight: 600;
    font-size: 14px;
    text-transform: uppercase;
    flex-shrink: 0;
    box-shadow: 0 2px 6px rgba(0,0,0,0.2);
  }
  .pd-review-name {
    font-weight: 700;
    font-size: 14px;
    color: #fff;
    letter-spacing: -0.2px;
  }
  .pd-review-date {
    font-size: 10px;
    color: #666;
    font-family: 'DM Mono', monospace;
    margin-left: 4px;
  }
  .pd-review-rating {
    display: flex;
    gap: 3px;
  }
  .pd-review-title {
    font-weight: 600;
    font-size: 15px;
    margin: 10px 0 6px;
    color: #fff;
  }
  .pd-review-content {
    font-size: 14px;
    color: rgba(255,255,255,0.75);
    line-height: 1.55;
    margin-bottom: 16px;
  }
  .pd-review-helpful {
    display: flex;
    gap: 20px;
    align-items: center;
  }
  .pd-helpful-btn {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    background: none;
    border: none;
    font-size: 11px;
    color: #888;
    cursor: pointer;
    font-family: 'DM Mono', monospace;
    transition: all 0.2s;
    padding: 4px 0;
  }
  .pd-helpful-btn:hover { color: #fff; }
  .pd-helpful-btn.active { color: #DE6936; }
  .pd-helpful-btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
  .pd-review-reply {
    margin-top: 14px;
    padding: 12px 16px;
    background: rgba(255,255,255,0.02);
    border-left: 3px solid #DE6936;
    font-size: 12px;
    color: rgba(255,255,255,0.65);
    border-radius: 0 8px 8px 0;
  }
  .pd-review-reply strong {
    color: #DE6936;
    font-weight: 600;
    margin-right: 6px;
  }

  /* Bouton charger plus */
  .pd-load-more {
    text-align: center;
    margin-top: 24px;
  }
  .pd-load-more-btn {
    background: none;
    border: 1px solid rgba(255,255,255,0.2);
    border-radius: 30px;
    padding: 8px 28px;
    font-family: 'DM Mono', monospace;
    font-size: 11px;
    color: #ccc;
    cursor: pointer;
    transition: all 0.2s;
  }
  .pd-load-more-btn:hover {
    border-color: #DE6936;
    color: #DE6936;
    background: rgba(222,105,54,0.05);
  }

  /* Formulaire d'avis */
  .pd-review-form {
    margin-top: 40px;
    padding-top: 32px;
    border-top: 1px solid rgba(255,255,255,0.08);
  }
  .pd-review-form-title {
    font-size: 13px;
    font-weight: 600;
    margin-bottom: 20px;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: #ddd;
  }
  .pd-form-rating {
    display: flex;
    gap: 10px;
    margin-bottom: 20px;
  }
  .pd-star-input {
    background: none;
    border: none;
    cursor: pointer;
    color: rgba(255,255,255,0.25);
    transition: transform 0.1s, color 0.1s;
  }
  .pd-star-input.active { color: #DE6936; fill: #DE6936; }
  .pd-star-input:hover { transform: scale(1.1); }
  .pd-review-input, .pd-review-textarea {
    width: 100%;
    background: rgba(255,255,255,0.04);
    border: 1px solid rgba(255,255,255,0.1);
    border-radius: 12px;
    padding: 12px 14px;
    font-family: inherit;
    font-size: 13px;
    color: #fff;
    margin-bottom: 14px;
    transition: border 0.2s;
    outline: none;
  }
  .pd-review-input:focus, .pd-review-textarea:focus {
    border-color: #DE6936;
    background: rgba(255,255,255,0.06);
  }
  .pd-review-textarea {
    min-height: 100px;
    resize: vertical;
  }
  .pd-submit-btn {
    background: linear-gradient(135deg, #DE6936 0%, #C4552A 100%);
    border: none;
    border-radius: 30px;
    padding: 10px 24px;
    font-family: 'DM Mono', monospace;
    font-size: 11px;
    font-weight: 600;
    color: #fff;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 10px;
    transition: opacity 0.2s, transform 0.1s;
  }
  .pd-submit-btn:hover { opacity: 0.9; transform: scale(0.98); }
  .pd-submit-btn:disabled { opacity: 0.5; cursor: not-allowed; transform: none; }
  .pd-login-message {
    font-size: 12px;
    color: #888;
    text-align: center;
    padding: 24px;
    border: 1px dashed rgba(255,255,255,0.1);
    border-radius: 16px;
    background: rgba(255,255,255,0.02);
  }

  /* État vide / chargement */
  .pd-reviews-empty, .pd-reviews-loading {
    text-align: center;
    padding: 40px;
    color: #777;
    font-size: 13px;
  }
`

export default function ReviewsSection({
  productId,
  reviews,
  reviewStats,
  hasPurchased,
  loading,
  pagination,
  userVotes,
  onLoadReviews,
  onSubmitReview,
  onVoteReview,
  user
}) {
  const [rating, setRating] = useState(0)
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleRatingClick = (value) => setRating(value)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!user) return
    if (rating === 0 || !content.trim()) return
    setSubmitting(true)
    const result = await onSubmitReview(productId, { rating, title, content })
    setSubmitting(false)
    if (result.success) {
      toast.success('+1 point pour votre avis', {
        duration: 2500,
        position: 'top-center',
        style: POINTS_TOAST_STYLE,
      })
      setRating(0)
      setTitle('')
      setContent('')
    } else {
      alert(result.error || 'Erreur lors de l\'envoi')
    }
  }

  const handleLoadMore = () => {
    if (pagination.page < pagination.totalPages) {
      onLoadReviews(productId, { page: pagination.page + 1 })
    }
  }

  const handleSortChange = (e) => {
    onLoadReviews(productId, { sort: e.target.value, page: 1 })
  }

  const handleVote = async (reviewId, vote) => {
    const wasLiked = userVotes[reviewId] === 1 && vote === 1
    await onVoteReview(reviewId, vote)
    if (vote === 1 && !wasLiked) {
      toast.success('+1 point pour votre interaction', {
        duration: 2200,
        position: 'top-center',
        style: POINTS_TOAST_STYLE,
      })
    }
  }

  const formatDate = (dateStr) => {
    const date = new Date(dateStr)
    return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })
  }

  const getAvatarInitial = (name) => {
    if (!name) return '?'
    return name.charAt(0).toUpperCase()
  }

  return (
    <>
      <style>{REVIEWS_CSS}</style>
      <div className="pd-reviews-section">
        {/* En-tête statistiques */}
        <div className="pd-reviews-header">
          <div className="pd-reviews-stats">
            <div className="pd-reviews-average">
              <div className="pd-average-number">{reviewStats.average.toFixed(1)}</div>
              <div className="pd-average-stars">
                {[1, 2, 3, 4, 5].map(star => (
                  <span key={star} className={star <= Math.round(reviewStats.average) ? 'pd-star-filled' : 'pd-star-empty'}>
                    <Star size={14} fill={star <= Math.round(reviewStats.average) ? '#DE6936' : 'none'} />
                  </span>
                ))}
              </div>
              <div className="pd-total-reviews">{reviewStats.total} avis</div>
            </div>
            <div className="pd-rating-bars">
              {[5, 4, 3, 2, 1].map(star => {
                const count = reviewStats.distribution?.[star] || 0
                const percent = reviewStats.total ? (count / reviewStats.total) * 100 : 0
                return (
                  <div key={star} className="pd-rating-bar-item">
                    <span className="pd-rating-bar-label">{star}★</span>
                    <div className="pd-rating-bar-track">
                      <div className="pd-rating-bar-fill" style={{ width: `${percent}%` }} />
                    </div>
                    <span className="pd-rating-bar-count">{count}</span>
                  </div>
                )
              })}
            </div>
          </div>
          <div className="pd-reviews-controls">
            <select value={pagination.sort} onChange={handleSortChange}>
              <option value="newest">Plus récents</option>
              <option value="oldest">Plus anciens</option>
              <option value="highest">Note la plus élevée</option>
              <option value="lowest">Note la plus basse</option>
              <option value="helpful">Les plus utiles</option>
            </select>
          </div>
        </div>

        {loading && reviews.length > 0 && (
          <div className="pd-reviews-loading" style={{ padding: '12px', fontSize: '11px' }}>
            Mise à jour...
          </div>
        )}
        {/* Liste des avis */}
        <div className="pd-reviews-list">
          {loading && reviews.length === 0 ? (
            <div className="pd-reviews-loading">Chargement des avis...</div>
          ) : !loading && reviews.length === 0 ? (
            <div className="pd-reviews-empty">
              Aucun avis pour le moment. Soyez le premier à donner votre avis !
            </div>
          ) : (
            reviews.map(review => (
              <div key={review.id} className="pd-review-item">
                <div className="pd-review-header">
                  <div className="pd-review-user">
                    <div className="pd-avatar">
                      {getAvatarInitial(review.user?.nom_complet)}
                    </div>
                    <div>
                      <span className="pd-review-name">{review.user?.nom_complet || 'Anonyme'}</span>
                      <span className="pd-review-date"> · {formatDate(review.created_at)}</span>
                    </div>
                  </div>
                  <div className="pd-review-rating">
                    {[1, 2, 3, 4, 5].map(star => (
                      <span key={star} className={star <= review.rating ? 'pd-star-filled' : 'pd-star-empty'}>
                        <Star size={13} fill={star <= review.rating ? '#DE6936' : 'none'} />
                      </span>
                    ))}
                  </div>
                </div>
                {review.title && <div className="pd-review-title">{review.title}</div>}
                <div className="pd-review-content">{review.content}</div>
                <div className="pd-review-helpful">
                  <button
                    className={`pd-helpful-btn ${userVotes[review.id] === 1 ? 'active' : ''}`}
                    onClick={() => handleVote(review.id, 1)}
                    disabled={!user}
                  >
                    <ThumbsUp size={12} /> Utile ({review.helpful_count || 0})
                  </button>
                  <button
                    className={`pd-helpful-btn ${userVotes[review.id] === -1 ? 'active' : ''}`}
                    onClick={() => handleVote(review.id, -1)}
                    disabled={!user}
                  >
                    <ThumbsDown size={12} /> Pas utile ({review.not_helpful_count || 0})
                  </button>
                </div>
                {review.admin_response && (
                  <div className="pd-review-reply">
                    <strong>Réponse de l'équipe :</strong> {review.admin_response}
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        {/* Pagination / Charger plus */}
        {pagination.page < pagination.totalPages && (
          <div className="pd-load-more">
            <button className="pd-load-more-btn" onClick={handleLoadMore} disabled={loading}>
              {loading ? 'Chargement...' : 'Voir plus d\'avis'}
            </button>
          </div>
        )}

        {/* Formulaire d'avis */}
        <div className="pd-review-form">
          {!user ? (
            <div className="pd-login-message">
              Connectez-vous pour laisser un avis
            </div>
          ) : !hasPurchased ? (
            <div className="pd-login-message">
              Achetez ce produit pour laisser un avis
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <div className="pd-review-form-title">DONNEZ VOTRE AVIS</div>
              <div className="pd-form-rating">
                {[1, 2, 3, 4, 5].map(star => (
                  <button
                    key={star}
                    type="button"
                    className={`pd-star-input ${star <= rating ? 'active' : ''}`}
                    onClick={() => handleRatingClick(star)}
                    aria-label={`Noter ${star} étoiles`}
                  >
                    <Star size={22} fill={star <= rating ? '#DE6936' : 'none'} />
                  </button>
                ))}
              </div>
              <input
                type="text"
                placeholder="Titre (optionnel)"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="pd-review-input"
              />
              <textarea
                placeholder="Votre avis..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="pd-review-textarea"
                required
              />
              <button type="submit" className="pd-submit-btn" disabled={submitting || rating === 0 || !content.trim()}>
                <Send size={14} /> Envoyer l'avis
              </button>
            </form>
          )}
        </div>
      </div>
    </>
  )
}