import React, { useState, useEffect, useMemo } from 'react'
import { supabase } from '../../../shared/lib/supabase'
import { useMarketing, GENERAL_CONTENT_ID } from '../hooks/useMarketing'
import ContentBySubtype from '../components/ContentBySubtype'
import ContentLibrary from '../components/ContentLibrary'
import ContentByProduct from '../components/ContentByProduct'
import ContentByNetwork from '../components/ContentByNetwork'

// Pseudo-produit représentant les contenus marketing génériques,
// non rattachés à un produit précis — réutilise tout le pipeline de
// navigation existant (réseau → canal → contenus) sans duplication.
const GENERAL_PRODUCT = {
  id: GENERAL_CONTENT_ID,
  nom: 'Contenu général',
  image_principale: null,
  isGeneral: true,
}

// ─── SVG ICONS ────────────────────────────────────────────────────────────────
const IconMegaphone = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
    <path d="M3 11l19-9-9 19-2-8-8-2z" />
  </svg>
)
const IconSearch = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
)
const IconClear = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
)
const IconSpinner = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
  </svg>
)

// ─── CSS ──────────────────────────────────────────────────────────────────────
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=Bricolage+Grotesque:opsz,wght@12..96,300;400;500;600;700;800&display=swap');

  @keyframes fade-up { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
  @keyframes pulse-dot { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:.3;transform:scale(.55)} }
  @keyframes spin { to { transform: rotate(360deg); } }

  *, *::before, *::after { box-sizing:border-box; margin:0; padding:0; }

  .mh-root {
    font-family: 'Bricolage Grotesque', sans-serif;
    min-height: 100vh;
    background: #080610;
    color: #fff;
    background-image:
      linear-gradient(rgba(108,63,200,0.022) 1px, transparent 1px),
      linear-gradient(90deg, rgba(108,63,200,0.022) 1px, transparent 1px);
    background-size: 40px 40px;
    overflow-x: hidden;
  }

  .mh-main { max-width:1280px; margin:0 auto; padding:34px 28px; min-width:0; }

  .mh-top {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    margin-bottom: 28px;
    animation: fade-up 0.35s ease both;
  }
  .mh-greeting {
    font-size: 11.5px;
    color: rgba(255,255,255,0.26);
    margin-bottom: 5px;
    display: flex;
    align-items: center;
    gap: 7px;
    letter-spacing: 0.02em;
  }
  .mh-greeting strong { color: rgba(255,255,255,0.52); font-weight: 500; }
  .mh-live {
    display: inline-block;
    width: 6px; height: 6px;
    background: #A78BFA;
    border-radius: 50%;
    box-shadow: 0 0 6px rgba(167,139,250,0.8);
    animation: pulse-dot 2s ease infinite;
  }
  .mh-title {
    font-size: 25px;
    font-weight: 800;
    color: #fff;
    letter-spacing: -0.035em;
    line-height: 1;
  }
  .mh-meta { text-align: right; }
  .mh-badge {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    font-size: 9.5px;
    font-weight: 600;
    color: #A78BFA;
    background: rgba(108,63,200,0.08);
    border: 1px solid rgba(108,63,200,0.18);
    border-radius: 4px;
    padding: 3px 9px;
    font-family: 'Space Mono', monospace;
    letter-spacing: 0.07em;
  }
  .mh-badge-dot {
    width: 5px; height: 5px;
    background: #6C3FC8;
    border-radius: 50%;
    animation: pulse-dot 2s ease infinite;
  }
  .mh-date {
    display: block;
    font-size: 10.5px;
    color: rgba(255,255,255,0.15);
    font-family: 'Space Mono', monospace;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    margin-bottom: 6px;
  }

  /* ── Search bar ────────────────────────────────────────────── */
  .mh-search {
    margin-bottom: 28px;
    animation: fade-up 0.4s ease both;
    animation-delay: 40ms;
  }
  .mh-search-wrapper {
    display: flex;
    align-items: center;
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(255,255,255,0.08);
    transition: border-color 0.2s, background 0.2s;
  }
  .mh-search-wrapper:focus-within {
    border-color: #6C3FC8;
    background: rgba(108,63,200,0.04);
  }
  .mh-search-icon {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0 14px;
    color: rgba(255,255,255,0.25);
    flex-shrink: 0;
  }
  .mh-search-input {
    flex: 1;
    background: none;
    border: none;
    padding: 14px 0;
    font-size: 14px;
    font-weight: 400;
    color: #fff;
    font-family: 'Bricolage Grotesque', sans-serif;
    outline: none;
  }
  .mh-search-input::placeholder { color: rgba(255,255,255,0.2); font-weight: 300; }
  .mh-search-clear {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0 14px;
    background: none;
    border: none;
    color: rgba(255,255,255,0.25);
    cursor: pointer;
    flex-shrink: 0;
    transition: color 0.2s;
  }
  .mh-search-clear:hover { color: rgba(255,255,255,0.6); }
  .mh-search-spinner {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0 14px;
    color: rgba(255,255,255,0.25);
    animation: spin 0.8s linear infinite;
  }

  .mh-content { animation: fade-up 0.4s ease both; animation-delay: 80ms; }

  .mh-error {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    min-height: 320px;
    gap: 14px;
    text-align: center;
  }
  .mh-error-code {
    font-family: 'Space Mono', monospace;
    font-size: 11px;
    color: rgba(239,68,68,0.45);
    letter-spacing: 0.04em;
  }
  .mh-error-btn {
    padding: 6px 16px;
    background: rgba(108,63,200,0.12);
    border: 1px solid rgba(108,63,200,0.25);
    border-radius: 6px;
    color: #A78BFA;
    cursor: pointer;
    font-size: 10px;
    font-family: 'Space Mono', monospace;
    letter-spacing: 0.05em;
    transition: background 0.2s, border-color 0.2s;
  }
  .mh-error-btn:hover { background: rgba(108,63,200,0.2); border-color: rgba(108,63,200,0.4); }
  .mh-sep { height: 1px; background: rgba(255,255,255,0.04); margin-bottom: 20px; }

  @media (max-width: 640px) {
    .mh-main { padding: 18px 14px; }
    .mh-title { font-size: 20px; }
    .mh-top { flex-direction: column; gap: 10px; }
    .mh-meta { text-align: left; }
    .mh-search-input { font-size: 13px; }
    .mh-search-icon, .mh-search-clear { padding: 0 12px; }
  }
