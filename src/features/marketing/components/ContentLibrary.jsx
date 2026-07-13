import React from 'react'
import Skeleton, { SkeletonTheme } from 'react-loading-skeleton'
import 'react-loading-skeleton/dist/skeleton.css'

// ─── CSS ──────────────────────────────────────────────────────────────────────
const CSS = `
  @keyframes fade-up { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }

  .cl-root { padding: 0; }

  /* ── Section ──────────────────────────────────────────────── */
  .cl-section {
    margin-bottom: 32px;
    animation: fade-up 0.4s ease both;
  }
  .cl-section-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 12px;
  }
  .cl-section-label {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .cl-section-icon {
    display: flex;
    color: rgba(255,255,255,0.28);
  }
  .cl-section-title {
    font-size: 11.5px;
    font-weight: 600;
    color: rgba(255,255,255,0.32);
    text-transform: uppercase;
    letter-spacing: 0.08em;
    font-family: 'Space Mono', monospace;
  }
  .cl-count {
    font-size: 9.5px;
    font-family: 'Space Mono', monospace;
    font-weight: 700;
    color: #A78BFA;
    background: rgba(108,63,200,0.08);
    border: 1px solid rgba(108,63,200,0.16);
    border-radius: 4px;
    padding: 2px 8px;
    letter-spacing: 0.04em;
  }
  .cl-sep {
    height: 1px;
    background: rgba(255,255,255,0.04);
    margin-bottom: 14px;
  }

  /* ── Grid ─────────────────────────────────────────────────── */
  .cl-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(130px, 1fr));
    gap: 10px;
  }

  /* ── Tile ─────────────────────────────────────────────────── */
  .cl-tile {
    position: relative;
    background: #0C0918;
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 13px;
    padding: 22px 14px 18px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 11px;
    cursor: pointer;
    transition: border-color 0.2s, background 0.2s, transform 0.2s;
    color: #fff;
    animation: fade-up 0.4s ease both;
    text-align: center;
    overflow: hidden;
  }
  .cl-tile::before {
    content: '';
    position: absolute;
    top: 0; right: 0;
    width: 50px; height: 50px;
    background: radial-gradient(circle at top right, rgba(108,63,200,0.18), transparent 70%);
    opacity: 0;
    transition: opacity 0.2s;
    pointer-events: none;
  }
  .cl-tile:hover {
    border-color: rgba(108,63,200,0.35);
    background: rgba(108,63,200,0.06);
    transform: translateY(-2px);
  }
  .cl-tile:hover::before { opacity: 1; }

  .cl-tile-media {
    width: 48px; height: 48px;
    border-radius: 10px;
    overflow: hidden;
    background: rgba(255,255,255,0.04);
    border: 1px solid rgba(255,255,255,0.06);
    display: flex; align-items: center; justify-content: center;
    flex-shrink: 0;
  }
  .cl-tile-img {
    width: 100%; height: 100%;
    object-fit: contain;
  }
  .cl-tile-ph {
    color: rgba(255,255,255,0.2);
    display: flex;
  }
  .cl-tile-name {
    font-size: 12.5px;
    font-weight: 500;
    color: rgba(255,255,255,0.72);
    line-height: 1.3;
    transition: color 0.2s;
  }
  .cl-tile:hover .cl-tile-name { color: #fff; }

  .cl-tile-arrow {
    position: absolute;
    top: 10px; right: 10px;
    color: rgba(255,255,255,0.12);
    display: flex;
    transition: color 0.2s, transform 0.2s;
  }
  .cl-tile:hover .cl-tile-arrow {
    color: rgba(108,63,200,0.7);
    transform: translateX(2px);
  }

  /* ── Tile — variante "spéciale" (Contenu général) ────────────── */
  .cl-tile--special {
    border-color: rgba(108,63,200,0.25);
    background: rgba(108,63,200,0.05);
  }
  .cl-tile--special:hover {
    border-color: rgba(108,63,200,0.5);
    background: rgba(108,63,200,0.1);
  }
  .cl-tile--special .cl-tile-media {
    background: rgba(108,63,200,0.1);
    border-color: rgba(108,63,200,0.2);
  }
  .cl-tile--special .cl-tile-ph { color: #A78BFA; }

  /* ── Empty ────────────────────────────────────────────────── */
  .cl-empty {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    min-height: 280px;
    gap: 12px;
    text-align: center;
    animation: fade-up 0.4s ease both;
  }
  .cl-empty-icon {
    color: rgba(255,255,255,0.1);
    margin-bottom: 4px;
    display: flex;
  }
  .cl-empty-title {
    font-size: 14px;
    font-weight: 600;
    color: rgba(255,255,255,0.2);
  }
  .cl-empty-sub {
    font-size: 11.5px;
    color: rgba(255,255,255,0.1);
    max-width: 280px;
    line-height: 1.6;
    font-family: 'Space Mono', monospace;
  }

  @media (max-width: 640px) {
    .cl-grid { grid-template-columns: repeat(auto-fill, minmax(110px, 1fr)); }
  }
`

// ─── SKELETON ─────────────────────────────────────────────────────────────────
const SK = ({ children }) => (
  <SkeletonTheme baseColor="#100D20" highlightColor="#1C1735" borderRadius={6} duration={1.5}>
    {children}
  </SkeletonTheme>
)

function LibrarySkeleton() {
  return (
    <SK>
      <style>{CSS}</style>
      <div className="cl-root">
        <div style={{ marginBottom: 28 }}>
          <Skeleton width={180} height={10} style={{ marginBottom: 7 }} />
          <Skeleton width={320} height={9} />
        </div>

        {/* Produits uniquement (plus de réseaux) */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
            <Skeleton width={70} height={10} />
            <Skeleton width={30} height={17} borderRadius={4} />
          </div>
          <div className="cl-grid">
            {[...Array(6)].map((_, i) => (
              <div key={i} style={{ background: '#0C0918', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 13, padding: '22px 14px' }}>
                <Skeleton width={48} height={48} borderRadius={10} style={{ marginBottom: 12, display: 'block' }} />
                <Skeleton width="60%" height={9} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </SK>
  )
}

// ─── SVG ICONS ────────────────────────────────────────────────────────────────
const IconBox = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
    <path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z"/>
    <polyline points="3.27 6.96 12 12.01 20.73 6.96"/>
    <line x1="12" y1="22.08" x2="12" y2="12"/>
  </svg>
)
const IconMegaphone = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
    <path d="M3 11l19-9-9 19-2-8-8-2z" />
  </svg>
)
const IconEmpty = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3">
    <rect x="3" y="3" width="18" height="18" rx="4"/>
    <line x1="9" y1="9" x2="15" y2="15"/><line x1="15" y1="9" x2="9" y2="15"/>
  </svg>
)

// ─── TILE ─────────────────────────────────────────────────────────────────────
const Tile = ({ name, image, icon, onClick, index, special = false }) => (
  <button
    className={`cl-tile${special ? ' cl-tile--special' : ''}`}
    onClick={onClick}
    style={{ animationDelay: `${index * 40}ms` }}
  >
    <div className="cl-tile-media">
      {image
        ? <img src={image} alt="" className="cl-tile-img" />
        : icon
          ? <img src={icon} alt="" className="cl-tile-img" />
          : <span className="cl-tile-ph">{special ? <IconMegaphone /> : <IconBox />}</span>
      }
    </div>
    <span className="cl-tile-name">{name}</span>
    <div className="cl-tile-arrow">
      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
        <polyline points="9 18 15 12 9 6"/>
      </svg>
    </div>
  </button>
)

// ─── SECTION ──────────────────────────────────────────────────────────────────
const Section = ({ icon, title, count, children, delay = 0 }) => (
  <section className="cl-section" style={{ animationDelay: `${delay}ms` }}>
    <div className="cl-section-head">
      <div className="cl-section-label">
        <span className="cl-section-icon">{icon}</span>
        <span className="cl-section-title">{title}</span>
      </div>
      <span className="cl-count">{count}</span>
    </div>
    <div className="cl-sep" />
    <div className="cl-grid">{children}</div>
  </section>
)

// ─── CONTENT LIBRARY (sans réseaux sociaux) ───────────────────────────────────
export default function ContentLibrary({
  products,
  onSelectProduct,
  onSelectGeneral,
  loading,
}) {
  if (loading) return <LibrarySkeleton />

  const isEmpty = !products || products.length === 0

  return (
    <>
      <style>{CSS}</style>
      <div className="cl-root">

        {/* Contenu général — toujours visible, indépendant des produits */}
        <Section icon={<IconMegaphone />} title="Contenu général" count={1} delay={0}>
          <Tile
            index={0}
            special
            name="Contenu général"
            onClick={onSelectGeneral}
          />
        </Section>

        {isEmpty ? (
          <div className="cl-empty">
            <span className="cl-empty-icon"><IconEmpty /></span>
            <p className="cl-empty-title">Aucun support disponible</p>
            <p className="cl-empty-sub">Les contenus marketing apparaîtront ici dès qu'ils seront ajoutés.</p>
          </div>
        ) : (
          <>
            {products.length > 0 && (
              <Section icon={<IconBox />} title="Par produit" count={products.length} delay={40}>
                {products.map((p, i) => (
                  <Tile key={p.id} index={i} name={p.nom} image={p.image_principale} onClick={() => onSelectProduct(p)}/>
                ))}
              </Section>
            )}
          </>
        )}

      </div>
    </>
  )
}