`

// ─── MARKETING HUB ───────────────────────────────────────────────────────────
export default function MarketingHub() {
  const {
    products,
    contents,
    initialLoading,
    loading,
    error,
    loadContentsForProduct,
    clearContents,
  } = useMarketing()

  // ── Navigation state ───────────────────────────────────────────
  const [selectedProduct, setSelectedProduct] = useState(null) // objet produit complet (ou GENERAL_PRODUCT)
  const [selectedNetwork, setSelectedNetwork] = useState(null) // objet réseau complet
  const [selectedSubtype, setSelectedSubtype] = useState(null) // id du subtype

  // ── Search (barre de recherche produits) ───────────────────────
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [searching, setSearching] = useState(false)
  const [debouncedQuery, setDebouncedQuery] = useState('')

  useEffect(() => {
    const t = setTimeout(() => setDebouncedQuery(searchQuery), 400)
    return () => clearTimeout(t)
  }, [searchQuery])

  useEffect(() => {
    const doSearch = async () => {
      if (!debouncedQuery.trim()) { setSearchResults([]); return }
      setSearching(true)
      try {
        const { data } = await supabase
          .from('products')
          .select('id, nom, image_principale')
          .ilike('nom', `%${debouncedQuery}%`)
          .eq('statut', 'actif')
          .limit(20)
        setSearchResults(data || [])
      } catch { setSearchResults([]) }
      finally { setSearching(false) }
    }
    doSearch()
  }, [debouncedQuery])

  // ── Données dérivées ───────────────────────────────────────────

  // Réseaux uniques présents dans les contenus du produit sélectionné
  const networksForProduct = useMemo(() => {
    const seen = new Set()
    const result = []
    for (const c of contents) {
      const networkId = c.reseau_social?.id   // ← utilise l'objet joint
      if (c.reseau_social && networkId && !seen.has(networkId)) {
        seen.add(networkId)
        result.push(c.reseau_social)           // déjà { id, nom, icone }
      }
    }
    return result
  }, [contents])

  // Contenus filtrés pour le réseau sélectionné
  const contentsForNetwork = useMemo(() => {
    if (!selectedNetwork) return []
    return contents.filter(c => c.reseau_social?.id === selectedNetwork.id) // ← idem
  }, [contents, selectedNetwork])

  // Subtypes uniques présents dans les contenus du réseau courant
  const subtypesForNetwork = useMemo(() => {
    const seen = new Set()
    const result = []
    for (const c of contentsForNetwork) {
      const subtypeId = c.subtype?.id          // ← utilise l'objet joint
      if (c.subtype && subtypeId && !seen.has(subtypeId)) {
        seen.add(subtypeId)
        result.push(c.subtype)                 // déjà { id, nom, code, icone }
      }
    }
    return result
  }, [contentsForNetwork])

  const contentsCountBySubtype = useMemo(() => {
    const map = {}
    for (const c of contentsForNetwork) {
      const sid = c.subtype?.id               // ← idem
      if (sid) map[sid] = (map[sid] || 0) + 1
    }
    return map
  }, [contentsForNetwork])

  // Contenus finaux
  const filteredContents = useMemo(() => {
    if (!selectedSubtype || selectedSubtype === 'all') return contentsForNetwork
    return contentsForNetwork.filter(c => c.subtype?.id === selectedSubtype) // ← idem
  }, [contentsForNetwork, selectedSubtype])

  // ── Handlers de navigation ─────────────────────────────────────
  const handleSelectProduct = (product) => {
    setSelectedProduct(product)
    setSelectedNetwork(null)
    setSelectedSubtype(null)
    loadContentsForProduct(product.id)
    setSearchQuery('')
    setSearchResults([])
  }

  const handleSelectGeneral = () => {
    handleSelectProduct(GENERAL_PRODUCT)
  }

  const handleSelectNetwork = (network) => {
    setSelectedNetwork(network)
    setSelectedSubtype(null)
  }

  const handleSelectSubtype = (subtype) => {
    setSelectedSubtype(subtype.id ?? 'all')
  }

  const handleBackToSubtypes = () => {
    setSelectedSubtype(null)
  }

  const handleBackToProducts = () => {
    setSelectedProduct(null)
    setSelectedNetwork(null)
    setSelectedSubtype(null)
    clearContents()
  }

  const handleBackToNetworks = () => {
    setSelectedNetwork(null)
    setSelectedSubtype(null)
  }

  // ── Produits affichés (recherche ou liste complète) ─────────────
  const displayProducts = searchQuery.trim() ? searchResults : products
  const isSearching = searching

  // ── Vue active ──────────────────────────────────────────────────
  // ContentByNetwork > ContentByProduct > ContentLibrary
  const showSearch = !selectedProduct
  const activeView = selectedSubtype
    ? 'contents'
    : selectedNetwork
      ? 'subtype'
      : selectedProduct
        ? 'product'
        : 'library'

  if (error && activeView === 'library') return (
    <div className="mh-root">
      <style>{CSS}</style>
      <div className="mh-main">
        <div className="mh-error">
          <p className="mh-error-code">{error}</p>
          <button className="mh-error-btn" onClick={handleBackToProducts}>RETRY</button>
        </div>
      </div>
    </div>
  )

  return (
    <div className="mh-root">
      <style>{CSS}</style>
      <main className="mh-main">

        {/* Header */}
        <div className="mh-top">
          <div>
            <p className="mh-greeting">
              <span className="mh-live" />
              Espace&nbsp;<strong>Marketing</strong>
            </p>
            <h1 className="mh-title">Supports Marketing</h1>
          </div>
        </div>

        <div className="mh-sep" />

        {/* Search bar — visible uniquement sur la vue produits */}
        {showSearch && (
          <div className="mh-search">
            <div className="mh-search-wrapper">
              <span className="mh-search-icon"><IconSearch /></span>
              <input
                type="text"
                className="mh-search-input"
                placeholder="Rechercher un produit..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
              />
              {searching && (
                <span className="mh-search-spinner"><IconSpinner /></span>
              )}
              {searchQuery && !searching && (
                <button className="mh-search-clear" onClick={() => { setSearchQuery(''); setSearchResults([]) }}>
                  <IconClear />
                </button>
              )}
            </div>
          </div>
        )}

        {/* Contenu principal */}
        <div className="mh-content">
          {activeView === 'contents' && (
            <ContentByNetwork
              network={selectedNetwork}
              contents={filteredContents}
              subtypes={[]}
              selectedSubtype={null}
              onToggleSubtype={() => { }}
              onBack={handleBackToSubtypes}
              loading={loading}
            />
          )}

          {activeView === 'subtype' && (
            <ContentBySubtype
              network={selectedNetwork}
              subtypes={subtypesForNetwork}
              contentsCountBySubtype={contentsCountBySubtype}
              totalContents={contentsForNetwork.length}
              onSelectSubtype={handleSelectSubtype}
              onBack={handleBackToNetworks}
              loading={loading}
            />
          )}

          {activeView === 'product' && (
            <ContentByProduct
              product={selectedProduct}
              contents={contents}
              networks={networksForProduct}
              onSelectNetwork={handleSelectNetwork}
              onBack={handleBackToProducts}
              loading={loading}
            />
          )}

          {activeView === 'library' && (
            <ContentLibrary
              products={displayProducts}
              onSelectProduct={handleSelectProduct}
              onSelectGeneral={handleSelectGeneral}
              loading={initialLoading || isSearching}
            />
          )}
        </div>

      </main>
    </div>
  )
}